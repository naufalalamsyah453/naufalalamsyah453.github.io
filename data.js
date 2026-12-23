/* Portfolio project data — featured projects.
   Every entry carries bilingual copy (en / id), a universal workflow definition
   (start, input, process, decision, output, end) that project.js renders as an
   animated SVG flowchart, plus use cases and step-by-step notes. */
(function () {
  "use strict";

  window.PORTFOLIO_PROJECTS = [
    /* ------------------------------------------------------------------ 1 */
    {
      slug: "winrust-refork",
      name: "WinRust REfork",
      repo: "winrust-refork",
      repoUrl: "https://github.com/naufalalamsyah453/winrust-refork",
      parent: "limeflash/winrust-re",
      parentUrl: "https://github.com/limeflash/winrust-re",
      liveUrl: null,
      language: "Rust",
      license: "MIT | Apache-2.0",
      pushed: "2026-12-23",
      badge: { en: "Fork · Active", id: "Fork · Aktif" },
      blurb: {
        en: "Modular Windows 10/11 shell in Rust — taskbar, Start launcher, Explorer, NTFS search, task manager, disk cleaner and Settings, shipped as one installer exe.",
        id: "Shell Windows 10/11 modular dalam Rust — taskbar, Start launcher, Explorer, pencarian NTFS, task manager, pembersih disk, dan Settings, dikemas dalam satu installer exe."
      },
      tagline: {
        en: "A modular desktop shell for Windows 10 and 11, written in Rust — replace the taskbar, Start menu, file manager, search and more, one piece at a time.",
        id: "Shell desktop modular untuk Windows 10 dan 11, ditulis dalam Rust — ganti taskbar, Start menu, file manager, search, dan lainnya satu per satu."
      },
      facts: [
        { value: "0.8.48", label: { en: "current release", id: "rilis saat ini" } },
        { value: "20", label: { en: "plugin crates", id: "crate plugin" } },
        { value: "2024", label: { en: "Rust edition", id: "edisi Rust" } },
        { value: "1 exe", label: { en: "installer", id: "installer" } }
      ],
      about: {
        en: [
          "WinRust REfork is an actively developed re-fork of WinRust RE: a native Windows shell replacement that ships as a single installer executable (currently v0.8.48). Instead of rewriting the entire desktop, it lets you pick which pieces to replace — taskbar/topbar, Start launcher, Rust Explorer, NTFS search, task manager, disk cleaner and Settings — while Windows Explorer can stay as a fallback shell.",
          "The repository is a Cargo workspace: the plugin-launcher binary handles installing, selecting and updating components, while every shell surface lives in its own plugin crate under plugins/ (20 plugins at the time of writing). It targets power users who want a fast, keyboard-friendly, Rust-native shell with Windows' own recovery paths still intact."
        ],
        id: [
          "WinRust REfork adalah re-fork WinRust RE yang aktif dikembangkan: pengganti shell Windows native yang dikirim sebagai satu installer executable (saat ini v0.8.48). Alih-alih menulis ulang seluruh desktop, kamu bisa memilih bagian mana yang diganti — taskbar/topbar, Start launcher, Rust Explorer, pencarian NTFS, task manager, pembersih disk, dan Settings — sementara Windows Explorer tetap bisa dipakai sebagai shell cadangan.",
          "Repositorinya berupa Cargo workspace: binary plugin-launcher menangani instalasi, pemilihan, dan pembaruan komponen, sedangkan setiap permukaan shell tinggal di crate plugin-nya sendiri di bawah plugins/ (20 plugin saat tulisan ini dibuat). Sasaran penggunanya adalah power user yang ingin shell Rust-native yang cepat dan ramah keyboard tanpa kehilangan jalur pemulihan bawaan Windows."
        ]
      },
      analysis: {
        en: [
          {
            title: "Plugin architecture",
            text: "Every shell surface is an independent crate in plugins/ (topbar, rust-explorer, rust-search, rust-settings, rust-term, rtaskmgr-win32, winrust-disk, ...). The installer only deploys and launches the plugins the user selected, so features evolve without turning into one monolith."
          },
          {
            title: "Direct2D UI layer",
            text: "ui/ hosts the window, custom widgets (widgets/, gfx/) and a Direct2D renderer built on windows-sys and windows. There is no WebView or Electron runtime, which keeps startup light and idle memory low."
          },
          {
            title: "Verified self-update",
            text: "src/update verifies update manifests with ed25519-dalek and checks the payload with sha2 before swapping binaries. update-key.pub lives in the repo, and dedicated tests cover manifest parsing (update-manifest) and the swap step (update-swap)."
          },
          {
            title: "Safe install and rollback",
            text: "src/install creates a restore point, deploys the payload and handles disk moves. Tests such as install-disk-move and a separate installer-ui example target (src/ui_preview.rs) allow fake-step previews, --bench and --selftest runs without touching a real desktop."
          },
          {
            title: "Deep Windows integration",
            text: "ReShell/, integrations/file-dialog and the plugins hook into Explorer, standard file dialogs, DxDiag and Windows settings/security pages, so the replacement shell cooperates with Win32 instead of fighting it."
          }
        ],
        id: [
          {
            title: "Arsitektur plugin",
            text: "Setiap permukaan shell adalah crate independen di plugins/ (topbar, rust-explorer, rust-search, rust-settings, rust-term, rtaskmgr-win32, winrust-disk, ...). Installer hanya men-deploy dan menjalankan plugin yang dipilih pengguna, jadi fitur bisa berkembang tanpa menjadi satu monolit."
          },
          {
            title: "Lapisan UI Direct2D",
            text: "ui/ berisi window, widget kustom (widgets/, gfx/), dan renderer Direct2D di atas windows-sys dan windows. Tidak ada WebView atau Electron, sehingga startup ringan dan memori idle tetap rendah."
          },
          {
            title: "Self-update terverifikasi",
            text: "src/update memverifikasi manifest update dengan ed25519-dalek dan mengecek payload dengan sha2 sebelum menukar binary. update-key.pub tersimpan di repo, dan test khusus mencakup parsing manifest (update-manifest) serta langkah swap (update-swap)."
          },
          {
            title: "Instalasi aman dan rollback",
            text: "src/install membuat restore point, men-deploy payload, dan menangani perpindahan disk. Test seperti install-disk-move dan target contoh installer-ui terpisah (src/ui_preview.rs) memungkinkan pratinjau langkah palsu, --bench, dan --selftest tanpa menyentuh desktop sungguhan."
          },
          {
            title: "Integrasi Windows mendalam",
            text: "ReShell/, integrations/file-dialog, dan plugin terhubung ke Explorer, dialog file standar, DxDiag, serta halaman settings/security Windows, sehingga shell pengganti bekerja sama dengan Win32 alih-alih melawannya."
          }
        ]
      },
      workflow: {
        title: { en: "Install, run and update", id: "Instal, jalankan, dan update" },
        intro: {
          en: "A universal desktop-shell flow: install, choose what to replace, run it, then keep it current through verified updates.",
          id: "Alur umum shell desktop: pasang, pilih yang ingin diganti, jalankan, lalu jaga tetap terbaru lewat update terverifikasi."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "User runs the installer", id: "Pengguna menjalankan installer" } },
          { id: "n2", type: "input", col: 0, row: 1, label: { en: "Pick shell components & install folder", id: "Pilih komponen shell & folder instalasi" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Back up, deploy files & register components", id: "Backup, salin file & daftarkan komponen" } },
          { id: "n4", type: "output", col: 0, row: 3, label: { en: "Selected components load as the shell", id: "Komponen terpilih aktif sebagai shell" } },
          { id: "n5", type: "end", col: 0, row: 4, label: { en: "Desktop is ready to use", id: "Desktop siap dipakai" } },
          { id: "n6", type: "process", col: 1, row: 1, label: { en: "Check signed update manifest", id: "Cek manifest update bertanda tangan" } },
          { id: "n7", type: "decision", col: 1, row: 2, label: { en: "Update valid?", id: "Update valid?" } },
          { id: "n8", type: "process", col: 1, row: 3, label: { en: "Install update & reload components", id: "Pasang update & muat ulang komponen" } },
          { id: "n9", type: "end", col: 1, row: 4, label: { en: "Keep current version running", id: "Versi sekarang tetap berjalan" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n4", to: "n6", label: { en: "update check", id: "cek update" } },
          { from: "n6", to: "n7" },
          { from: "n7", to: "n8", label: { en: "yes", id: "ya" } },
          { from: "n7", to: "n9", fromPort: "right", toPort: "right", via: "outerRight", label: { en: "no", id: "tidak" } },
          { from: "n8", to: "n4", fromPort: "left", toPort: "right", label: { en: "reload", id: "muat ulang" } }
        ],
        usecases: {
          en: [
            "Replace the Windows taskbar with a fast, keyboard-friendly shell.",
            "Swap only the Start launcher, Explorer, search or task manager.",
            "Try a custom shell safely while Windows restore points stay available.",
            "Roll back to Windows Explorer at any time."
          ],
          id: [
            "Mengganti taskbar Windows dengan shell cepat yang ramah keyboard.",
            "Hanya mengganti Start launcher, Explorer, pencarian, atau task manager.",
            "Mencoba shell kustom dengan aman selama restore point Windows tetap tersedia.",
            "Kembali ke Windows Explorer kapan saja."
          ]
        },
        steps: {
          en: [
            "The installer starts and asks which shell components (topbar, Start, Explorer, search, ...) to replace and where to install them.",
            "When System Protection is available it creates a restore point, then deploys the files and registers the selected components.",
            "The chosen components load and take over as the custom shell; Windows Explorer can remain available as a fallback.",
            "An update check reads a manifest signed with Ed25519 and verifies the payload with SHA-256.",
            "Only when both checks pass are the binaries replaced and components reloaded; otherwise the current version keeps running."
          ],
          id: [
            "Installer dijalankan dan menanyakan komponen shell mana (topbar, Start, Explorer, search, ...) yang diganti serta lokasi instalasinya.",
            "Bila System Protection aktif, installer membuat restore point, lalu men-deploy file dan mendaftarkan komponen yang dipilih.",
            "Komponen terpilih dimuat dan mengambil alih sebagai shell kustom; Windows Explorer tetap bisa dipakai sebagai cadangan.",
            "Saat cek update, updater membaca manifest bertanda tangan Ed25519 dan memverifikasi payload dengan SHA-256.",
            "Hanya jika kedua pemeriksaan lolos binary diganti dan komponen dimuat ulang; jika tidak, versi sekarang tetap berjalan."
          ]
        }
      },
      tech: ["Rust 2024", "Win32 API", "Direct2D", "Cargo workspace", "Ed25519", "SHA-256"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/winrust-refork", primary: true },
        { label: { en: "Upstream: winrust-re", id: "Upstream: winrust-re" }, url: "https://github.com/limeflash/winrust-re" }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 2 */
    {
      slug: "kodequest",
      name: "KodeQuest",
      repo: "kodequest.github.io",
      repoUrl: "https://github.com/KodeQuest/KodeQuest.github.io",
      parent: null,
      parentUrl: null,
      liveUrl: "https://kodequest.github.io",
      language: "TypeScript",
      license: null,
      pushed: "2026-11-13",
      badge: { en: "Org project · Live", id: "Proyek org · Live" },
      blurb: {
        en: "Gamified programming-fundamentals platform — 9 languages, 30 lessons and 240 questions with XP, streaks, per-language explainers and a browser sandbox for HTML/CSS/JS, Python, C++ and MySQL.",
        id: "Platform dasar pemrograman bergamifikasi — 9 bahasa, 30 pelajaran, dan 240 soal dengan XP, streak, penjelasan tiap bahasa, serta sandbox browser untuk HTML/CSS/JS, Python, C++, dan MySQL."
      },
      tagline: {
        en: "Learn to code like playing a game: bite-sized lessons with XP and streaks, a built-in sandbox that runs Python, C++ and MySQL in the browser, and an explainer for every language.",
        id: "Belajar koding seperti bermain: pelajaran singkat dengan XP dan streak, sandbox bawaan yang menjalankan Python, C++ dan MySQL di browser, plus penjelasan untuk setiap bahasa."
      },
      facts: [
        { value: "9", label: { en: "languages", id: "bahasa" } },
        { value: "30", label: { en: "lessons", id: "pelajaran" } },
        { value: "240", label: { en: "questions", id: "soal" } },
        { value: "4", label: { en: "question formats", id: "format soal" } }
      ],
      about: {
        en: [
          "KodeQuest is a gamified platform for learning programming fundamentals, live at kodequest.github.io. It covers nine languages — HTML, CSS, JavaScript, React, PHP, MySQL, Python, Java and C++ — through 30 lessons and 240 questions with multiple-choice, code-ordering, fill-in-the-blank and typed-answer formats. XP, streaks, sound effects and local progress turn daily practice into play.",
          "The repository is a Next.js 16 static-export app (React 19, TypeScript, Tailwind CSS v4) deployed to GitHub Pages by a workflow. Alongside the lesson path it ships language explainers, a scoreboard, JSON progress export/import and a /sandbox page where HTML/CSS/JS previews live and Python (Pyodide), C++ (JSCPP) and MySQL (sql.js) run entirely in the browser tab."
        ],
        id: [
          "KodeQuest adalah platform bergamifikasi untuk belajar dasar-dasar pemrograman yang sudah live di kodequest.github.io. Cakupannya sembilan bahasa — HTML, CSS, JavaScript, React, PHP, MySQL, Python, Java, dan C++ — lewat 30 pelajaran dan 240 soal dengan format pilihan ganda, urutan kode, isi rumpang, dan ketik jawaban. XP, streak, efek suara, dan progres lokal membuat latihan harian terasa seperti bermain.",
          "Repositorinya adalah aplikasi static export Next.js 16 (React 19, TypeScript, Tailwind CSS v4) yang di-deploy ke GitHub Pages lewat workflow. Selain jalur belajar, ada penjelasan tiap bahasa, scoreboard, ekspor/impor progres JSON, dan halaman /sandbox tempat pratinjau HTML/CSS/JS berjalan langsung serta Python (Pyodide), C++ (JSCPP), dan MySQL (sql.js) berjalan sepenuhnya di dalam tab browser."
        ]
      },
      analysis: {
        en: [
          {
            title: "JSON question bank with typed loaders",
            text: "data/languages/<bahasa>.json stores every lesson and its questions as data; lib/data.ts defines the question types (mc, order, fill, type), exposes LANGUAGES/ALL_LESSONS and helpers such as getQuestionsByType. Adding a language means adding one JSON file and registering it in the list."
          },
          {
            title: "Gamified progress in lib/store.tsx",
            text: "A React store tracks XP, streaks and completed lessons, persists them to localStorage and can export/import progress as JSON. lib/sound.ts generates effects with the Web Audio API, while ScoreBoard and LessonComplete visualise progress without a backend."
          },
          {
            title: "Explainer track for each language",
            text: "components/explainers/ holds dedicated explainer content for HTML, CSS, JS, React, PHP, MySQL, Python, Java and C++ plus a shared kit. ExplainerModal and ExplainerPlayer step through cards on demand, so learners can look up syntax while answering questions."
          },
          {
            title: "Sandbox runtimes inside Web Workers",
            text: "/sandbox combines an HTML/CSS/JS live preview with Python via Pyodide and C++ via JSCPP, each compiled to public/vendor workers and orchestrated by lib/useRuntime.ts. Environments download lazily when their tab is opened, the interactive console feeds stdin lines, and runaway code is stopped after a time limit."
          },
          {
            title: "MySQL tab, persistent DB and static export",
            text: "A third runtime runs MySQL statements through sql.js in a worker, with a database that persists in browser storage and a Reset database button. Recent commits also added fullscreen preview, #namawarna colour names in CSS and an interactive console; next.config.mjs uses output: 'export' with basePath filled by the GitHub Actions deploy workflow."
          }
        ],
        id: [
          {
            title: "Bank soal JSON dengan loader bertipe",
            text: "data/languages/<bahasa>.json menyimpan semua pelajaran dan soal sebagai data; lib/data.ts mendefinisikan tipe soal (mc, order, fill, type), mengekspor LANGUAGES/ALL_LESSONS, dan helper seperti getQuestionsByType. Menambah bahasa berarti menambah satu file JSON lalu mendaftarkannya di daftar."
          },
          {
            title: "Progres bergamifikasi di lib/store.tsx",
            text: "Store React melacak XP, streak, dan pelajaran yang selesai, menyimpannya ke localStorage, serta bisa ekspor/impor progres sebagai JSON. lib/sound.ts menghasilkan efek suara dengan Web Audio API, sementara ScoreBoard dan LessonComplete memvisualkan progres tanpa backend."
          },
          {
            title: "Jalur penjelasan untuk tiap bahasa",
            text: "components/explainers/ berisi materi penjelasan khusus HTML, CSS, JS, React, PHP, MySQL, Python, Java, dan C++ plus kit bersama. ExplainerModal dan ExplainerPlayer menelusuri kartu sesuai permintaan, jadi pelajar bisa mengecek sintaks saat menjawab soal."
          },
          {
            title: "Runtime sandbox di dalam Web Worker",
            text: "/sandbox menggabungkan pratinjau live HTML/CSS/JS dengan Python lewat Pyodide dan C++ lewat JSCPP, masing-masing dikompilasi ke worker public/vendor dan diatur lib/useRuntime.ts. Environment diunduh lazy saat tab-nya dibuka, konsol interaktif mengirim baris stdin, dan kode yang macet dihentikan setelah batas waktu."
          },
          {
            title: "Tab MySQL, DB persisten, dan static export",
            text: "Runtime ketiga menjalankan perintah MySQL lewat sql.js di worker, dengan database yang tersimpan di penyimpanan browser dan tombol Reset database. Commit terbaru juga menambah pratinjau fullscreen, nama warna #namawarna di CSS, dan konsol interaktif; next.config.mjs memakai output: 'export' dengan basePath yang diisi workflow deploy GitHub Actions."
          }
        ]
      },
      workflow: {
        title: { en: "One lesson loop", id: "Satu loop pelajaran" },
        intro: {
          en: "A universal learning loop: pick a language and lesson, study the material or try the sandbox, answer questions, get XP and a saved streak — or review the explanation and retry.",
          id: "Loop belajar universal: pilih bahasa dan pelajaran, pelajari materi atau coba sandbox, jawab soal, dapatkan XP dan streak tersimpan — atau pelajari penjelasan lalu coba lagi."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Open KodeQuest", id: "Buka KodeQuest" } },
          { id: "n2", type: "input", col: 0, row: 1, label: { en: "Pick a language & lesson", id: "Pilih bahasa & pelajaran" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Read the explainer or practice in Sandbox", id: "Baca penjelasan atau latihan di Sandbox" } },
          { id: "n4", type: "input", col: 0, row: 3, label: { en: "Answer the lesson questions", id: "Jawab soal pelajaran" } },
          { id: "n5", type: "decision", col: 0, row: 4, label: { en: "All answers correct?", id: "Semua jawaban benar?" } },
          { id: "n6", type: "process", col: 0, row: 5, label: { en: "Award XP, extend streak & play sound", id: "Beri XP, tambah streak & mainkan suara" } },
          { id: "n7", type: "output", col: 0, row: 6, label: { en: "Save progress in the browser", id: "Simpan progres di browser" } },
          { id: "n8", type: "end", col: 0, row: 7, label: { en: "Lesson complete, next lesson unlocked", id: "Pelajaran selesai, pelajaran berikutnya terbuka" } },
          { id: "n9", type: "process", col: 1, row: 5, label: { en: "Highlight the answer & show explainer", id: "Tandai jawaban & tampilkan penjelasan" } },
          { id: "n10", type: "process", col: 1, row: 6, label: { en: "Review material, learner retries", id: "Pelajari ulang materi, pelajar mencoba lagi" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n5", to: "n6", label: { en: "yes", id: "ya" } },
          { from: "n6", to: "n7" },
          { from: "n7", to: "n8" },
          { from: "n5", to: "n9", label: { en: "no", id: "tidak" } },
          { from: "n9", to: "n10" },
          { from: "n10", to: "n4", fromPort: "right", toPort: "right", via: "outerRight", label: { en: "retry", id: "coba lagi" } }
        ],
        usecases: {
          en: [
            "Self-paced study of programming fundamentals across nine languages.",
            "Classroom warm-ups and quizzes backed by XP and streaks.",
            "Practising HTML/CSS/JS, Python, C++ or MySQL in a browser sandbox with nothing to install.",
            "Building a daily coding habit with streaks and progress that stays on the device."
          ],
          id: [
            "Belajar mandiri dasar pemrograman di sembilan bahasa sesuai kecepatan sendiri.",
            "Pemanasan kelas dan kuis yang didukung XP serta streak.",
            "Latihan HTML/CSS/JS, Python, C++, atau MySQL di sandbox browser tanpa perlu instalasi.",
            "Membangun kebiasaan ngoding harian lewat streak dan progres yang tersimpan di perangkat."
          ]
        },
        steps: {
          en: [
            "The learner opens kodequest.github.io and picks one of nine language paths — HTML, CSS, JavaScript, React, PHP, MySQL, Python, Java or C++.",
            "Each lesson opens with its material or explainer cards; a sandbox tab is one click away for trying HTML/CSS/JS, Python, C++ or MySQL directly in the browser.",
            "Questions come from the language's JSON bank in four formats: multiple choice, code ordering, fill in the blank and typed answers checked against accepted variants.",
            "A fully correct lesson awards XP, extends the daily streak, plays a Web Audio effect and saves progress to localStorage, unlocking the next lesson.",
            "Wrong answers are highlighted with an explanation; the learner can reopen the explainer, review the material and retry the lesson until it is complete."
          ],
          id: [
            "Pelajar membuka kodequest.github.io lalu memilih satu dari sembilan jalur bahasa — HTML, CSS, JavaScript, React, PHP, MySQL, Python, Java, atau C++.",
            "Setiap pelajaran dibuka dengan materi atau kartu penjelasan; tab sandbox hanya berjarak satu klik untuk mencoba HTML/CSS/JS, Python, C++, atau MySQL langsung di browser.",
            "Soal diambil dari bank JSON bahasa dalam empat format: pilihan ganda, urutan kode, isi rumpang, dan jawaban ketik yang dicek terhadap variasi yang diterima.",
            "Pelajaran yang semua jawabannya benar memberi XP, menambah streak harian, memainkan efek Web Audio, dan menyimpan progres ke localStorage lalu membuka pelajaran berikutnya.",
            "Jawaban salah ditandai beserta penjelasannya; pelajar bisa membuka lagi penjelasan, mempelajari ulang materi, dan mencoba pelajaran lagi sampai selesai."
          ]
        }
      },
      tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS 4", "Pyodide", "JSCPP", "sql.js", "Web Audio API", "GitHub Pages"],
      links: [
        { label: { en: "Open KodeQuest", id: "Buka KodeQuest" }, url: "https://kodequest.github.io", primary: true },
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/KodeQuest/KodeQuest.github.io", primary: false }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 3 */
    {
      slug: "appimage-manager",
      name: "appimage-manager",
      repo: "appimage-manager",
      repoUrl: "https://github.com/naufalalamsyah453/appimage-manager",
      parent: null,
      parentUrl: null,
      liveUrl: null,
      language: "Shell",
      license: "MIT",
      pushed: "2026-11-30",
      badge: { en: "Original", id: "Original" },
      blurb: {
        en: "Simple Bash tools to install, update and uninstall AppImages on any Linux system — drag & drop, clean short names, auto StartupWMClass and icon extraction.",
        id: "Perangkat Bash sederhana untuk install, update, dan uninstall AppImage di Linux apa pun — drag & drop, nama pendek rapi, StartupWMClass otomatis, dan ekstraksi ikon."
      },
      tagline: {
        en: "Three standalone Bash tools that make AppImages behave like first-class desktop apps on any Linux distribution.",
        id: "Tiga tool Bash mandiri yang membuat AppImage berperilaku seperti aplikasi desktop kelas satu di distro Linux apa pun."
      },
      facts: [
        { value: "3", label: { en: "CLI tools", id: "tool CLI" } },
        { value: "~60 KB", label: { en: "pure Bash", id: "Bash murni" } },
        { value: "0", label: { en: "runtime deps", id: "dependensi runtime" } },
        { value: "MIT", label: { en: "license", id: "lisensi" } }
      ],
      about: {
        en: [
          "appimage-manager is a zero-dependency Bash toolkit made of three commands — install-appimage, update-appimage and uninstall-appimage — installed to ~/.local/bin by a single curl | bash installer. It treats AppImages like a package manager would: a clean short name, a binary symlink on PATH, a .desktop entry with the right StartupWMClass and an extracted icon that desktop themes can pick up.",
          "Everything lives in XDG-friendly user directories and every path can be overridden with APPIMAGE_* environment variables, so the tools work on any distribution without root."
        ],
        id: [
          "appimage-manager adalah toolkit Bash tanpa dependensi yang terdiri dari tiga perintah — install-appimage, update-appimage, dan uninstall-appimage — yang dipasang ke ~/.local/bin lewat installer curl | bash. Alat ini memperlakukan AppImage seperti package manager: nama pendek yang rapi, symlink binary di PATH, entri .desktop dengan StartupWMClass yang tepat, dan ikon hasil ekstraksi yang dikenali tema desktop.",
          "Semuanya disimpan di direktori pengguna yang ramah XDG dan setiap path bisa ditimpa lewat variabel environment APPIMAGE_*, sehingga tools bekerja di distro apa pun tanpa root."
        ]
      },
      analysis: {
        en: [
          {
            title: "Three self-contained scripts",
            text: "bin/install-appimage, bin/update-appimage and bin/uninstall-appimage are independent executables with no shared library. installer.sh downloads them into ~/.local/bin and runs chmod +x; it is idempotent and accepts install-path options."
          },
          {
            title: "XDG layout, overridable",
            text: "Installed AppImages go to ~/.local/share/appimages/<name>.AppImage, the command symlink to ~/.local/bin/<name>, the launcher to ~/.local/share/applications/<name>.desktop and icons to ~/.local/share/icons/hicolor. Each location has an APPIMAGE_* environment override."
          },
          {
            title: "Metadata-driven integration",
            text: "install-appimage reads the AppImage's embedded metadata to derive a clean short name, auto-detects StartupWMClass and extracts the icon (.png, .svg or .DirIcon) so docks and launchers match the running window correctly."
          },
          {
            title: "Updates that migrate cleanly",
            text: "update-appimage matches an installed app from a dropped file, embedded appimageupdatetool info or a direct URL. It can keep a .bak copy, refreshes the icon and .desktop entry, migrates old long-named installs, and supports --all and --backup."
          },
          {
            title: "Thorough uninstall",
            text: "uninstall-appimage offers an interactive menu or name/prefix matching, lists installed apps with --list, and removes the AppImage together with its symlink, desktop file, icons and .bak files. Recent commits also refresh the KDE kbuildsycoca cache."
          }
        ],
        id: [
          {
            title: "Tiga skrip mandiri",
            text: "bin/install-appimage, bin/update-appimage, dan bin/uninstall-appimage adalah executable independen tanpa pustaka bersama. installer.sh mengunduhnya ke ~/.local/bin lalu menjalankan chmod +x; installer bersifat idempoten dan menerima opsi lokasi instalasi."
          },
          {
            title: "Tata letak XDG yang bisa ditimpa",
            text: "AppImage terpasang masuk ke ~/.local/share/appimages/<name>.AppImage, symlink perintah ke ~/.local/bin/<name>, launcher ke ~/.local/share/applications/<name>.desktop, dan ikon ke ~/.local/share/icons/hicolor. Semua lokasi punya override environment APPIMAGE_*."
          },
          {
            title: "Integrasi berbasis metadata",
            text: "install-appimage membaca metadata tertanam di AppImage untuk mendapatkan nama pendek yang rapi, mendeteksi StartupWMClass otomatis, dan mengekstrak ikon (.png, .svg, atau .DirIcon) agar dock dan launcher mencocokkan jendela yang berjalan."
          },
          {
            title: "Update yang bermigrasi rapi",
            text: "update-appimage mencocokkan aplikasi terpasang dari file yang di-drop, info appimageupdatetool tertanam, atau URL langsung. Ia bisa menyimpan salinan .bak, menyegarkan ikon dan entri .desktop, memigrasikan instalasi lama bernama panjang, serta mendukung --all dan --backup."
          },
          {
            title: "Uninstall menyeluruh",
            text: "uninstall-appimage menyediakan menu interaktif atau pencocokan nama/prefix, menampilkan daftar aplikasi dengan --list, lalu menghapus AppImage beserta symlink, file desktop, ikon, dan file .bak. Commit terbaru juga menyegarkan cache kbuildsycoca KDE."
          }
        ]
      },
      workflow: {
        title: { en: "One lifecycle, three commands", id: "Satu siklus hidup, tiga perintah" },
        intro: {
          en: "The same universal install → update → remove lifecycle, one column per command, each following the same XDG layout.",
          id: "Siklus hidup universal yang sama — pasang → update → hapus — satu kolom per perintah, semuanya mengikuti tata letak XDG yang sama."
        },
        nodes: [
          { id: "i1", type: "start", col: 0, row: 0, label: { en: "Run install-appimage", id: "Jalankan install-appimage" } },
          { id: "i2", type: "input", col: 0, row: 1, label: { en: "Drop or pass an .AppImage file", id: "Letakkan atau beri file .AppImage" } },
          { id: "i3", type: "process", col: 0, row: 2, label: { en: "Read name, icon & metadata", id: "Baca nama, ikon & metadata" } },
          { id: "i4", type: "process", col: 0, row: 3, label: { en: "Copy file, link command, write launcher", id: "Salin file, link perintah, tulis launcher" } },
          { id: "i5", type: "output", col: 0, row: 4, label: { en: "App appears in menu & dock", id: "App muncul di menu & dock" } },
          { id: "i6", type: "end", col: 0, row: 5, label: { en: "Open it like any other app", id: "Buka seperti aplikasi biasa" } },
          { id: "u1", type: "start", col: 1, row: 0, label: { en: "Run update-appimage", id: "Jalankan update-appimage" } },
          { id: "u2", type: "input", col: 1, row: 1, label: { en: "Choose installed app & update source", id: "Pilih app terpasang & sumber update" } },
          { id: "u3", type: "decision", col: 1, row: 2, label: { en: "Update source valid?", id: "Sumber update valid?" } },
          { id: "u4", type: "process", col: 1, row: 3, label: { en: "Replace binary, keep optional backup", id: "Ganti binary, simpan backup opsional" } },
          { id: "u5", type: "output", col: 1, row: 4, label: { en: "New version registered", id: "Versi baru terdaftar" } },
          { id: "u6", type: "end", col: 1, row: 5, label: { en: "Launch the updated app", id: "Jalankan app versi baru" } },
          { id: "x1", type: "start", col: 2, row: 0, label: { en: "Run uninstall-appimage", id: "Jalankan uninstall-appimage" } },
          { id: "x2", type: "input", col: 2, row: 1, label: { en: "Pick app from list or match name", id: "Pilih app dari daftar atau cocokkan nama" } },
          { id: "x3", type: "process", col: 2, row: 2, label: { en: "Remove binary, link, icon & launcher", id: "Hapus binary, link, ikon & launcher" } },
          { id: "x4", type: "process", col: 2, row: 3, label: { en: "Refresh desktop menu cache", id: "Segarkan cache menu desktop" } },
          { id: "x5", type: "output", col: 2, row: 4, label: { en: "App is fully removed", id: "App terhapus sepenuhnya" } },
          { id: "x6", type: "end", col: 2, row: 5, label: { en: "No leftover files", id: "Tidak ada file tersisa" } }
        ],
        edges: [
          { from: "i1", to: "i2" },
          { from: "i2", to: "i3" },
          { from: "i3", to: "i4" },
          { from: "i4", to: "i5" },
          { from: "i5", to: "i6" },
          { from: "u1", to: "u2" },
          { from: "u2", to: "u3" },
          { from: "u3", to: "u4", label: { en: "yes", id: "ya" } },
          { from: "u3", to: "u2", fromPort: "right", toPort: "right", via: "outerRight", label: { en: "no", id: "tidak" } },
          { from: "u4", to: "u5" },
          { from: "u5", to: "u6" },
          { from: "x1", to: "x2" },
          { from: "x2", to: "x3" },
          { from: "x3", to: "x4" },
          { from: "x4", to: "x5" },
          { from: "x5", to: "x6" }
        ],
        usecases: {
          en: [
            "Turn a downloaded AppImage into a normal menu entry on any distro.",
            "Update an AppImage without hunting for its original download folder.",
            "Keep app names, icons and dock matching clean across desktop environments.",
            "Remove an AppImage cleanly, including launchers and leftover backups."
          ],
          id: [
            "Mengubah AppImage yang diunduh menjadi entri menu biasa di distro apa pun.",
            "Memperbarui AppImage tanpa mencari ulang folder unduhan aslinya.",
            "Menjaga nama aplikasi, ikon, dan kecocokan dock tetap rapi di berbagai desktop.",
            "Menghapus AppImage bersih total, termasuk launcher dan sisa backup."
          ]
        },
        steps: {
          en: [
            "install-appimage takes a local .AppImage (argument or drag & drop), reads its embedded metadata and derives a clean short name, StartupWMClass and icon.",
            "It copies the binary into the AppImage store, links the command into ~/.local/bin, writes a .desktop entry and refreshes desktop/icon caches.",
            "update-appimage matches the installed app and validates the update source (dropped file, embedded update info or URL); an invalid source loops back to matching.",
            "A valid source replaces the binary with an optional .bak, then refreshes the icon, WMClass and .desktop entry, migrating legacy long-named installs.",
            "uninstall-appimage lets the user pick an app by list or prefix, removes the binary, symlink, icons, desktop file and .bak copies, then refreshes the cache."
          ],
          id: [
            "install-appimage menerima .AppImage lokal (argumen atau drag & drop), membaca metadata tertanamnya, lalu menentukan nama pendek, StartupWMClass, dan ikon.",
            "Binary disalin ke penyimpanan AppImage, perintah di-symlink ke ~/.local/bin, entri .desktop ditulis, dan cache desktop/ikon disegarkan.",
            "update-appimage mencocokkan aplikasi terpasang dan memvalidasi sumber update (file yang di-drop, info update tertanam, atau URL); sumber tidak valid kembali ke langkah pencocokan.",
            "Sumber yang valid mengganti binary dengan opsi .bak, lalu menyegarkan ikon, WMClass, dan entri .desktop sekaligus memigrasikan instalasi lama bernama panjang.",
            "uninstall-appimage meminta pengguna memilih aplikasi lewat daftar atau prefix, menghapus binary, symlink, ikon, file desktop, dan .bak, lalu menyegarkan cache."
          ]
        }
      },
      tech: ["Bash", "Linux", "AppImage", "XDG Desktop Entry", "hicolor icons", "curl"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/appimage-manager", primary: true }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 4 */
    {
      slug: "material3",
      name: "Material 3 for GNOME",
      repo: "material3",
      repoUrl: "https://github.com/naufalalamsyah453/material3",
      parent: null,
      parentUrl: null,
      liveUrl: null,
      language: "JavaScript",
      license: null,
      pushed: "2026-11-30",
      badge: { en: "Original", id: "Original" },
      blurb: {
        en: "Material 3 (Material You) component suite for GNOME Shell 51 — a 1:1 Quick Settings replica with live system backends, plus dock, app menu, OSD, date menu and a GTK 4 Settings replacement.",
        id: "Suite komponen Material 3 (Material You) untuk GNOME Shell 51 — replika Quick Settings 1:1 dengan backend sistem live, plus dock, app menu, OSD, date menu, dan pengganti Settings berbasis GTK 4."
      },
      tagline: {
        en: "Android 17's Material You design language, rebuilt as modular GNOME Shell components — Quick Settings first.",
        id: "Bahasa desain Material You Android 17, dibangun ulang sebagai komponen GNOME Shell modular — dimulai dari Quick Settings."
      },
      facts: [
        { value: "GNOME 51", label: { en: "target shell", id: "shell target" } },
        { value: "8", label: { en: "system backends", id: "backend sistem" } },
        { value: "360 px", label: { en: "Quick Settings panel", id: "panel Quick Settings" } },
        { value: "ID / EN", label: { en: "locales", id: "bahasa" } }
      ],
      about: {
        en: [
          "Material 3 for GNOME is a modular GNOME Shell 51 extension suite that ports Android 17 / Material You components to the Linux desktop. Quick Settings is the flagship feature: a 360 px lavender panel with a 32 px radius, grouped brightness/volume capsule sliders, 2x3 expressive toggles, a media card and a user header — wired to real system state rather than mocked.",
          "Around it the repository ships a floating dock with running indicators, an app menu, an OSD, a date menu, an application switcher and a GTK 4 Settings app with pages for display, sound, network, Bluetooth, power, appearance and more. Everything is translatable via Gettext and dark/light follows org.gnome.desktop.interface color-scheme live."
        ],
        id: [
          "Material 3 for GNOME adalah suite ekstensi GNOME Shell 51 modular yang memindahkan komponen Android 17 / Material You ke desktop Linux. Quick Settings adalah fitur utamanya: panel lavender 360 px dengan radius 32 px, slider kapsul brightness/volume berkelompok, toggle ekspresif 2x3, kartu media, dan header pengguna — terhubung ke state sistem sungguhan, bukan mock.",
          "Di sekitarnya tersedia dock mengambang dengan indikator aplikasi berjalan, app menu, OSD, date menu, application switcher, dan aplikasi Settings GTK 4 dengan halaman display, sound, network, Bluetooth, power, appearance, dan lainnya. Semuanya bisa diterjemahkan lewat Gettext dan mode gelap/terang mengikuti org.gnome.desktop.interface color-scheme secara live."
        ]
      },
      analysis: {
        en: [
          {
            title: "Feature modules",
            text: "extension.js enables self-contained features under features/: quickSettings (panel, slider, tiles, media, animation, ripple, themes, backends), dock (dock, appMenu, categories, contextMenu, preview), dateMenu, osd, switcher, displayConfirm and settings. Each feature can be toggled on its own."
          },
          {
            title: "Backends with inert fallback",
            text: "features/quickSettings/backends/ wraps real system APIs: brightness via Main.brightnessManager, volume via Gvc.MixerControl, Wi-Fi via NetworkManager, Bluetooth via GnomeBluetooth/rfkill, power profiles via UPower, media via MprisSource and toggles via GSettings. A backend that cannot start is replaced by an inert one and its tile is dimmed instead of breaking the panel."
          },
          {
            title: "Spring & bounce engine",
            text: "St cannot overshoot or interpolate corner radius, so features/quickSettings/animation.js evaluates cubic-bezier spring/bounce curves itself: slider radius 16 to 22, thumb bar 4x22 to 3x28, icon bounce, tile radius 28 to 18 and press scales 0.93 to 1.03 to 1."
          },
          {
            title: "Real-time state binding",
            text: "GSettings and D-Bus signals are connected on startup, so changes made elsewhere (brightness keys, media keys, another settings app) update the panel live. Color-scheme changes apply without restarting GNOME Shell."
          },
          {
            title: "Settings app and localization",
            text: "app/ implements a GTK 4 replacement for GNOME Settings with pages for display, network, bluetooth, power, appearance, sound, mouse, keyboard and more, backed by Gettext catalogs (po/, locale/id), a compiled GSettings schema in schemas/ and helper scripts in tools/ for running a nested shell."
          }
        ],
        id: [
          {
            title: "Modul fitur",
            text: "extension.js mengaktifkan fitur-fitur mandiri di bawah features/: quickSettings (panel, slider, tiles, media, animation, ripple, themes, backends), dock (dock, appMenu, categories, contextMenu, preview), dateMenu, osd, switcher, displayConfirm, dan settings. Tiap fitur bisa dinyalakan sendiri."
          },
          {
            title: "Backend dengan fallback inert",
            text: "features/quickSettings/backends/ membungkus API sistem nyata: brightness lewat Main.brightnessManager, volume lewat Gvc.MixerControl, Wi-Fi lewat NetworkManager, Bluetooth lewat GnomeBluetooth/rfkill, power profile lewat UPower, media lewat MprisSource, dan toggle lewat GSettings. Backend yang gagal mulai diganti versi inert dan tile-nya diredupkan alih-alih merusak panel."
          },
          {
            title: "Mesin spring & bounce",
            text: "St tidak bisa overshoot atau menginterpolasi radius sudut, jadi features/quickSettings/animation.js mengevaluasi kurva cubic-bezier spring/bounce sendiri: radius slider 16 ke 22, thumb bar 4x22 ke 3x28, pantulan ikon, radius tile 28 ke 18, dan skala tekan 0.93 ke 1.03 ke 1."
          },
          {
            title: "Binding state real-time",
            text: "Sinyal GSettings dan D-Bus dihubungkan saat startup, jadi perubahan dari tempat lain (tombol brightness, tombol media, aplikasi settings lain) langsung memperbarui panel. Perubahan color-scheme berlaku tanpa restart GNOME Shell."
          },
          {
            title: "Aplikasi Settings dan lokalisasi",
            text: "app/ mengimplementasikan pengganti GNOME Settings berbasis GTK 4 dengan halaman display, network, bluetooth, power, appearance, sound, mouse, keyboard, dan lainnya; didukung katalog Gettext (po/, locale/id), skema GSettings terkompilasi di schemas/, serta skrip pembantu di tools/ untuk menjalankan shell bersarang."
          }
        ]
      },
      workflow: {
        title: { en: "Everyday Quick Settings journey", id: "Alur pemakaian Quick Settings sehari-hari" },
        intro: {
          en: "The universal user flow: open the panel, change a control, let the system accept it, and see the tile update live — with a graceful fallback if a backend is unavailable.",
          id: "Alur pengguna universal: buka panel, ubah kontrol, biarkan sistem menerapkannya, dan lihat tile diperbarui live — dengan fallback yang aman bila backend tidak tersedia."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Enable the extension", id: "Aktifkan extension" } },
          { id: "n2", type: "input", col: 0, row: 1, label: { en: "Open Quick Settings from the top bar", id: "Buka Quick Settings dari top bar" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Load live system controls", id: "Muat kontrol sistem secara live" } },
          { id: "n4", type: "input", col: 0, row: 3, label: { en: "Tap a tile or drag a slider", id: "Ketuk tile atau geser slider" } },
          { id: "n5", type: "process", col: 0, row: 4, label: { en: "Apply change with smooth animation", id: "Terapkan perubahan dengan animasi halus" } },
          { id: "n6", type: "decision", col: 0, row: 5, label: { en: "Change accepted?", id: "Perubahan diterima?" } },
          { id: "n7", type: "end", col: 0, row: 6, label: { en: "Tile updates live, keep working", id: "Tile diperbarui live, lanjut bekerja" } },
          { id: "n8", type: "output", col: 1, row: 5, label: { en: "Dim tile & show fallback state", id: "Redupkan tile & tampilkan status fallback" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n5", to: "n6" },
          { from: "n6", to: "n7", label: { en: "yes", id: "ya" } },
          { from: "n6", to: "n8", label: { en: "no", id: "tidak" } },
          { from: "n8", to: "n4", fromPort: "right", toPort: "right", via: "outerRight", label: { en: "try again", id: "coba lagi" } }
        ],
        usecases: {
          en: [
            "Adjust Wi-Fi, Bluetooth, sound and brightness from one panel.",
            "Control media playback without opening a separate app.",
            "Switch system dark/light appearance instantly.",
            "Replace GNOME Settings pages with a consistent Material You look."
          ],
          id: [
            "Mengatur Wi-Fi, Bluetooth, suara, dan kecerahan dari satu panel.",
            "Mengontrol pemutaran media tanpa membuka aplikasi terpisah.",
            "Mengganti mode terang/gelap sistem secara instan.",
            "Mengganti halaman Settings GNOME dengan tampilan Material You yang konsisten."
          ]
        },
        steps: {
          en: [
            "GNOME Shell enables the extension and loads the enabled feature modules such as quickSettings, dock, OSD, date menu and settings.",
            "The user opens Quick Settings; each control connects to its system backend, and any backend that fails becomes inert while its tile is dimmed.",
            "The panel renders capsule sliders, expressive tiles and the media card using live GSettings, UPower, NetworkManager, Bluetooth and MPRIS state.",
            "When the user taps a tile or drags a slider, spring/bounce curves animate the change as the backend applies it.",
            "A GObject/D-Bus signal confirms the new state so the tile updates live; if the change is rejected the tile stays dimmed and the user can try another control."
          ],
          id: [
            "GNOME Shell mengaktifkan extension dan memuat modul fitur yang aktif seperti quickSettings, dock, OSD, date menu, dan settings.",
            "Pengguna membuka Quick Settings; setiap kontrol terhubung ke backend sistemnya, dan backend yang gagal menjadi inert sementara tile-nya diredupkan.",
            "Panel merender slider kapsul, tile ekspresif, dan kartu media memakai state live dari GSettings, UPower, NetworkManager, Bluetooth, dan MPRIS.",
            "Saat pengguna mengetuk tile atau menggeser slider, kurva spring/bounce menganimasikan perubahan sembari backend menerapkannya.",
            "Sinyal GObject/D-Bus mengonfirmasi state baru sehingga tile diperbarui live; bila perubahan ditolak, tile tetap redup dan pengguna bisa mencoba kontrol lain."
          ]
        }
      },
      tech: ["GJS / JavaScript", "GNOME Shell 51", "St / Clutter", "GSettings", "D-Bus", "GTK 4", "Gettext"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/material3", primary: true }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 5 */
    {
      slug: "dokulens",
      name: "DokuLens",
      repo: "dokulens",
      repoUrl: "https://github.com/naufalalamsyah453/dokulens",
      parent: "Dokulens/dokulens.github.io",
      parentUrl: "https://github.com/Dokulens/dokulens.github.io",
      liveUrl: "https://naufalalamsyah453.github.io/dokulens/",
      language: "JavaScript",
      license: null,
      pushed: "2026-11-16",
      badge: { en: "Fork preview · PWA", id: "Fork preview · PWA" },
      blurb: {
        en: "Client-side document & image studio with 21 tools — PDF, Word, spreadsheet and image pipelines that run fully in the browser: no uploads, no accounts, offline-ready PWA.",
        id: "Studio dokumen & gambar client-side dengan 21 alat — pipeline PDF, Word, spreadsheet, dan gambar yang berjalan penuh di browser: tanpa unggah, tanpa akun, PWA siap offline."
      },
      tagline: {
        en: "A browser-first studio for PDFs, Word files and images — 21 tools, zero uploads.",
        id: "Studio browser-first untuk PDF, file Word, dan gambar — 21 alat, tanpa unggah sama sekali."
      },
      facts: [
        { value: "21", label: { en: "registered tools", id: "alat terdaftar" } },
        { value: "0", label: { en: "files uploaded", id: "file diunggah" } },
        { value: "40 MB", label: { en: "PWA precache budget", id: "anggaran precache PWA" } },
        { value: "React 19", label: { en: "UI runtime", id: "runtime UI" } }
      ],
      about: {
        en: [
          "DokuLens is a client-side document and image studio built with React 19, Vite 8, Tailwind CSS 4 and vite-plugin-pwa. Its 21 registered tools cover PDF editing, merging, splitting, compressing, watermarking and password protection; Word to Markdown, page numbers and CSV to XLSX; plus image conversion, cropping, collage, watermarks (add and remove), background/object removal, upscaling and signatures.",
          "Every pipeline runs inside the browser tab. Files never leave the device: heavy engines are split into lazy chunks and cached by a service worker, and the build prerenders one static route per tool for SEO. This repository is a fork preview of Dokulens/dokulens.github.io."
        ],
        id: [
          "DokuLens adalah studio dokumen dan gambar client-side yang dibangun dengan React 19, Vite 8, Tailwind CSS 4, dan vite-plugin-pwa. Ke-21 alat terdaftarnya mencakup edit, merge, split, compress, watermark, dan proteksi password PDF; Word ke Markdown, nomor halaman, dan CSV ke XLSX; serta konversi gambar, crop, kolase, watermark (tambah dan hapus), hapus background/objek, upscale, dan tanda tangan.",
          "Semua pipeline berjalan di dalam tab browser. File tidak pernah meninggalkan perangkat: engine berat dipecah ke chunk lazy dan di-cache service worker, sementara build melakukan prerender satu rute statis per alat untuk SEO. Repositori ini adalah fork preview dari Dokulens/dokulens.github.io."
        ]
      },
      analysis: {
        en: [
          {
            title: "Registry-driven tools",
            text: "utils/toolRegistry.js declares every tool with id, route, label, icon and accepted MIME types; navConfig.js groups them into PDF Tools, Word & Dokumen and Gambar & Media, and App.jsx derives routes from the registry. Adding a tool is mostly data plus one page component."
          },
          {
            title: "Shared upload, process, result shell",
            text: "components/ provides the common flow — DropZone (with dnd-kit sorting), FilePreview, ResultCard, SendToDropdown, DownloadButton, ProgressBar, Sidebar and TopBar — while pages/tools/* holds dedicated pages such as MergePDF (71 KB), AddPageNumber (68 KB), DocxToPDF (54 KB), WatermarkRemover and Signature."
          },
          {
            title: "Local engines, lazily split",
            text: "pdf-lib/@cantoo/pdf-lib + fontkit handle PDF writing and pdfjs-dist renders pages; mammoth parses DOCX; Tesseract.js runs OCR; read-excel-file/write-excel-file handle spreadsheets; @imgly/background-removal runs ONNX models in WASM. vite.config.js puts pdf-lib, pdfjs, jszip, docx, mammoth and xlsx into separate manual chunks."
          },
          {
            title: "Offline PWA",
            text: "VitePWA with autoUpdate precaches js, mjs, css, html, ico, png, svg, woff2 and wasm up to 40 MB per file to cover the ONNX/WASM engines, and adds a 30-day CacheFirst runtime cache for staticimgly.com model files. The manifest makes the app installable as a standalone window."
          },
          {
            title: "Prerendered for SEO",
            text: "npm run build runs vite build followed by scripts/prerender.mjs, which emits static HTML for each tool route. utils/seoConfig.js and utils/seo.js drive per-tool metadata, and useUnloadGuard warns before losing unsaved work."
          }
        ],
        id: [
          {
            title: "Tool digerakkan registry",
            text: "utils/toolRegistry.js mendeklarasikan setiap alat dengan id, route, label, ikon, dan tipe MIME yang diterima; navConfig.js mengelompokkannya menjadi PDF Tools, Word & Dokumen, dan Gambar & Media, lalu App.jsx menurunkan rute dari registry. Menambah alat biasanya cukup data plus satu komponen halaman."
          },
          {
            title: "Shell upload, proses, hasil yang sama",
            text: "components/ menyediakan alur bersama — DropZone (dengan pengurutan dnd-kit), FilePreview, ResultCard, SendToDropdown, DownloadButton, ProgressBar, Sidebar, dan TopBar — sedangkan pages/tools/* berisi halaman khusus seperti MergePDF (71 KB), AddPageNumber (68 KB), DocxToPDF (54 KB), WatermarkRemover, dan Signature."
          },
          {
            title: "Engine lokal, dipecah lazy",
            text: "pdf-lib/@cantoo/pdf-lib + fontkit menangani penulisan PDF dan pdfjs-dist merender halaman; mammoth mem-parse DOCX; Tesseract.js menjalankan OCR; read-excel-file/write-excel-file menangani spreadsheet; @imgly/background-removal menjalankan model ONNX dalam WASM. vite.config.js memisahkan pdf-lib, pdfjs, jszip, docx, mammoth, dan xlsx ke manual chunk terpisah."
          },
          {
            title: "PWA offline",
            text: "VitePWA dengan autoUpdate mem-precache js, mjs, css, html, ico, png, svg, woff2, dan wasm hingga 40 MB per file untuk mencakup engine ONNX/WASM, serta menambah runtime cache CacheFirst 30 hari untuk file model staticimgly.com. Manifest-nya membuat aplikasi bisa dipasang sebagai jendela standalone."
          },
          {
            title: "Prerender untuk SEO",
            text: "npm run build menjalankan vite build lalu scripts/prerender.mjs yang menghasilkan HTML statis untuk tiap rute alat. utils/seoConfig.js dan utils/seo.js mengatur metadata per alat, dan useUnloadGuard memperingatkan sebelum pekerjaan yang belum disimpan hilang."
          }
        ]
      },
      workflow: {
        title: { en: "Client-side processing flow", id: "Alur pemrosesan client-side" },
        intro: {
          en: "A file goes from tool picker to download without ever leaving the browser: choose a tool, add files, process locally, check the result and save it — while the service worker keeps engines available offline.",
          id: "File berjalan dari pemilih alat sampai unduhan tanpa pernah meninggalkan browser: pilih alat, tambahkan file, proses secara lokal, cek hasilnya, lalu simpan — sementara service worker menjaga engine tetap tersedia offline."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Open DokuLens (PWA)", id: "Buka DokuLens (PWA)" } },
          { id: "n2", type: "input", col: 0, row: 1, label: { en: "Pick a tool & add files", id: "Pilih alat & tambahkan file" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Load only the engine the tool needs", id: "Muat hanya engine yang dibutuhkan alat" } },
          { id: "n4", type: "process", col: 0, row: 3, label: { en: "Process the file inside the browser", id: "Proses file di dalam browser" } },
          { id: "n5", type: "decision", col: 0, row: 4, label: { en: "Output looks right?", id: "Hasilnya sudah sesuai?" } },
          { id: "n6", type: "output", col: 0, row: 5, label: { en: "Preview & download the result", id: "Pratinjau & unduh hasilnya" } },
          { id: "n7", type: "end", col: 0, row: 6, label: { en: "Done — file never left the device", id: "Selesai — file tidak pernah keluar dari perangkat" } },
          { id: "n8", type: "process", col: 1, row: 4, label: { en: "Adjust options & process again", id: "Ubah opsi & proses lagi" } },
          { id: "n9", type: "output", col: 1, row: 1, label: { en: "Service Worker caches app & engines", id: "Service Worker cache app & engine" } },
          { id: "n10", type: "process", col: 1, row: 2, label: { en: "Tools keep working offline", id: "Alat tetap berjalan offline" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n5", to: "n6", label: { en: "yes", id: "ya" } },
          { from: "n6", to: "n7" },
          { from: "n5", to: "n8", label: { en: "no", id: "tidak" } },
          { from: "n8", to: "n4", fromPort: "right", toPort: "right", via: "outerRight", label: { en: "reprocess", id: "proses ulang" } },
          { from: "n1", to: "n9", fromPort: "right", toPort: "left" },
          { from: "n9", to: "n10" }
        ],
        usecases: {
          en: [
            "Merge, split, compress or password-protect a PDF without uploading it anywhere.",
            "Convert Word documents to PDF or Markdown and add page numbers to a PDF.",
            "Remove image backgrounds, upscale photos or build a collage straight from the browser.",
            "Sign and prepare sensitive documents on a shared or offline device where files must stay local."
          ],
          id: [
            "Gabung, pisah, kompres, atau beri password PDF tanpa mengunggahnya ke mana pun.",
            "Konversi dokumen Word ke PDF atau Markdown dan tambahkan nomor halaman ke PDF.",
            "Hapus background gambar, upscale foto, atau buat kolase langsung dari browser.",
            "Tanda tangani dan siapkan dokumen sensitif di perangkat bersama atau offline yang filenya wajib tetap lokal."
          ]
        },
        steps: {
          en: [
            "The user opens the installable PWA; the service worker precaches the app shell, WASM engines and model files so tools keep working offline.",
            "A tool is chosen from the registry and files are added to DropZone; files are read with the browser File API and stay on the device — nothing is uploaded.",
            "The tool page loads lazily along with only the engines it needs: pdf-lib/pdf.js, mammoth, Tesseract.js, spreadsheet helpers or ONNX/WASM models.",
            "The file is processed locally in the tab; ResultCard previews the output and the user either downloads it via Blob URL or adjusts options and reprocesses.",
            "The download finishes with the file still on the device, and cached engines keep offline tools working on later visits."
          ],
          id: [
            "Pengguna membuka PWA yang bisa dipasang; service worker mem-precache app shell, engine WASM, dan file model agar alat tetap berjalan offline.",
            "Alat dipilih dari registry dan file ditambahkan ke DropZone; file dibaca dengan File API browser dan tetap di perangkat — tidak ada yang diunggah.",
            "Halaman alat dimuat lazy bersama hanya engine yang dibutuhkannya: pdf-lib/pdf.js, mammoth, Tesseract.js, pembantu spreadsheet, atau model ONNX/WASM.",
            "File diproses lokal di tab; ResultCard menampilkan pratinjau hasil dan pengguna bisa mengunduhnya via Blob URL atau mengubah opsi lalu memproses ulang.",
            "Unduhan selesai dengan file tetap di perangkat, dan engine yang ter-cache membuat alat offline tetap berjalan pada kunjungan berikutnya."
          ]
        }
      },
      tech: ["React 19", "Vite 8", "Tailwind CSS 4", "pdf-lib", "pdf.js", "Tesseract.js", "mammoth", "@imgly/background-removal", "vite-plugin-pwa", "Workbox"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/dokulens", primary: true },
        { label: { en: "Live preview", id: "Pratinjau live" }, url: "https://naufalalamsyah453.github.io/dokulens/", primary: false },
        { label: { en: "Upstream: dokulens.github.io", id: "Upstream: dokulens.github.io" }, url: "https://github.com/Dokulens/dokulens.github.io" }
      ]
    }
  ];
})();
