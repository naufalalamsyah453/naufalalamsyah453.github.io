// Include on the public site. No access token or storage required.
export function enableGitaraPreview(studio='https://gitaracms.github.io') {
  if(window.parent===window)return;
  enableGitaraVisual(studio,portfolioAdapter())
  const origin=new URL(studio).origin;
  const send=data=>window.parent.postMessage({gitara:1,...data},origin);
  const bound=new Map();
  addEventListener('message',e=>{
    if(e.source!==window.parent || e.origin!==origin || e.data?.gitara!==1)return;
    const {name,text,action}=e.data;
    if(action==='hello'){
      send({action:'ready',names:Array.from(document.querySelectorAll('[data-gitara]'),n=>n.dataset.gitara)});
      return;
    }
    if(action!=='set'||typeof text!=='string')return;
    for(const node of document.querySelectorAll('[data-gitara]')){
      if(node.dataset.gitara!==name || !/^(H[1-6]|P|SPAN|DIV|LI|STRONG|SMALL|BLOCKQUOTE)$/.test(node.tagName))continue;
      if(!bound.has(node)){
        if(node.children.length)continue;
        node.contentEditable='plaintext-only';
        node.style.outline='1px dashed #6366f1';
        bound.set(node,name);
        node.addEventListener('input',()=>send({action:'edit',name,text:node.innerText}));
      }
      if(document.activeElement!==node)node.textContent=text;
    }
  });
}

export function attachPreview(form,collection,liveUrl) {
  if(!collection.preview || !liveUrl)return;
  const url=new URL(liveUrl);
  if(url.protocol!=='https:'||url.origin===location.origin)return;
  const fields=new Map();
  for(const control of form.querySelectorAll('[data-field]')){
    const key=control.dataset.field;
    if(collection.fields.some(f=>f.key===key&&['text','textarea'].includes(f.type)))
      fields.set(collection.key+'.'+key,control);
  }
  if(!fields.size)return;
  const host=document.createElement('section');
  const toggle=document.createElement('button');
  toggle.className='btn btn-secondary mb-3';toggle.type='button';
  toggle.textContent='Edit di situs · '+url.origin;
  host.append(toggle);form.prepend(host);
  toggle.onclick=()=>{
    if(!confirm('Kirim teks yang ditandai untuk pratinjau ke '+url.origin+'?'))return;
    toggle.remove();
    const note=document.createElement('p');
    note.textContent='Jika situs tidak mendukung preview, gunakan formulir di bawah.';
    const frame=document.createElement('iframe');
    frame.title='Pratinjau situs';
    frame.sandbox='allow-scripts allow-same-origin';
    frame.style.cssText='width:100%;height:420px;border:1px solid #ddd;margin:10px 0';
    const send=data=>frame.contentWindow?.postMessage({gitara:1,...data},url.origin);
    const active=new Set();
    frame.onload=()=>{active.clear();send({action:'hello'})};
    const listener=e=>{
      if(!frame.isConnected||e.origin!==url.origin||e.source!==frame.contentWindow||e.data?.gitara!==1)return;
      const {action,name,text,names}=e.data;
      if(action==='ready'&&Array.isArray(names)){
        for(const [key,control] of fields)if(names.includes(key)){
          active.add(key);send({action:'set',name:key,text:control.value});
        }
        if(active.size)note.textContent='Edit teks bergaris putus-putus, lalu simpan dari Studio.';
      }else if(action==='edit'&&active.has(name)&&typeof text==='string'){
        const input=fields.get(name);input.value=text;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }
    };
    window.addEventListener('message',listener);
    const observer=new MutationObserver(()=>{
      if(!form.isConnected){window.removeEventListener('message',listener);observer.disconnect()}
    });
    observer.observe(document.body,{childList:true,subtree:true});
    for(const [name,control] of fields)control.addEventListener('input',()=>{
      if(active.has(name))send({action:'set',name,text:control.value});
    });
    frame.src=url.href;host.append(note,frame);
  };
}


