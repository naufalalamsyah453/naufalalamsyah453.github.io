// The site's own layout is retained. Studio controls which optional fields are published.
let schema;
export const settings=fetch('data/schema.json',{cache:'no-cache'})
  .then(r=>r.ok?r.json():null).then(data=>{schema=data}).catch(()=>{});
export function feature(collection,key){
  if(!schema?.features)return true;
  const field=schema.collections?.find(c=>c.id===collection)?.fields?.find(f=>f.key===key);
  return !!field && schema.features[collection]!==false && schema.features[key]!==false &&
    schema.features[collection+'.'+key]!==false;
}
export function webURL(value){
  if(!value||!String(value).trim())return '';
  try{
    const url=new URL(value,document.baseURI);
    return /^https?:$/.test(url.protocol)&&!url.username&&!url.password?url.href:'';
  }catch{return ''}
}
const list=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==='object'):[];
const node=(tag,text='')=>Object.assign(document.createElement(tag),{textContent:text});
const label=(item,key,lang)=>item[key+'_'+lang]||item[key+'_en']||item[key+'_id']||'';
const button=(name,action)=>Object.assign(node('button',name),{type:'button',className:'btn btn-ghost',onclick:action});
function box(title){
  const d=node('dialog');
  d.setAttribute('aria-label',title);d.setAttribute('data-native-scroll','');
  d.style.cssText='width:min(92vw,620px);max-height:80dvh;overflow:auto;overscroll-behavior:contain;margin:auto;padding:clamp(1rem,4vw,2rem);border:1px solid currentColor;border-radius:20px;color:var(--text);background:var(--bg);overflow-wrap:anywhere';
  const h=node('h2',title);
  const close=button('×',()=>d.close());close.setAttribute('aria-label',document.documentElement.lang==='id'?'Tutup':'Close');
  close.style.float='right';d.append(close,h);
  d.onclose=()=>d.remove();document.body.append(d);
  return d;
}
export async function setupProfile(data,download,reset){
  if(!data||!download)return;
  await settings;
  const host=download.parentElement;
  const pdf=path=>{
    const url=webURL(path);
    return url&&/\.pdf$/i.test(new URL(url).pathname)?url:'';
  };
  const primary=pdf(data.cv_file??download.getAttribute('href'));
  const enabled=k=>feature('profile',k);
  const extra=enabled('resumes')?list(data.resumes):[];
  const certs=enabled('certificates')?list(data.certificates).filter(x=>x.title):[];
  const quotes=enabled('testimonials')?list(data.testimonials).filter(x=>x.quote_en||x.quote_id):[];
  let selected=primary;
  function render(){
    const lang=window.PortfolioI18n?.lang||document.documentElement.lang;
    const id=lang==='id';
    host.querySelectorAll('[data-profile-extra]').forEach(x=>x.remove());
    const attach=el=>{el.dataset.profileExtra='';host.append(el)};
    const options=new Map();
    if(primary)options.set(primary,id?'CV utama':'Main CV');
    const alt=enabled('cv_alt_file')&&pdf(data.cv_alt_file);
    if(alt)options.set(alt,enabled('cv_alt_label')&&data.cv_alt_label||(id?'CV alternatif':'Alternate CV'));
    for(const x of extra)if(pdf(x.file))options.set(pdf(x.file),x.label||x.file);
    if(!options.has(selected))selected=options.keys().next().value;
    download.hidden=!selected;host.querySelector('.cv-toggle').hidden=!selected;
    if(selected)download.href=selected;else download.removeAttribute('href');
    if(options.size>1){
      const select=node('select');select.className='btn btn-ghost';
      select.style.maxWidth='100%';select.setAttribute('aria-label',id?'Pilih CV':'Choose CV');
      for(const [path,text] of options)select.add(new Option(text,path,false,path===selected));
      select.onchange=()=>{selected=select.value;download.href=selected;reset()};
      attach(select);
    }
    for(const [rows,title] of [[certs,id?'Sertifikat':'Certificates'],[quotes,id?'Testimoni':'Testimonials']]){
      if(!rows.length)continue;
      attach(button(title,()=>{
        const dialog=box(title);
        for(const row of rows){
          const entry=node('article');entry.style.cssText='margin-top:1.2rem;line-height:1.6';
          if(rows===certs){
            entry.append(node('h3',row.title),node('p',[row.issuer,row.date,row.expires&&(id?'Berlaku hingga ':'Valid until ')+row.expires].filter(Boolean).join(' · ')));
            const url=webURL(row.link);
            if(url)entry.append(Object.assign(node('a',id?'Verifikasi ↗':'Verify ↗'),{href:url,target:'_blank',rel:'noopener noreferrer'}));
          }else entry.append(node('blockquote',label(row,'quote',lang)),node('strong',[row.name,row.role].filter(Boolean).join(' · ')));
          dialog.append(entry);
        }
        dialog.showModal();
      }));
    }
  }
  render();window.PortfolioI18n?.on(render);
}
const cache=new Map();
export function setupProject(root,p,lang){
  const id=lang==='id',actions=root.querySelector('.pd-actions');
  const enabled=k=>feature('projects',k);
  if(!actions)return;
  for(const cls of ['.pd-facts','.pd-actions']){
    const el=root.querySelector(cls);if(el&&!el.children.length)el.style.display='none';
  }
  const stats=p.githubStats&&enabled('githubStats')&&/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/?$/i.exec(p.repoUrl);
  const timeline=enabled('timeline')?list(p.timeline).filter(x=>label(x,'title',lang)||label(x,'body',lang)):[];
  const before=enabled('before')&&webURL(p.before),after=enabled('after')&&webURL(p.after);
  if(!stats&&!timeline.length&&!(before&&after))return;
  actions.style.display='';
  if(stats){
    const b=button(id?'Statistik GitHub':'GitHub stats',async()=>{
      b.disabled=true;b.textContent=id?'Memuat…':'Loading…';
      try{
        const url='https://api.github.com/repos/'+stats[1]+'/'+stats[2].replace(/\.git$/,'');
        if(!cache.has(url)){
          const res=await fetch(url,{signal:AbortSignal.timeout(9000)});
          if(!res.ok)throw Error();
          cache.set(url,await res.json());
        }
        const r=cache.get(url);
        b.textContent=['★ '+r.stargazers_count,r.language,r.pushed_at?.slice(0,10)].filter(Boolean).join(' · ');
      }catch{b.disabled=false;b.textContent=id?'Coba lagi · GitHub':'Retry · GitHub'}
    });
    actions.append(b);
  }
  if(timeline.length){
    const title=id?'Tahapan proyek':'Project timeline';
    actions.append(button(title,()=>{
      const d=box(title);
      timeline.forEach((row,i)=>{
        const item=node('article');item.style.cssText='margin-top:1.5rem;line-height:1.6';
        item.append(node('small',row.date||String(i+1).padStart(2,'0')),node('h3',label(row,'title',lang)),node('p',label(row,'body',lang)));
        d.append(item);
      });
      d.showModal();
    }));
  }
  if(before&&after){
    const title=id?'Sebelum dan sesudah':'Before and after';
    actions.append(button(title,()=>{
      const d=box(title),frame=node('div'),range=node('input');
      frame.style.cssText='display:grid;clear:both;padding-block:1rem';
      for(const [src,alt] of [[before,id?'Sebelum':'Before'],[after,id?'Sesudah':'After']]){
        const img=Object.assign(new Image(),{src,alt});
        img.style.cssText='grid-area:1/1;align-self:center;object-fit:contain;width:100%;max-height:50vh';
        frame.append(img);
      }
      range.type='range';range.value=50;range.style.width='100%';range.setAttribute('aria-label',title);
      range.oninput=()=>frame.lastChild.style.clipPath='inset(0 0 0 '+range.value+'%)';
      range.oninput();d.append(frame,range);d.showModal();
    }));
  }
}
