/* Portfolio project data — 6 latest public repositories (Totk recomp excluded).
   Every entry carries bilingual copy (en / id) and a workflow definition that
   project.js renders as an SVG flowchart. */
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
      accent: "#f59e0b",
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
        title: { en: "Install & update lifecycle", id: "Siklus install & update" },
        intro: {
          en: "How a single installer exe sets up the selected plugins and how the signed updater keeps them current.",
          id: "Bagaimana satu installer exe memasang plugin terpilih dan bagaimana updater bertanda tangan menjaganya tetap terbaru."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Installer launched", id: "Installer dijalankan" } },
          { id: "n2", type: "process", col: 0, row: 1, label: { en: "Choose shell components & install path", id: "Pilih komponen shell & lokasi install" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Create restore point, deploy payload", id: "Buat restore point, deploy payload" } },
          { id: "n4", type: "process", col: 0, row: 3, label: { en: "plugin-launcher loads selected plugins", id: "plugin-launcher memuat plugin terpilih" } },
          { id: "n5", type: "end", col: 0, row: 4, label: { en: "Custom shell is active", id: "Shell kustom aktif" } },
          { id: "n6", type: "process", col: 1, row: 1, label: { en: "Check update manifest (Ed25519)", id: "Cek manifest update (Ed25519)" } },
          { id: "n7", type: "decision", col: 1, row: 2, label: { en: "Signature & hash valid?", id: "Tanda tangan & hash valid?" } },
          { id: "n8", type: "process", col: 1, row: 3, label: { en: "Swap binaries, then restart", id: "Swap binary, lalu restart" } },
          { id: "n9", type: "process", col: 1, row: 4, label: { en: "Stay on current version", id: "Tetap di versi sekarang" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n4", to: "n6", fromPort: "right", toPort: "left" },
          { from: "n6", to: "n7" },
          { from: "n7", to: "n8", label: { en: "yes", id: "ya" } },
          { from: "n7", to: "n9", fromPort: "right", toPort: "right", via: "outerRight", label: { en: "no", id: "tidak" } },
          { from: "n8", to: "n4", fromPort: "left", toPort: "right", label: { en: "restart", id: "restart" } }
        ],
        steps: {
          en: [
            "The installer starts and asks which shell components (topbar, Start, Explorer, search, ...) to replace and where to install them.",
            "It creates a restore point when System Protection is available, then deploys the payload and registers the selected plugins.",
            "plugin-launcher starts the chosen plugins; the custom shell takes over while Windows recovery paths stay available.",
            "On an update check, the updater reads a manifest signed with Ed25519 and verifies the payload with SHA-256.",
            "Only when both checks pass does it swap the binaries and restart; otherwise the current version keeps running."
          ],
          id: [
            "Installer dijalankan dan menanyakan komponen shell mana (topbar, Start, Explorer, search, ...) yang akan diganti serta lokasi instalasinya.",
            "Installer membuat restore point bila System Protection aktif, lalu men-deploy payload dan mendaftarkan plugin yang dipilih.",
            "plugin-launcher menjalankan plugin terpilih; shell kustom mengambil alih sementara jalur pemulihan Windows tetap tersedia.",
            "Saat cek update, updater membaca manifest yang ditandatangani Ed25519 dan memverifikasi payload dengan SHA-256.",
            "Hanya jika kedua pemeriksaan lolos, binary ditukar dan di-restart; jika tidak, versi sekarang tetap berjalan."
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
      slug: "libretube-fork",
      name: "LibreTube (fork)",
      repo: "libretube-fork",
      repoUrl: "https://github.com/naufalalamsyah453/libretube-fork",
      parent: "libre-tube/LibreTube",
      parentUrl: "https://github.com/libre-tube/LibreTube",
      liveUrl: null,
      language: "Kotlin",
      license: "GPL-3.0",
      pushed: "2026-12-15",
      badge: { en: "Fork · Android", id: "Fork · Android" },
      accent: "#22c55e",
      blurb: {
        en: "Privacy-friendly YouTube frontend for Android in Kotlin — Piped API, local subscriptions and playlists, Room database and a Media3 player pipeline.",
        id: "Frontend YouTube ramah privasi untuk Android dengan Kotlin — API Piped, langganan dan playlist lokal, database Room, dan pipeline pemutar Media3."
      },
      tagline: {
        en: "A privacy-friendly YouTube frontend for Android, built in Kotlin — a personal fork of LibreTube tracking upstream v32.1.",
        id: "Frontend YouTube ramah privasi untuk Android, dibangun dengan Kotlin — fork pribadi LibreTube yang mengikuti upstream v32.1."
      },
      facts: [
        { value: "32.1", label: { en: "app version", id: "versi app" } },
        { value: "minSdk 26", label: { en: "Android range", id: "jangkauan Android" } },
        { value: "Java 17", label: { en: "toolchain", id: "toolchain" } },
        { value: "GPL-3.0", label: { en: "license", id: "lisensi" } }
      ],
      about: {
        en: [
          "This repository is a personal fork of LibreTube, an Android client that plays YouTube through Piped-style APIs without ads or tracking. It is a modern Kotlin application (version 32.1, versionCode 72, compileSdk 36, minSdk 26) with local subscriptions, user playlists, watch history and a customizable player.",
          "The fork stays close to upstream and currently carries a small UI fix for the Shorts layout — restoring the missing shape appearance style. The codebase itself is a solid picture of a production Android app: feature packages, Room persistence, WorkManager jobs, protobuf, Baseline Profiles and Fastlane release metadata."
        ],
        id: [
          "Repositori ini adalah fork pribadi LibreTube, klien Android yang memutar YouTube lewat API bergaya Piped tanpa iklan atau pelacakan. Aplikasinya ditulis dengan Kotlin modern (versi 32.1, versionCode 72, compileSdk 36, minSdk 26) dengan langganan lokal, playlist pengguna, riwayat tontonan, dan pemutar yang bisa disesuaikan.",
          "Fork ini menjaga jarak minimal dari upstream dan saat ini membawa perbaikan UI kecil untuk layout Shorts — mengembalikan style tampilan bentuk yang hilang. Kodenya sendiri adalah gambaran nyata aplikasi Android produksi: package per fitur, persistensi Room, job WorkManager, protobuf, Baseline Profile, dan metadata rilis Fastlane."
        ]
      },
      analysis: {
        en: [
          {
            title: "Feature packages",
            text: "com.github.libretube is split into api (including ltsync and poToken), db (Room entities + DAOs), repo, player (manifest + parser), services, ui, workers, receivers and util. Navigation uses SafeArgs and views use ViewBinding."
          },
          {
            title: "Local-first persistence",
            text: "Room with KSP exports its schemas (app/schemas) and stores subscriptions, playlists, watch history and playback positions. Workers handle background sync and feed refresh, so the library stays useful even on a flaky connection."
          },
          {
            title: "Playback pipeline",
            text: "player/manifest and player/parser turn stream responses into playable media for Media3/ExoPlayer, while api/poToken helps authenticate playback and api/ltsync talks to LocalTube/Piped sync endpoints."
          },
          {
            title: "Build setup",
            text: "Gradle Kotlin DSL with a version catalog, KSP, protobuf plugin and a baselineprofile module for startup performance. The release build enables minify and resource shrinking; Paging 3, Coil 3 and Retrofit 3 round out the stack."
          },
          {
            title: "Fork delta",
            text: "The latest commit on this fork fixes the missing shape appearance styling in the Shorts layout, keeping the fork current with upstream v32.1 instead of drifting away from it."
          }
        ],
        id: [
          {
            title: "Package per fitur",
            text: "com.github.libretube dibagi menjadi api (termasuk ltsync dan poToken), db (entitas + DAO Room), repo, player (manifest + parser), services, ui, workers, receivers, dan util. Navigasi memakai SafeArgs dan view memakai ViewBinding."
          },
          {
            title: "Persistensi local-first",
            text: "Room dengan KSP mengekspor skemanya (app/schemas) dan menyimpan langganan, playlist, riwayat tontonan, serta posisi pemutaran. Worker menangani sinkronisasi latar dan refresh feed, jadi pustaka tetap berguna walau koneksi tidak stabil."
          },
          {
            title: "Pipeline pemutaran",
            text: "player/manifest dan player/parser mengubah respons stream menjadi media yang bisa diputar Media3/ExoPlayer, sementara api/poToken membantu autentikasi pemutaran dan api/ltsync terhubung ke endpoint sinkronisasi LocalTube/Piped."
          },
          {
            title: "Konfigurasi build",
            text: "Gradle Kotlin DSL dengan version catalog, KSP, plugin protobuf, dan modul baselineprofile untuk performa startup. Build rilis mengaktifkan minify dan resource shrinking; Paging 3, Coil 3, dan Retrofit 3 melengkapi stack."
          },
          {
            title: "Perubahan fork",
            text: "Commit terbaru di fork ini memperbaiki style tampilan bentuk yang hilang di layout Shorts, menjaga fork tetap mengikuti upstream v32.1 alih-alih menyimpang jauh."
          }
        ]
      },
      workflow: {
        title: { en: "Playback flow", id: "Alur pemutaran" },
        intro: {
          en: "From opening the app to resuming a video — including the fallback path when a stream cannot be resolved.",
          id: "Dari membuka aplikasi sampai melanjutkan video — termasuk jalur cadangan saat stream tidak bisa diselesaikan."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Open LibreTube", id: "Buka LibreTube" } },
          { id: "n2", type: "process", col: 0, row: 1, label: { en: "Pick Piped instance / account", id: "Pilih instance Piped / akun" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "API request: feed, video, comments", id: "Request API: feed, video, komentar" } },
          { id: "n4", type: "decision", col: 0, row: 3, label: { en: "Stream found?", id: "Stream ditemukan?" } },
          { id: "n5", type: "process", col: 0, row: 4, label: { en: "Parse manifest + poToken", id: "Parser manifest + poToken" } },
          { id: "n6", type: "process", col: 0, row: 5, label: { en: "Media3/ExoPlayer plays the video", id: "Media3/ExoPlayer memutar video" } },
          { id: "n7", type: "process", col: 0, row: 6, label: { en: "Save history & position to Room", id: "Simpan riwayat & posisi ke Room" } },
          { id: "n8", type: "end", col: 0, row: 7, label: { en: "Resume watching anytime", id: "Lanjut menonton kapan saja" } },
          { id: "n9", type: "process", col: 1, row: 3, label: { en: "Show error, switch instance", id: "Tampilkan error, ganti instance" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5", label: { en: "yes", id: "ya" } },
          { from: "n5", to: "n6" },
          { from: "n6", to: "n7" },
          { from: "n7", to: "n8" },
          { from: "n4", to: "n9", fromPort: "right", toPort: "left", label: { en: "no", id: "tidak" } },
          { from: "n9", to: "n2", fromPort: "right", toPort: "right", via: "outerRight", label: { en: "retry", id: "coba lagi" } }
        ],
        steps: {
          en: [
            "The user opens LibreTube; the app loads local subscriptions, playlists and history from Room.",
            "Requests go to the selected Piped instance (or the LocalTube sync account) for feed, video details and comments.",
            "If a playable stream is found, the parser builds the manifest and attaches a poToken; Media3/ExoPlayer starts playback.",
            "Watch history and the playback position are written back to Room, so watching can resume later.",
            "When no stream is resolved, the app surfaces the error and lets the user switch instance and retry."
          ],
          id: [
            "Pengguna membuka LibreTube; aplikasi memuat langganan, playlist, dan riwayat lokal dari Room.",
            "Request dikirim ke instance Piped yang dipilih (atau akun sinkronisasi LocalTube) untuk feed, detail video, dan komentar.",
            "Jika stream yang bisa diputar ditemukan, parser menyusun manifest dan melampirkan poToken; Media3/ExoPlayer mulai memutar.",
            "Riwayat tontonan dan posisi pemutaran ditulis kembali ke Room, sehingga bisa dilanjutkan nanti.",
            "Jika stream tidak ditemukan, aplikasi menampilkan error dan pengguna bisa mengganti instance lalu mencoba lagi."
          ]
        }
      },
      tech: ["Kotlin", "Android", "Media3 / ExoPlayer", "Room", "Retrofit 3", "Paging 3", "Coil 3", "KSP", "Baseline Profiles"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/libretube-fork", primary: true },
        { label: { en: "Upstream: LibreTube", id: "Upstream: LibreTube" }, url: "https://github.com/libre-tube/LibreTube" }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 3 */
    {
      slug: "zapfast",
      name: "ZapFast",
      repo: "zapfast",
      repoUrl: "https://github.com/naufalalamsyah453/zapfast",
      parent: "crmne/zapfast",
      parentUrl: "https://github.com/crmne/zapfast",
      liveUrl: null,
      language: "Rust",
      license: "MIT",
      pushed: "2026-12-14",
      badge: { en: "Fork · Desktop", id: "Fork · Desktop" },
      accent: "#34d399",
      blurb: {
        en: "Native WhatsApp desktop client in Rust + egui + fastframe — companion-device linking via whatsapp-rust, no browser engine, encrypted local archive and multi-account support.",
        id: "Klien WhatsApp desktop native dengan Rust + egui + fastframe — tertaut sebagai perangkat pendamping lewat whatsapp-rust, tanpa browser engine, arsip lokal terenkripsi, dan multi-akun."
      },
      tagline: {
        en: "WhatsApp, native and fast — a Rust desktop client with no browser engine, built on egui, fastframe and whatsapp-rust.",
        id: "WhatsApp, native dan cepat — klien desktop Rust tanpa browser engine, dibangun di atas egui, fastframe, dan whatsapp-rust."
      },
      facts: [
        { value: "< 1 s", label: { en: "open time", id: "waktu buka" } },
        { value: "~200 MB", label: { en: "idle RAM", id: "RAM idle" } },
        { value: "0", label: { en: "browser engines", id: "browser engine" } },
        { value: "MIT", label: { en: "license", id: "lisensi" } }
      ],
      about: {
        en: [
          "ZapFast is a lightweight native WhatsApp client for Linux, macOS and Windows written in Rust. It links to your phone as a companion device through whatsapp-rust, keeps chats in an encrypted archive on the computer, and reports a sub-second launch with roughly 200 MB idle RAM against 1.13 GB for WhatsApp Web. This repository is a personal fork of crmne/zapfast.",
          "The codebase is organised around a strict boundary between the egui interface and an async backend, with per-account storage isolation, native notifications, tray behaviour and themes for every platform."
        ],
        id: [
          "ZapFast adalah klien WhatsApp native yang ringan untuk Linux, macOS, dan Windows, ditulis dalam Rust. Aplikasi ini tertaut ke ponsel sebagai perangkat pendamping lewat whatsapp-rust, menyimpan chat di arsip terenkripsi di komputer, dan mengklaim buka dalam waktu di bawah satu detik dengan sekitar 200 MB RAM idle dibanding 1,13 GB untuk WhatsApp Web. Repositori ini adalah fork pribadi dari crmne/zapfast.",
          "Kodenya disusun dengan batas tegas antara antarmuka egui dan backend async, ditambah isolasi penyimpanan per akun, notifikasi native, perilaku tray, dan tema untuk setiap platform."
        ]
      },
      analysis: {
        en: [
          {
            title: "Views emit actions, app applies them",
            text: "Everything under src/ui/ only draws views and pushes model::Action values; src/app.rs applies those actions after the frame. Views never mutate application state beyond their own fields (composer text, search text, flags)."
          },
          {
            title: "Backend on its own thread",
            text: "src/backend.rs owns a tokio runtime on a dedicated thread. Each account gets a Backend/Worker that holds the whatsapp-rust Bot, archive, downloads and avatars; the two sides communicate only through Command and Event messages, and every event wakes the egui window through a Waker."
          },
          {
            title: "Per-account isolation",
            text: "Every linked number has its own state/accounts/<id>/ folder (session.db, archive.db, stickers) and cache/accounts/<id>/ (media, avatars). Notifications, tray clicks and search hits always carry an AccountId, so SQLCipher keys and files never mix."
          },
          {
            title: "Encrypted local archive",
            text: "Chat history is written to an encrypted archive and older messages are fetched from the phone as you scroll up. The archive can be exported locally as text or a ZIP with attachments; nothing is sent to a ZapFast-operated server."
          },
          {
            title: "Cross-platform shell",
            text: "One codebase ships on Linux, macOS and Windows: notifications, tray behaviour, window chrome and themes follow each platform's own mechanism with a sensible fallback. A demo mode (cargo run --features demo -- --demo) runs the UI without a WhatsApp account."
          }
        ],
        id: [
          {
            title: "View mengirim action, app yang menerapkan",
            text: "Semua isi src/ui/ hanya menggambar tampilan dan mengirim model::Action; src/app.rs menerapkan action tersebut setelah frame selesai. View tidak pernah mengubah state aplikasi di luar field miliknya sendiri (teks composer, teks pencarian, flag)."
          },
          {
            title: "Backend di thread tersendiri",
            text: "src/backend.rs memiliki runtime tokio di thread khusus. Tiap akun mendapat Backend/Worker yang memegang Bot whatsapp-rust, arsip, unduhan, dan avatar; kedua sisi hanya berkomunikasi lewat pesan Command dan Event, dan setiap event membangunkan jendela egui lewat Waker."
          },
          {
            title: "Isolasi per akun",
            text: "Setiap nomor yang tertaut punya folder state/accounts/<id>/ sendiri (session.db, archive.db, stiker) dan cache/accounts/<id>/ (media, avatar). Notifikasi, klik tray, dan hasil pencarian selalu membawa AccountId, jadi kunci SQLCipher dan file tidak pernah tercampur."
          },
          {
            title: "Arsip lokal terenkripsi",
            text: "Riwayat chat ditulis ke arsip terenkripsi dan pesan lama diambil dari ponsel saat pengguna menggulir ke atas. Arsip bisa diekspor lokal sebagai teks atau ZIP beserta lampiran; tidak ada data yang dikirim ke server milik ZapFast."
          },
          {
            title: "Shell lintas platform",
            text: "Satu basis kode yang sama berjalan di Linux, macOS, dan Windows: notifikasi, tray, window chrome, dan tema mengikuti mekanisme masing-masing platform dengan fallback yang wajar. Mode demo (cargo run --features demo -- --demo) menjalankan UI tanpa akun WhatsApp."
          }
        ]
      },
      workflow: {
        title: { en: "Startup and message flow", id: "Alur startup dan pengiriman pesan" },
        intro: {
          en: "The UI and the backend run on separate threads and only meet through Action, Command and Event messages.",
          id: "UI dan backend berjalan di thread terpisah dan hanya bertemu lewat pesan Action, Command, dan Event."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Open ZapFast", id: "Buka ZapFast" } },
          { id: "n2", type: "process", col: 0, row: 1, label: { en: "Load accounts & local state", id: "Muat akun & state lokal" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Pair via QR / 8-digit code", id: "Pairing QR / kode 8 digit" } },
          { id: "n4", type: "process", col: 0, row: 3, label: { en: "whatsapp-rust syncs history", id: "whatsapp-rust sinkron riwayat" } },
          { id: "n5", type: "process", col: 0, row: 4, label: { en: "Write archive.db (SQLCipher)", id: "Tulis archive.db (SQLCipher)" } },
          { id: "n6", type: "process", col: 0, row: 5, label: { en: "Chats rendered in egui UI", id: "Chat tampil di UI egui" } },
          { id: "n7", type: "process", col: 1, row: 5, label: { en: "User sends a message in a view", id: "User kirim pesan di view" } },
          { id: "n8", type: "process", col: 1, row: 4, label: { en: "View -> model::Action", id: "View -> model::Action" } },
          { id: "n9", type: "process", col: 1, row: 3, label: { en: "app.rs -> Command -> Backend", id: "app.rs -> Command -> Backend" } },
          { id: "n10", type: "process", col: 1, row: 2, label: { en: "Tokio worker -> whatsapp-rust", id: "Worker tokio -> whatsapp-rust" } },
          { id: "n11", type: "process", col: 1, row: 1, label: { en: "Event -> Waker -> UI repaint", id: "Event -> Waker -> UI repaint" } },
          { id: "n12", type: "end", col: 1, row: 0, label: { en: "Message sent, UI updated", id: "Pesan terkirim, UI diperbarui" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n5", to: "n6" },
          { from: "n6", to: "n7", fromPort: "right", toPort: "left" },
          { from: "n7", to: "n8", fromPort: "top", toPort: "bottom" },
          { from: "n8", to: "n9", fromPort: "top", toPort: "bottom" },
          { from: "n9", to: "n10", fromPort: "top", toPort: "bottom" },
          { from: "n10", to: "n11", fromPort: "top", toPort: "bottom" },
          { from: "n11", to: "n12", fromPort: "top", toPort: "bottom" }
        ],
        steps: {
          en: [
            "ZapFast starts, loads saved accounts from state/accounts/<id>/ and brings up the egui interface on the main thread.",
            "A new number is linked by scanning the QR code or entering the eight-character code; whatsapp-rust performs the companion-device handshake.",
            "Recent chats arrive from the phone, older messages are fetched on scroll, and everything is persisted to the encrypted archive.db per account.",
            "When the user sends a message, a view only emits a model::Action; app.rs turns it into a Command sent to the account's backend worker on the tokio thread.",
            "The worker calls whatsapp-rust, events come back as Event messages that wake the window through a Waker, and the UI repaints with the new message."
          ],
          id: [
            "ZapFast mulai, memuat akun tersimpan dari state/accounts/<id>/ dan menampilkan antarmuka egui di main thread.",
            "Nomor baru ditautkan dengan memindai QR atau memasukkan kode delapan karakter; whatsapp-rust melakukan handshake perangkat pendamping.",
            "Chat terbaru datang dari ponsel, pesan lama diambil saat menggulir, dan semuanya disimpan ke archive.db terenkripsi per akun.",
            "Saat pengguna mengirim pesan, view hanya mengirim model::Action; app.rs mengubahnya menjadi Command yang dikirim ke worker backend akun di thread tokio.",
            "Worker memanggil whatsapp-rust, event kembali sebagai pesan Event yang membangunkan jendela lewat Waker, lalu UI menggambar ulang dengan pesan baru."
          ]
        }
      },
      tech: ["Rust", "egui", "fastframe", "whatsapp-rust", "Tokio", "SQLCipher", "Waker / event loop"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/zapfast", primary: true },
        { label: { en: "Upstream: zapfast", id: "Upstream: zapfast" }, url: "https://github.com/crmne/zapfast" }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 4 */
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
      accent: "#38bdf8",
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
        title: { en: "Three tools, one lifecycle", id: "Tiga tool, satu siklus hidup" },
        intro: {
          en: "Each command is its own small pipeline: install, update and uninstall all follow the same XDG layout.",
          id: "Tiap perintah punya alur kecilnya sendiri: install, update, dan uninstall mengikuti tata letak XDG yang sama."
        },
        nodes: [
          { id: "i1", type: "start", col: 0, row: 0, label: { en: "install-appimage runs", id: "install-appimage dijalankan" } },
          { id: "i2", type: "process", col: 0, row: 1, label: { en: "File argument / drag & drop", id: "Argumen file / drag & drop" } },
          { id: "i3", type: "process", col: 0, row: 2, label: { en: "Read metadata: name, WMClass, icon", id: "Baca metadata: nama, WMClass, ikon" } },
          { id: "i4", type: "process", col: 0, row: 3, label: { en: "Copy binary + symlink + icon", id: "Copy binary + symlink + ikon" } },
          { id: "i5", type: "process", col: 0, row: 4, label: { en: "Write .desktop + refresh cache", id: "Tulis .desktop + refresh cache" } },
          { id: "i6", type: "end", col: 0, row: 5, label: { en: "Ready in menu & dock", id: "Siap di menu & dock" } },
          { id: "u1", type: "start", col: 1, row: 0, label: { en: "update-appimage runs", id: "update-appimage dijalankan" } },
          { id: "u2", type: "process", col: 1, row: 1, label: { en: "Match the installed app", id: "Cocokkan app terpasang" } },
          { id: "u3", type: "decision", col: 1, row: 2, label: { en: "Update source valid?", id: "Sumber update valid?" } },
          { id: "u4", type: "process", col: 1, row: 3, label: { en: "Replace binary (optional .bak)", id: "Ganti binary (opsional .bak)" } },
          { id: "u5", type: "process", col: 1, row: 4, label: { en: "Refresh icon & .desktop", id: "Segarkan ikon & .desktop" } },
          { id: "u6", type: "end", col: 1, row: 5, label: { en: "New version active", id: "Versi baru aktif" } },
          { id: "x1", type: "start", col: 2, row: 0, label: { en: "uninstall-appimage runs", id: "uninstall-appimage dijalankan" } },
          { id: "x2", type: "process", col: 2, row: 1, label: { en: "Pick app from list / prefix", id: "Pilih app dari daftar / prefix" } },
          { id: "x3", type: "process", col: 2, row: 2, label: { en: "Remove AppImage + symlink", id: "Hapus AppImage + symlink" } },
          { id: "x4", type: "process", col: 2, row: 3, label: { en: "Remove icon, .desktop, .bak", id: "Hapus ikon, .desktop, .bak" } },
          { id: "x5", type: "process", col: 2, row: 4, label: { en: "Refresh desktop cache", id: "Refresh cache desktop" } },
          { id: "x6", type: "end", col: 2, row: 5, label: { en: "Clean, nothing left behind", id: "Bersih tanpa sisa" } }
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
        steps: {
          en: [
            "install-appimage takes a local .AppImage (argument or interactive drag & drop), reads its embedded metadata and decides the clean short name, StartupWMClass and icon.",
            "It copies the binary to the AppImage store, links it into ~/.local/bin, extracts the icon and writes a .desktop entry before refreshing desktop/icon caches.",
            "update-appimage matches the installed app, validates the update source (dropped file, embedded update info or URL) and replaces the binary, optionally keeping a .bak.",
            "After replacing, it refreshes the icon, WMClass and .desktop entry and migrates legacy long-named installs; an invalid source loops back to the matching step.",
            "uninstall-appimage lets the user pick an app by menu or prefix, removes the AppImage plus its symlink, icons, desktop file and .bak copies, then refreshes the cache."
          ],
          id: [
            "install-appimage menerima .AppImage lokal (argumen atau drag & drop interaktif), membaca metadata tertanamnya, lalu menentukan nama pendek, StartupWMClass, dan ikon.",
            "Binary disalin ke penyimpanan AppImage, di-symlink ke ~/.local/bin, ikon diekstrak, dan entri .desktop ditulis sebelum cache desktop/ikon disegarkan.",
            "update-appimage mencocokkan aplikasi terpasang, memvalidasi sumber update (file yang di-drop, info update tertanam, atau URL), lalu mengganti binary dengan opsi menyimpan .bak.",
            "Setelah penggantian, ikon, WMClass, dan entri .desktop disegarkan dan instalasi lama bernama panjang dimigrasikan; sumber tidak valid akan kembali ke langkah pencocokan.",
            "uninstall-appimage meminta pengguna memilih aplikasi lewat menu atau prefix, menghapus AppImage beserta symlink, ikon, file desktop, dan salinan .bak, lalu menyegarkan cache."
          ]
        }
      },
      tech: ["Bash", "Linux", "AppImage", "XDG Desktop Entry", "hicolor icons", "curl"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/appimage-manager", primary: true }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 5 */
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
      accent: "#a78bfa",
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
        title: { en: "Quick Settings interaction loop", id: "Loop interaksi Quick Settings" },
        intro: {
          en: "Activation down the left column, then one interaction goes up the right column from animation to live system state and back.",
          id: "Aktivasi menurun di kolom kiri, lalu satu interaksi naik di kolom kanan dari animasi ke state sistem dan kembali."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Extension is enabled", id: "Extension diaktifkan" } },
          { id: "n2", type: "process", col: 0, row: 1, label: { en: "Load feature modules (quickSettings, dock, OSD)", id: "Muat modul fitur (quickSettings, dock, OSD)" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Start backends; failed ones become inert", id: "Mulai backend; yang gagal jadi inert" } },
          { id: "n4", type: "process", col: 0, row: 3, label: { en: "Render panel: sliders, tiles, media card", id: "Render panel: slider, tile, kartu media" } },
          { id: "n5", type: "process", col: 0, row: 4, label: { en: "Interaction: drag slider / tap tile", id: "Interaksi: geser slider / tap tile" } },
          { id: "n6", type: "process", col: 1, row: 4, label: { en: "Spring/bounce animation (animation.js)", id: "Animasi spring/bounce (animation.js)" } },
          { id: "n7", type: "process", col: 1, row: 3, label: { en: "Write GSettings / call D-Bus", id: "Tulis GSettings / panggil D-Bus" } },
          { id: "n8", type: "process", col: 1, row: 2, label: { en: "System backend applies the change", id: "Backend sistem menerapkan perubahan" } },
          { id: "n9", type: "process", col: 1, row: 1, label: { en: "GObject / D-Bus signal arrives", id: "Sinyal GObject / D-Bus masuk" } },
          { id: "n10", type: "end", col: 1, row: 0, label: { en: "UI re-renders live", id: "UI di-render ulang secara live" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n5", to: "n6", fromPort: "right", toPort: "left" },
          { from: "n6", to: "n7", fromPort: "top", toPort: "bottom" },
          { from: "n7", to: "n8", fromPort: "top", toPort: "bottom" },
          { from: "n8", to: "n9", fromPort: "top", toPort: "bottom" },
          { from: "n9", to: "n10", fromPort: "top", toPort: "bottom" }
        ],
        steps: {
          en: [
            "GNOME Shell enables the extension; extension.js loads the enabled feature modules such as quickSettings, dock, OSD, date menu, display confirmation and settings.",
            "Each Quick Settings control starts its backend. Backends that fail are replaced with an inert implementation and the tile is dimmed, so the panel still renders.",
            "The panel renders capsule sliders, expressive tiles and the media card using the current GSettings state and MPRIS metadata.",
            "When the user drags a slider or taps a tile, animation.js evaluates the spring/bounce curves while quickSettings/ripple.js handles press feedback.",
            "The interaction writes GSettings or calls D-Bus; the system backend applies the change and emits a GObject/D-Bus signal, which re-renders the UI live."
          ],
          id: [
            "GNOME Shell mengaktifkan extension; extension.js memuat modul fitur yang aktif seperti quickSettings, dock, OSD, date menu, display confirmation, dan settings.",
            "Setiap kontrol Quick Settings memulai backend-nya. Backend yang gagal diganti implementasi inert dan tile-nya diredupkan, sehingga panel tetap dirender.",
            "Panel merender slider kapsul, tile ekspresif, dan kartu media memakai state GSettings serta metadata MPRIS saat ini.",
            "Saat pengguna menggeser slider atau menekan tile, animation.js mengevaluasi kurva spring/bounce sementara quickSettings/ripple.js menangani umpan balik tekan.",
            "Interaksi menulis GSettings atau memanggil D-Bus; backend sistem menerapkan perubahan dan memancarkan sinyal GObject/D-Bus yang langsung menggambar ulang UI secara live."
          ]
        }
      },
      tech: ["GJS / JavaScript", "GNOME Shell 51", "St / Clutter", "GSettings", "D-Bus", "GTK 4", "Gettext"],
      links: [
        { label: { en: "View repository", id: "Lihat repositori" }, url: "https://github.com/naufalalamsyah453/material3", primary: true }
      ]
    }
    ,
    /* ------------------------------------------------------------------ 6 */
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
      accent: "#60a5fa",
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
          en: "A file goes from drop zone to download without ever leaving the browser, while the service worker keeps engines available offline.",
          id: "File berjalan dari drop zone sampai unduhan tanpa pernah meninggalkan browser, sementara service worker menjaga engine tetap tersedia offline."
        },
        nodes: [
          { id: "n1", type: "start", col: 0, row: 0, label: { en: "Open DokuLens (PWA)", id: "Buka DokuLens (PWA)" } },
          { id: "n2", type: "process", col: 0, row: 1, label: { en: "Pick one of 21 registry tools", id: "Pilih satu dari 21 tool registry" } },
          { id: "n3", type: "process", col: 0, row: 2, label: { en: "Drop file into DropZone, stays local", id: "Drop file ke DropZone, tetap lokal" } },
          { id: "n4", type: "process", col: 0, row: 3, label: { en: "Tool page + engine load lazily", id: "Halaman tool + engine dimuat lazy" } },
          { id: "n5", type: "process", col: 0, row: 4, label: { en: "Process in browser: pdf-lib, pdf.js, Tesseract", id: "Proses di browser: pdf-lib, pdf.js, Tesseract" } },
          { id: "n6", type: "process", col: 0, row: 5, label: { en: "ResultCard previews the result", id: "ResultCard menampilkan pratinjau" } },
          { id: "n7", type: "end", col: 0, row: 6, label: { en: "Download via Blob URL, no upload", id: "Unduh via Blob URL, tanpa upload" } },
          { id: "n8", type: "process", col: 1, row: 1, label: { en: "Service Worker precaches app shell + WASM", id: "Service Worker precache app shell + WASM" } },
          { id: "n9", type: "process", col: 1, row: 2, label: { en: "Engines & AI models run offline", id: "Engine & model AI berjalan offline" } }
        ],
        edges: [
          { from: "n1", to: "n2" },
          { from: "n2", to: "n3" },
          { from: "n3", to: "n4" },
          { from: "n4", to: "n5" },
          { from: "n5", to: "n6" },
          { from: "n6", to: "n7" },
          { from: "n1", to: "n8", fromPort: "right", toPort: "left" },
          { from: "n8", to: "n9" }
        ],
        steps: {
          en: [
            "The user opens the installable PWA; the service worker precaches the app shell, WASM engines and model files.",
            "A tool is chosen from the registry; React Router loads the matching page and vite's manual chunks load only the engine that page needs.",
            "The file is dropped into DropZone; it is read with the browser File API and stays in memory on the device — nothing is sent to a server.",
            "The tool page processes the file locally (pdf-lib/pdf.js, mammoth, Tesseract.js, xlsx helpers or ONNX/WASM models) and shows progress.",
            "ResultCard renders a preview; the user downloads the output through a Blob URL, and offline the cached engines keep working."
          ],
          id: [
            "Pengguna membuka PWA yang bisa dipasang; service worker mem-precache app shell, engine WASM, dan file model.",
            "Alat dipilih dari registry; React Router memuat halaman yang cocok dan manual chunk Vite hanya memuat engine yang dibutuhkan halaman itu.",
            "File di-drop ke DropZone; file dibaca dengan File API browser dan tetap di memori perangkat — tidak ada yang dikirim ke server.",
            "Halaman tool memproses file secara lokal (pdf-lib/pdf.js, mammoth, Tesseract.js, pembantu xlsx, atau model ONNX/WASM) dan menampilkan progres.",
            "ResultCard menampilkan pratinjau; pengguna mengunduh hasil lewat Blob URL, dan saat offline engine yang ter-cache tetap bekerja."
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