// Studio v2. Only the trusted parent can start an editing session.
export function enableGitaraVisual(studio='https://gitaracms.github.io', adapter={}) {
  if (parent===window || window.__gitaraBridge2) return
  window.__gitaraBridge2=true
  const origin=new URL(studio).origin
  const send=(action,detail={})=>parent.postMessage({gitara:2,action,...detail},origin)
  const all=(selector,root=document)=>Array.from(root.querySelectorAll(selector))
  const announce=()=>send('ready',{bridgeVersion:2,capabilities:['inline','image','list',...(window.applyPortfolioOrder?['layout']:[])]})
  let models,editing=false,bindings=new Map(),cards=new Map(),started=false
  let layer,menu,changeTimer,observer
  const style=document.createElement('style')
  style.textContent=`
    *,*::before,*::after { transition:none!important;animation:none!important;scroll-behavior:auto!important }
    [data-reveal],[data-gitara-reveal],.aos-init,[data-aos] {opacity:1!important;visibility:visible!important;transform:none!important}
    [data-gitara-preloader]{display:none!important}
    [data-g-edit]{cursor:pointer!important;outline-offset:3px!important}
    [data-g-edit][contenteditable]:empty{display:inline-block;min-width:5em;min-height:1.3em}
    [data-g-edit][contenteditable][data-hint]:empty::before{content:attr(data-hint)}
    [data-g-edit][contenteditable]:empty::before{content:'Ketik di sini';opacity:.55}
    [data-g-edit]:hover,[data-g-edit]:focus{outline:2px dashed #f2b500!important}
    [data-g-edit][contenteditable]{cursor:text!important;user-select:text!important}
    ${adapter.css||''}`
  function control(label,title,handler) {
    const b=document.createElement('button')
    b.type='button';b.textContent=label;b.title=title;b.setAttribute('aria-label',title)
    b.style.cssText='all:initial;box-sizing:border-box;pointer-events:auto;cursor:pointer;color:#17181a;background:#ffda60;font:700 16px/1.2 system-ui;border:1px solid #17181a;border-radius:10px;padding:9px 12px;box-shadow:0 2px 6px #0003;min-height:40px'
    b.onclick=ev=>{ev.stopPropagation();handler(b)}
    return b
  }
  function popup(button,index,model,item){
    menu?.remove()
    menu=document.createElement('div')
    menu.style.cssText='position:fixed;display:grid;gap:3px;pointer-events:auto;min-width:155px;background:#222;padding:6px;border-radius:12px;max-height:85vh;overflow:auto'
    const entries=[['edit','Edit'],['duplicate','Duplikat'],['up','Naik'],['down','Turun'],['delete','Hapus']]
    const detail=item.querySelector('a[href*="project.html?p="],a[href*="/work/"]')
    if(detail&&new URL(detail.href).origin===location.origin)
      menu.append(control('Buka detail','Buka detail',()=>send('navigate',{href:detail.href})))
    for(const [action,label] of entries){
      if(action==='up'&&!index || action==='down'&&index===model.rows.length-1)continue
      const b=control(label,label,()=>{menu.remove();if(action==='edit')focusCard(item);else send(action,{index,collection:model.key})})
      b.style.background=action==='delete'?'#ffaca1':'#fff';menu.append(b)
    }
    layer.append(menu)
    const r=button.getBoundingClientRect()
    menu.style.left=Math.max(3,Math.min(innerWidth-menu.offsetWidth-5,r.right-menu.offsetWidth))+'px'
    menu.style.top=Math.max(4,Math.min(innerHeight-menu.offsetHeight-4,r.bottom+4))+'px'
  }
  const grids=new Map()
  function position(){
    for(const [grid,plus] of grids){
      if(!grid.isConnected){plus.remove();grids.delete(grid);continue}
      if(grid.hasAttribute('data-add-inline'))continue
      const r=grid.getBoundingClientRect()
      plus.style.display=r.width&&r.top<innerHeight+40&&r.top>=0?'block':'none'
      plus.style.transform='translate('+Math.max(0,r.left)+'px,'+Math.max(0,r.top-44)+'px)'
    }
    for(const [node,b] of cards){
      const r=node.getBoundingClientRect()
      b.style.display=r.width>0&&r.height>0&&r.top<innerHeight&&r.top>-40&&r.right>36&&r.right<innerWidth+36?'block':'none'
      b.style.transform='translate('+Math.max(0,r.right-48)+'px,'+Math.max(0,r.top+5)+'px)'
    }
  }
  // Build a clean fragment without inserting untrusted markup into the page.
  function rich(html){
    const out=document.createElement('div')
    function copy(source,dest){
      for(const node of source.childNodes){
        if(node.nodeType===3){dest.append(node.data);continue}
        if(node.nodeType!==1||['SCRIPT','STYLE','IFRAME','OBJECT','SVG'].includes(node.tagName))continue
        const tag=node.tagName.toLowerCase()
        if(!['p','h2','ul','ol','li','b','strong','i','em','code','blockquote','br','a','del','s','div'].includes(tag)){copy(node,dest);continue}
        const child=document.createElement(tag==='div'?'p':tag)
        if(tag==='a'&&/^(https?:|mailto:|tel:|#|\/)/i.test(node.getAttribute('href')||''))child.setAttribute('href',node.getAttribute('href'))
        copy(node,child);dest.append(child)
      }
    }
    const template=document.createElement('template')
    template.innerHTML=html;copy(template.content,out)
    return out
  }
  function focusCard(card){
    const field=card?.querySelector('h3 [contenteditable],h3[contenteditable]')||card?.querySelector('[contenteditable]')
    if(!field)return
    field.focus()
    const range=document.createRange()
    range.selectNodeContents(field)
    const selection=getSelection()
    selection.removeAllRanges();selection.addRange(range)
  }
  function bind(node,index,key,model){
    const row=model.rows[index],type=model.fields[key]
    if(!row||!Object.hasOwn(model.fields,key)||!node||bindings.has(node))return
    const value=row[key]
    if(type==='image' && node.tagName==='IMG'){
      if(typeof value==='string' && value ){
        const src=adapter.image?.(value)||value
        try{
          const url=new URL(src,document.baseURI)
          if(['http:','https:','blob:'].includes(url.protocol)){
            node.removeAttribute('srcset');node.src=url.href
          }
        }catch{}
      }
    }else if(type==='tags'&&model.key==='skills'){
      const binding={index,key,type,collection:model.key}
      const chip=label=>{
        const li=document.createElement('li')
        li.className='chip'
        li.textContent=label
        if(editing){
          li.contentEditable='plaintext-only'
          li.dataset.gEdit=key
          li.dataset.hint='Skill'
          bindings.set(li,binding)
          li.onkeydown=e=>{
            if(e.key==='Enter'){e.preventDefault();insert()}
            if(e.key==='Backspace'&&!li.textContent){e.preventDefault();li.remove();bindings.delete(li);update()}
          }
        }
        return li
      }
      const update=()=>send('change',{...binding,value:Array.from(node.children,x=>x.innerText.trim()).filter(Boolean)})
      function insert(){
        const li=chip('')
        node.append(li);li.focus()
      }
      node.replaceChildren(...(Array.isArray(value)?value:[]).map(chip))
      if(editing){
        const add=control('＋ Skill','Tambah skill '+(index+1),insert)
        add.dataset.gitaraControl=''
        add.style.marginTop='10px'
        node.after(add)
      }
      bindings.set(node,binding)
      return
    }else if(type==='tags'&&Array.isArray(value)){
      const template=node.firstElementChild
      if(!template)return
      node.replaceChildren(...value.map(label=>{
        const chip=template.cloneNode(false)
        chip.textContent=label
        if(editing)chip.contentEditable='plaintext-only'
        bindings.set(chip,{index,key,type,collection:model.key})
        if(editing)chip.dataset.gEdit=key
        return chip
      }))
    }else if(type==='richtext'){
      if(typeof value==='string'){
        const clean=rich(value)
        if(node.matches('p,span,a')&&clean.children.length===1&&clean.firstElementChild.matches('p'))
          node.replaceChildren(...clean.firstElementChild.childNodes)
        else node.replaceChildren(...clean.childNodes)
      }
      if(editing)node.contentEditable='true'
    }else if(['text','textarea','markdown'].includes(type)){
      if(typeof value==='string'&&node.textContent!==value)node.textContent=value
      if(editing)node.contentEditable='plaintext-only'
    }else if(!['richtext','markdown','image','url','file','text','textarea'].includes(type))return
    bindings.set(node,{index,key,type,collection:model.key})
    if(editing)node.dataset.gEdit=key
  }
  function scan(){
    if(!models)return
    for(const model of models){
    const {key,rows,list}=model
    adapter.prepare?.(model,editing)
    for(const el of all('[data-gitara-collection]')){
      if(el.dataset.gitaraCollection!==key||!list)continue
      if(editing&&!grids.has(el)&&!el.hasAttribute('data-gitara-fixed')){
          const plus=control('＋','Tambah '+key,()=>send('add',{collection:key}))
          grids.set(el,plus)
          if(el.hasAttribute('data-add-inline')){
            plus.dataset.gitaraControl=''
            plus.textContent='＋ '+el.dataset.addInline
            plus.setAttribute('aria-label',el.dataset.addInline)
            plus.style.margin='8px 0 16px'
            const anchor=el.querySelector('.section-title')
            if(anchor)anchor.after(plus)
            else el.before(plus)
          }else{
            Object.assign(plus.style,{position:'absolute',top:'0',left:'0'})
            layer.append(plus)
          }
      }
      for(const [n,item] of all('[data-gitara-item]',el).entries()){
        const id=item.dataset.gitaraItem
        const index=id?rows.findIndex(row=>String(row.slug??row.id)===id):n
        if(!rows[index])continue
        if(item.closest('[data-gitara-collection]')!==el)continue
        if(editing&&!el.hasAttribute('data-gitara-fixed')&&!cards.has(item)){
          const b=control('⋮','Menu '+key+' '+(index+1),button=>popup(button,index,model,item))
          Object.assign(b.style,{position:'absolute',top:'0',left:'0',width:'40px',fontSize:'23px',padding:'0',textAlign:'center'})
          cards.set(item,b);layer.append(b)
        }
        for(const field of all('[data-gitara]',item))if(field.closest('[data-gitara-item]')===item)bind(field,index,field.dataset.gitara.replace(key+'.',''),model)
      }
    }
    if(!list)for(const node of all('[data-gitara]')){
      if(node.dataset.gitara.startsWith(key+'.'))bind(node,0,node.dataset.gitara.slice(key.length+1),model)
    }
    }
    if(editing){
      for(const video of all('video'))video.pause()
      for(const [node,b] of cards)if(!node.isConnected){b.remove();cards.delete(node)}
      for(const node of bindings.keys())if(!node.isConnected)bindings.delete(node)
      position()
    }
    if(!started&&bindings.size){
      const target=Array.from(bindings).find(([,b])=>b.collection===focusItem?.key&&b.index===focusItem.index)
      if(target){
        started=true
        target[0].scrollIntoView({block:'center',behavior:'instant'})
        focusCard(target[0].closest('[data-gitara-item]'))
      }else if(!focusItem){
        started=true
        if(offset)scrollTo(0,offset)
      }
    }
    send('count',{count:bindings.size,items:cards.size})
  }
  let offset=0,focusItem
  function activate(){
    document.head.append(style)
    layer=document.createElement('div')
    layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483646'
    document.body.append(layer)
    const format=document.createElement('div')
    format.style.cssText='display:none;position:absolute;top:6px;left:50%;transform:translateX(-50%);gap:4px;z-index:2'
    for(const [label,title,command] of [['B','Tebal','bold'],['I','Miring','italic'],['S','Coret','strikeThrough']]){
      const b=control(label,title,()=>document.execCommand(command))
      b.onmousedown=e=>e.preventDefault()
      format.append(b)
    }
    layer.append(format)
    document.addEventListener('selectionchange',()=>{
      const selection=getSelection()
      format.style.display=bindings.get(document.activeElement)?.type==='richtext'&&!selection.isCollapsed?'flex':'none'
    })
    addEventListener('scroll',position,{capture:true,passive:true})
    addEventListener('resize',position)
    new ResizeObserver(position).observe(document.body)
    document.addEventListener('pointerdown',e=>{if(!layer.contains(e.target))menu?.remove()},true)
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape')menu?.remove()
      if((e.ctrlKey||e.metaKey)&&e.key==='s'){e.preventDefault();send('save')}
      if(e.target.isContentEditable&&e.key==='Enter'&&bindings.get(e.target)?.type==='text'){e.preventDefault();e.target.blur()}
    },true)
    document.addEventListener('click',e=>{
      if(layer.contains(e.target)||e.target.closest('[data-gitara-control]'))return
      const target=e.target.closest('[data-g-edit]')
      if(target||e.target.closest('a,button')){
        e.preventDefault();e.stopImmediatePropagation()
      }
      if(target?.isContentEditable)target.focus()
      else if(bindings.get(target)?.type==='image'){
        const input=document.createElement('input')
        input.type='file';input.accept='image/png,image/jpeg,image/webp,image/gif,image/avif'
        input.onchange=()=>{if(input.files[0])send('image',{...bindings.get(target),file:input.files[0]})}
        input.click()
      }
    },true)
    document.addEventListener('input',e=>{
      const binding=bindings.get(e.target)
      if(!binding||!e.target.isContentEditable)return
      const value=binding.type==='tags'?Array.from(e.target.parentElement.children,x=>x.innerText.trim()).filter(Boolean):binding.type==='richtext'?rich(e.target.innerHTML).innerHTML:binding.type==='text'?e.target.textContent:e.target.innerText
      send('change',{...binding,value})
    },true)
    document.addEventListener('paste',e=>{
      if(!bindings.has(e.target))return
      e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))
    },true)
    document.addEventListener('drop',e=>e.preventDefault(),true)
    document.addEventListener('submit',e=>e.preventDefault(),true)
  }
  addEventListener('message',async e=>{
    if(e.source!==parent||e.origin!==origin||e.data?.gitara!==2)return
    if(e.data.action==='hello'){announce();return}
    if(e.data.action!=='start'||models)return
    models=e.data.models||[e.data]
    editing=e.data.mode==='edit'
    offset=e.data.scroll||0;focusItem=e.data.focusItem
    if(window.PortfolioHydration)await window.PortfolioHydration.catch(()=>{})
    for(const model of models)for(const row of model.rows)for(const [key,value] of Object.entries(row)){
      if(value instanceof Blob&&model.fields[key]==='image')row[key]=URL.createObjectURL(value)
    }
    let ticking=false
    addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{ticking=false;send('scroll',{value:scrollY})})}},{passive:true})
    document.addEventListener('click',e=>{
      const link=e.target.closest('a[href]')
      if(!link||layer?.contains(link)||editing&&e.target.closest('[data-g-edit]'))return
      const next=new URL(link.href,location.href)
      if(next.origin!==location.origin||link.hasAttribute('download'))return
      if(next.pathname===location.pathname&&next.search===location.search&&next.hash){
        if(editing){e.preventDefault();e.stopImmediatePropagation();document.getElementById(next.hash.slice(1))?.scrollIntoView()}
        return
      }
      if(!editing||next.pathname.endsWith('/project.html')||next.pathname.includes('/work/')||next.hash==='#projects'){
        e.preventDefault();e.stopImmediatePropagation();send('navigate',{href:next.href})
      }
    },true)
    if(e.data.layout){
      try{
        if(typeof window.applyPortfolioOrder!=='function')throw Error('Layout tidak tersedia pada rute ini.')
        if(e.data.mode==='layout'){
          document.head.append(style)
          document.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation()},true)
          document.addEventListener('submit',event=>event.preventDefault(),true)
        }
        await window.applyPortfolioOrder(e.data.layout.order)
        send('layoutReady')
      }catch(error){send('layoutError',{message:error.message});return}
    }
    if(editing)activate()
    for(const model of models)adapter.render?.(model,editing)
    scan()
    observer=new MutationObserver(records=>{
      if(records.every(r=>layer?.contains(r.target)||bindings.has(r.target)))return
      clearTimeout(changeTimer);changeTimer=setTimeout(scan,100)
    })
    observer.observe(document.body,{subtree:true,childList:true})
    setTimeout(scan,800)
  })
  announce()
}
function portfolioAdapter(){
  // Show populated dialog content inline in Studio, retaining the source array indices.
  function extras(host,row,group,title,keys,prefix){
    if(!host||!row||host.querySelector('[data-extra-list="'+group+'"]'))return
    const indices=new Set(Object.keys(row).filter(k=>k.startsWith(group+'.')).map(k=>k.split('.')[1]))
    if(!indices.size)return
    const section=document.createElement('section')
    section.dataset.extraList=group
    section.style.cssText='grid-column:1/-1;flex-basis:100%;min-width:0;margin:1rem 0;overflow-wrap:anywhere'
    const heading=document.createElement('h3')
    heading.textContent=title
    section.append(heading)
    for(const i of indices){
      const card=document.createElement('article')
      card.className='panel'
      card.style.cssText='margin:10px 0;padding:16px;line-height:1.6'
      for(const key of keys){
        const path=group+'.'+i+'.'+key
        if(typeof row[path]!=='string')continue
        const field=document.createElement(key.startsWith('title')||key==='name'?'h4':'p')
        field.dataset.gitara=prefix+path
        field.dataset.hint=key
        field.textContent=row[path]
        card.append(field)
      }
      if(card.childElementCount)section.append(card)
    }
    if(section.childElementCount>1)host.append(section)
  }

  const lang=document.documentElement.lang==='id'?'id':'en'
  const mark=(selector,key)=>{const n=document.querySelector(selector);if(n)n.dataset.gitara=key}
  return {
    css:`
      body,html{scroll-behavior:auto!important}
      #skills .panel h3,.entry-head{padding-right:40px}
      .entry .bullets[data-g-edit]:empty{display:block}
      .hero-copy{pointer-events:none!important}.hero-copy>* , .hero-photo[data-g-edit]{pointer-events:auto!important}
      .hero-art:has(.hero-photo[data-g-edit]){z-index:2!important;pointer-events:auto!important}
      .hero-copy,.hero-art,[data-parallax],.deck-mode main>section{opacity:1!important;visibility:visible!important;transform:none!important}
      .has-cursor,.has-cursor *{cursor:auto!important}
      .cursor,.cursor-dot,.cursor-ring{display:none!important}
      [data-projects-grid] .project-link::after{pointer-events:none!important}
    `,
    prepare({key,rows},editing){
      const locale=window.PortfolioI18n?.lang||lang
      if(editing&&key==='profile'){
        const host=document.querySelector('.cv-actions')?.parentElement
        extras(host,rows[0],'certificates',locale==='id'?'Sertifikat':'Certificates',['title','issuer','date','expires','link'],'profile.')
        extras(host,rows[0],'testimonials',locale==='id'?'Testimoni':'Testimonials',['quote_'+locale,'name','role'],'profile.')
      }
      if(key==='profile'){
        const labels={
          '.hero-actions .btn-primary span':'hero_cta','.hero-facts li:first-child strong':'identity_fact',
          '.hero-facts li:first-child span':'education_fact','.hero-facts li:nth-child(2) strong':'currently',
          '.hero-facts li:last-child strong':'availability','.hero-facts li:last-child span':'availability_detail',
          '#about .prose p:first-of-type':'about_lead','#about .prose p:nth-of-type(2)':'about_body',
          '#projects .section-sub':'projects_sub','#projects .projects-more a span':'projects_more',
          '.contact-eyebrow':'contact_eyebrow','#contact-title [data-id]':'contact_title','.contact-card .lead':'contact_lead',
          '.contact-channel legend':'contact_send_via','.contact-submit span[data-id]':'contact_submit'
        }
        for(const id of ['about','skills','experience','projects','organization','education'])
          labels['#'+id+' .section-title [data-id]']=id+'_title'
        for(const [selector,field] of Object.entries(labels))mark(selector,'profile.'+field+'_'+lang)
        for(const id of ['about','skills','experience','projects','contact'])mark('.nav-links a[href="#'+id+'"]','profile.nav_'+id+'_'+lang)
        document.querySelectorAll('.contact-list li a').forEach((node,i)=>{
          const field=['email','whatsapp_display','github_display','linkedin_display'][i]
          if(field)node.dataset.gitara='profile.'+field
        })
      }
      if(['skills','experience','education','organization'].includes(key)){
        const section=document.getElementById(key)
        if(!section)return
        const items=section.querySelectorAll(key==='skills'?'.grid .panel':'article.entry')
        if(items.length!==rows.length)return
        section.dataset.gitaraCollection=key
        section.dataset.addInline={skills:'Tambah kategori skill',experience:'Tambah pengalaman',organization:'Tambah organisasi',education:'Tambah pendidikan'}[key]
        items.forEach((item,i)=>{
          item.dataset.gitaraItem=''
          const map={'h3':key==='experience'?'role':'title','.entry-period':'period','.entry-tech':'tech','.entry-tag':'tag','.bullets':'bullets'}
          map[key==='experience'?'.entry-org span:not(.entry-tag)':'.entry-org']='org'
          for(const [selector,field] of Object.entries(map)){
            const n=item.querySelector(selector)
            if(n){
              const locale=window.PortfolioI18n?.lang||lang
              n.dataset.gitara=field+'_'+locale
              n.dataset.hint={title:'Judul',role:'Posisi',period:'Periode',org:'Institusi',tech:'Detail',tag:'Tipe',bullets:'Deskripsi'}[field]
              if(field==='bullets'&&location.search.includes('gitara-mode=edit'))n.hidden=false
              const value=rows[i][n.dataset.gitara]??rows[i][field+'_'+(locale==='en'?'id':'en')]??''
              if(field!=='bullets'&&!n.hasAttribute('data-g-edit')&&n.textContent!==value)n.textContent=value
            }
          }
          if(key==='skills'&&item.querySelector('.chips'))item.querySelector('.chips').dataset.gitara='items'
        })
      }

      if(key==='profile'){
        mark('.hero-photo','profile.portrait_image')
        mark('.hero-copy .lead','profile.tagline_'+lang)
        mark('.hero-copy .meta','profile.location_'+lang)
      }
      if(key!=='projects')return
      const grid=document.querySelector('[data-projects-grid]')
      if(grid){
        grid.dataset.gitaraCollection=key
        for(const card of grid.querySelectorAll('.project')){
          card.dataset.gitaraItem=card.dataset.slug
          const chips=card.querySelector('.chips')
          const row=rows.find(x=>x.slug===card.dataset.slug)
          if(chips&&row)chips.dataset.gitara=row.cardChips?'cardChips':'tech'
          for(const [sel,name] of [['.project-link','name'],['.badge','badge_'+lang],['.project-blurb','blurb_'+lang]]){
            const n=card.querySelector(sel)
            if(n)n.dataset.gitara=name
          }
        }
      }
      const root=document.querySelector('#project-root')
      if(root?.querySelector('h1')&&rows.some(x=>x.slug===new URLSearchParams(location.search).get('p'))){
        root.dataset.gitaraFixed="";root.dataset.gitaraCollection=key
        root.querySelector('.pd').dataset.gitaraItem=new URLSearchParams(location.search).get('p')
        const locale=window.PortfolioI18n?.lang==='id'?'id':'en'
        if(editing){
          const project=rows.find(x=>x.slug===root.querySelector('.pd').dataset.gitaraItem)
          extras(root.querySelector('.pd-hero'),project,'timeline',locale==='id'?'Tahapan proyek':'Project timeline',['date','title_'+locale,'body_'+locale],'')
        }
        mark('#project-root h1','name')
        mark('#project-root .pd-hero .badge','badge_'+locale)
        mark('#project-root .pd-tagline','tagline_'+locale)
        mark('#project-root .pd-about','about_'+locale)
      }
    },
    render({key,rows},editing){
      window.renderGitaraList?.(key,rows,editing)
      if(key==='projects'){
        window.__gitaraProjects=rows
        window.dispatchEvent(new CustomEvent('gitara:projects'))
      }
    }
  }
}
