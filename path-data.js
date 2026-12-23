/* Editorial catalogue for the winding path scenes on index.html and the
   shared detail page (detail.html). One entry per skill, skill category and
   experience; every path node links here and the hover preview reads the
   same bilingual text. */
(function () {
  "use strict";

  var categories = {
    frontend: {
      name: { en: "Frontend", id: "Frontend" },
      summary: {
        en: "Interfaces that stay clear and responsive — component systems, styling and the browser fundamentals underneath.",
        id: "Antarmuka yang tetap jernih dan responsif — sistem komponen, styling, dan dasar browser di belakangnya."
      },
      skills: ["react", "nextjs", "typescript", "javascript", "tailwind", "bootstrap", "html", "css"]
    },
    "backend-database": {
      name: { en: "Backend & Database", id: "Backend & Basis Data" },
      summary: {
        en: "Server-side logic, APIs and data models — from Laravel and PHP to SQL, Supabase and REST endpoints.",
        id: "Logika sisi server, API, dan model data — dari Laravel dan PHP hingga SQL, Supabase, dan endpoint REST."
      },
      skills: ["laravel", "php", "mysql", "postgresql", "supabase", "rest-api", "blade"]
    },
    tools: {
      name: { en: "Tools", id: "Alat" },
      summary: {
        en: "Everyday craft tools for versioning, design, charts, docs and small automations.",
        id: "Perangkat kerja harian untuk versi, desain, diagram, dokumen, dan otomasi kecil."
      },
      skills: ["git", "figma", "chartjs", "discord-webhook", "vscode", "phpspreadsheet"]
    },
    additional: {
      name: { en: "Additional", id: "Tambahan" },
      summary: {
        en: "Game development and real-time engine work beyond the web stack.",
        id: "Pengembangan game dan pengerjaan engine real-time di luar stack web."
      },
      skills: ["csharp", "unity", "godot"]
    }
  };

  var skills = {
    react: {
      name: "React.js",
      category: "frontend",
      summary: {
        en: "Component-driven interfaces with hooks, lifted state and reusable layouts; used for the KodeQuest sandbox UI and the DokuLens document tools.",
        id: "Antarmuka berbasis komponen dengan hooks, state terangkat, dan layout yang bisa dipakai ulang; dipakai untuk UI sandbox KodeQuest dan alat dokumen DokuLens."
      },
      projects: ["kodequest", "dokulens"],
      experiences: ["teaching-assistant"]
    },
    nextjs: {
      name: "Next.js",
      category: "frontend",
      summary: {
        en: "App Router pages, server components and routing structure for the gamified KodeQuest platform.",
        id: "Halaman App Router, server component, dan struktur routing untuk platform bergamifikasi KodeQuest."
      },
      projects: ["kodequest"],
      experiences: []
    },
    typescript: {
      name: "TypeScript",
      category: "frontend",
      summary: {
        en: "Typed data contracts for lessons, question banks and XP progress — caught at compile time instead of in the browser.",
        id: "Kontrak data bertipe untuk pelajaran, bank soal, dan progres XP — ditangkap saat kompilasi, bukan di browser."
      },
      projects: ["kodequest"],
      experiences: []
    },
    javascript: {
      name: "JavaScript",
      category: "frontend",
      summary: {
        en: "Browser APIs, DOM behaviour and interaction logic, including GJS/JavaScript modules for the Material 3 GNOME Shell suite.",
        id: "API browser, perilaku DOM, dan logika interaksi, termasuk modul GJS/JavaScript untuk suite Material 3 GNOME Shell."
      },
      projects: ["material3", "dokulens"],
      experiences: []
    },
    tailwind: {
      name: "Tailwind CSS",
      category: "frontend",
      summary: {
        en: "Utility-first styling with responsive breakpoints and a small set of shared spacing tokens.",
        id: "Styling utility-first dengan breakpoint responsif dan sedikit token jarak yang dipakai bersama."
      },
      projects: [],
      experiences: ["intern"]
    },
    bootstrap: {
      name: "Bootstrap",
      category: "frontend",
      summary: {
        en: "Grid, form and modal components for internal dashboards where speed of delivery mattered.",
        id: "Komponen grid, form, dan modal untuk dashboard internal tempat kecepatan pengerjaan penting."
      },
      projects: [],
      experiences: ["intern"]
    },
    html: {
      name: "HTML5",
      category: "frontend",
      summary: {
        en: "Semantic landmarks, accessible forms and document structure that screen readers can follow.",
        id: "Landmark semantik, form yang aksesibel, dan struktur dokumen yang bisa diikuti pembaca layar."
      },
      projects: [],
      experiences: []
    },
    css: {
      name: "CSS3",
      category: "frontend",
      summary: {
        en: "Layout with grid and flexbox, custom properties, transitions and responsive type scales.",
        id: "Layout dengan grid dan flexbox, custom property, transisi, dan skala tipografi responsif."
      },
      projects: [],
      experiences: []
    },
    laravel: {
      name: "Laravel",
      category: "backend-database",
      summary: {
        en: "Modular MVC applications, eloquent models, migrations and service classes — used in Ruang Santri and the HRIS dashboard.",
        id: "Aplikasi MVC modular, model Eloquent, migrasi, dan service class — dipakai di Ruang Santri dan dashboard HRIS."
      },
      projects: [],
      experiences: ["teaching-assistant", "co-founder", "intern"]
    },
    php: {
      name: "PHP",
      category: "backend-database",
      summary: {
        en: "Server-side scripting behind Laravel controllers, Blade views and spreadsheet export scripts.",
        id: "Scripting sisi server di balik controller Laravel, view Blade, dan skrip ekspor spreadsheet."
      },
      projects: [],
      experiences: ["co-founder", "intern"]
    },
    mysql: {
      name: "MySQL",
      category: "backend-database",
      summary: {
        en: "Relational schemas, joins and reporting queries for school management and HR performance data.",
        id: "Skema relasional, join, dan query laporan untuk data manajemen pesantren dan performa HR."
      },
      projects: [],
      experiences: ["teaching-assistant", "co-founder", "intern"]
    },
    postgresql: {
      name: "PostgreSQL",
      category: "backend-database",
      summary: {
        en: "Relational modelling with stricter types and queries for structured application data.",
        id: "Pemodelan relasional dengan tipe yang lebih ketat dan query untuk data aplikasi terstruktur."
      },
      projects: [],
      experiences: []
    },
    supabase: {
      name: "Supabase",
      category: "backend-database",
      summary: {
        en: "Hosted Postgres, row-level policies and client libraries for quick product backends.",
        id: "Postgres terkelola, kebijakan row-level, dan pustaka klien untuk backend produk yang cepat."
      },
      projects: [],
      experiences: []
    },
    "rest-api": {
      name: "REST API",
      category: "backend-database",
      summary: {
        en: "Resource endpoints with consistent JSON shapes, status codes and separated service calls.",
        id: "Endpoint resource dengan bentuk JSON konsisten, kode status, dan panggilan layanan yang terpisah."
      },
      projects: [],
      experiences: ["co-founder"]
    },
    blade: {
      name: "Blade",
      category: "backend-database",
      summary: {
        en: "Modular Laravel templates and component partials — refactored into reusable pieces for Ruang Santri.",
        id: "Template Laravel modular dan parsial komponen — dipecah menjadi bagian yang bisa dipakai ulang untuk Ruang Santri."
      },
      projects: [],
      experiences: ["co-founder"]
    },
    git: {
      name: "Git",
      category: "tools",
      summary: {
        en: "Branching, history hygiene and pull-request flow across personal and organisation repositories.",
        id: "Branching, kebersihan riwayat, dan alur pull request di repositori pribadi maupun organisasi."
      },
      projects: [],
      experiences: []
    },
    figma: {
      name: "Figma",
      category: "tools",
      summary: {
        en: "Wireframes, component frames and hand-off specs before the layout work begins.",
        id: "Wireframe, frame komponen, dan spesifikasi hand-off sebelum pengerjaan layout dimulai."
      },
      projects: [],
      experiences: []
    },
    chartjs: {
      name: "Chart.js",
      category: "tools",
      summary: {
        en: "Bar and radar visualisations for the HRIS performance dashboard, tuned for quick scanning.",
        id: "Visualisasi batang dan radar untuk dashboard performa HRIS, diatur agar mudah dipindai."
      },
      projects: [],
      experiences: ["intern"]
    },
    "discord-webhook": {
      name: "Discord Webhook",
      category: "tools",
      summary: {
        en: "Small notification hooks that post events and summaries into Discord channels.",
        id: "Hook notifikasi kecil yang mengirim event dan ringkasan ke channel Discord."
      },
      projects: [],
      experiences: []
    },
    vscode: {
      name: "VS Code",
      category: "tools",
      summary: {
        en: "Primary editor with workspace settings, extensions and integrated terminal.",
        id: "Editor utama dengan pengaturan workspace, ekstensi, dan terminal terpadu."
      },
      projects: [],
      experiences: []
    },
    phpspreadsheet: {
      name: "PHPSpreadsheet",
      category: "tools",
      summary: {
        en: "Reading and generating spreadsheet reports server-side for the HRIS dashboard.",
        id: "Membaca dan membuat laporan spreadsheet di sisi server untuk dashboard HRIS."
      },
      projects: [],
      experiences: ["intern"]
    },
    csharp: {
      name: "C#",
      category: "additional",
      summary: {
        en: "Object-oriented programming and scripting inside the Unity editor.",
        id: "Pemrograman berorientasi objek dan scripting di dalam editor Unity."
      },
      projects: [],
      experiences: []
    },
    unity: {
      name: "Unity",
      category: "additional",
      summary: {
        en: "Scene building, physics and gameplay prototypes from coursework and side projects.",
        id: "Penyusunan scene, fisika, dan prototipe gameplay dari mata kuliah dan proyek sampingan."
      },
      projects: [],
      experiences: []
    },
    godot: {
      name: "Godot Engine",
      category: "additional",
      summary: {
        en: "WebGL / HTML5 exports and lightweight 2D experiments with the Godot editor.",
        id: "Ekspor WebGL / HTML5 dan eksperimen 2D ringan dengan editor Godot."
      },
      projects: [],
      experiences: []
    }
  };

  var experiences = {
    "teaching-assistant": {
      order: 1,
      title: { en: "Teaching Assistant", id: "Asisten Pengajar" },
      org: "PeTIK II — Pesantren Teknologi Informasi dan Komunikasi",
      period: { en: "Oct 2026 – Present", id: "Okt 2026 – Sekarang" },
      location: {
        en: "Jombang, East Java, Indonesia · On-site",
        id: "Jombang, Jawa Timur, Indonesia · On-site"
      },
      type: { en: "Full-time", id: "Full-time" },
      summary: {
        en: "Support instructors in teaching programming to students in the Software Development track of a one-year residential IT program.",
        id: "Mendampingi pengajar dalam mengajarkan pemrograman kepada santri di jalur Software Development pada program IT residensial satu tahun."
      },
      bullets: {
        en: [
          "Cover web programming, front-end, back-end, and database fundamentals in weekly sessions.",
          "Guide students through hands-on practice and project work, reviewing code, debugging issues, and explaining concepts step by step.",
          "Bring real project experience with Laravel, MySQL, and React.js into lessons to connect theory with practical development."
        ],
        id: [
          "Mencakup pemrograman web, front-end, back-end, dan dasar-dasar basis data dalam sesi mingguan.",
          "Membimbing santri melalui praktik langsung dan proyek, meninjau kode, men-debug masalah, serta menjelaskan konsep langkah demi langkah.",
          "Membawa pengalaman proyek nyata dengan Laravel, MySQL, dan React.js ke dalam pembelajaran untuk menghubungkan teori dengan praktik pengembangan."
        ]
      },
      skills: ["react", "laravel", "mysql"]
    },
    "co-founder": {
      order: 2,
      title: { en: "Co-Founder, Research & Innovation Division", id: "Co-Founder, Divisi Research & Innovation" },
      org: "Jamaahkuy",
      period: { en: "Nov 2024 – Present", id: "Nov 2024 – Sekarang" },
      location: {
        en: "Jombang, East Java, Indonesia · Product research",
        id: "Jombang, Jawa Timur, Indonesia · Riset produk"
      },
      type: { en: "Co-Founder", id: "Co-Founder" },
      summary: {
        en: "Co-founded Jamaahkuy and lead its Research & Innovation division, exploring and building digital product ideas.",
        id: "Ikut mendirikan Jamaahkuy dan memimpin divisi Research & Innovation, mengeksplorasi serta membangun ide-ide produk digital."
      },
      bullets: {
        en: [
          "Co-founded Jamaahkuy and lead its Research & Innovation division, exploring and building digital product ideas.",
          "Product work includes Ruang Santri, an Islamic boarding school management system built with Laravel, Blade, and MySQL.",
          "Refactored the frontend into modular Blade components with API calls separated into service files, raising the Lighthouse performance score to 90+."
        ],
        id: [
          "Ikut mendirikan Jamaahkuy dan memimpin divisi Research & Innovation, mengeksplorasi serta membangun ide-ide produk digital.",
          "Karya produknya antara lain Ruang Santri, sistem pengelolaan pesantren berbasis Laravel, Blade, dan MySQL.",
          "Frontend dirombak menjadi komponen Blade modular dengan pemanggilan API terpisah di file layanan, menaikkan skor performa Lighthouse ke 90+."
        ]
      },
      skills: ["laravel", "blade", "mysql", "php", "rest-api"]
    },
    intern: {
      order: 3,
      title: { en: "Software Development Intern", id: "Magang Pengembangan Perangkat Lunak" },
      org: "Telkom University Surabaya — HR Dept",
      period: { en: "Sep 2025 – Jan 2026", id: "Sep 2025 – Jan 2026" },
      location: { en: "Surabaya, Indonesia", id: "Surabaya, Indonesia" },
      type: { en: "Internship", id: "Magang" },
      summary: {
        en: "Sole developer of an end-to-end HRIS Dashboard with Trained vs Untrained status tracking and Chart.js visualisations.",
        id: "Developer tunggal dashboard HRIS end-to-end dengan pelacakan status Trained vs Untrained serta visualisasi Chart.js."
      },
      bullets: {
        en: [
          "Problem: HR team managed employee performance data manually via spreadsheets, causing frequent delays and data inconsistencies.",
          "Role & action: Sole developer; built an end-to-end HRIS Dashboard with Trained vs Untrained status tracking and Chart.js bar & radar visualizations.",
          "Result: Cut report generation time by 60% and reduced manual data entry effort by 80% per HR cycle."
        ],
        id: [
          "Masalah: Tim HR mengelola data performa karyawan secara manual lewat spreadsheet, sering menimbulkan keterlambatan dan data yang tidak konsisten.",
          "Peran & aksi: Developer tunggal; membangun HRIS Dashboard end-to-end dengan pelacakan status Trained vs Untrained serta visualisasi bar dan radar Chart.js.",
          "Hasil: Memangkas waktu penyusunan laporan sekitar 60% dan mengurangi input data manual sekitar 80% per siklus HR."
        ]
      },
      skills: ["laravel", "mysql", "chartjs", "tailwind", "bootstrap", "phpspreadsheet"]
    }
  };

  /* Stack stops on the Projects path. They repeat a few of the skill names
     above, but carry project-specific notes and sit beside the five project
     stops instead of the category groups. */
  var stacks = {
    rust: {
      name: "Rust",
      projects: ["winrust-refork"],
      summary: {
        en: "Systems language behind WinRust REfork — memory-safe modules, zero-cost abstractions and direct Windows interop for the desktop shell.",
        id: "Bahasa sistem di balik WinRust REfork — modul aman memori, abstraksi tanpa biaya, dan interop Windows langsung untuk shell desktop."
      }
    },
    "win32-api": {
      name: "Win32 API",
      projects: ["winrust-refork"],
      summary: {
        en: "Native Windows interfaces used to drive the taskbar, Start menu, window management and shell surfaces without replacing Explorer.",
        id: "Antarmuka native Windows untuk menggerakkan taskbar, Start menu, manajemen jendela, dan permukaan shell tanpa mengganti Explorer."
      }
    },
    direct2d: {
      name: "Direct2D",
      projects: ["winrust-refork"],
      summary: {
        en: "Hardware-accelerated 2D drawing that keeps the shell's panels, transitions and custom controls crisp at any scale.",
        id: "Penggambaran 2D berakselerasi perangkat keras yang menjaga panel, transisi, dan kontrol kustom shell tetap tajam di segala skala."
      }
    },
    "nextjs-16": {
      name: "Next.js 16",
      projects: ["kodequest"],
      summary: {
        en: "App Router routing and rendering shell for KodeQuest, from the lesson catalogue to the in-browser coding sandbox.",
        id: "Routing App Router dan kerangka rendering KodeQuest, dari katalog pelajaran hingga sandbox koding di browser."
      }
    },
    "react-19": {
      name: "React 19",
      projects: ["kodequest", "dokulens"],
      summary: {
        en: "Component model for the interactive lesson UI in KodeQuest and the tool workspace in DokuLens.",
        id: "Model komponen untuk UI pelajaran interaktif di KodeQuest dan ruang kerja alat di DokuLens."
      }
    },
    pyodide: {
      name: "Pyodide",
      projects: ["kodequest"],
      summary: {
        en: "CPython compiled to WebAssembly, letting KodeQuest run real Python code inside the browser sandbox with no server round trip.",
        id: "CPython yang dikompilasi ke WebAssembly, membuat KodeQuest menjalankan kode Python sungguhan di sandbox browser tanpa perjalanan ke server."
      }
    },
    bash: {
      name: "Bash",
      projects: ["appimage-manager"],
      summary: {
        en: "Portable shell scripts that install, update and clean up AppImage desktop integration across Linux distributions.",
        id: "Skrip shell portabel untuk memasang, memperbarui, dan membersihkan integrasi desktop AppImage di berbagai distro Linux."
      }
    },
    linux: {
      name: "Linux",
      projects: ["appimage-manager"],
      summary: {
        en: "The XDG desktop conventions the toolkit follows so bundled apps show up with the right name, icon and menu entry.",
        id: "Konvensi desktop XDG yang diikuti toolkit agar aplikasi terbundel muncul dengan nama, ikon, dan entri menu yang benar."
      }
    },
    appimage: {
      name: "AppImage",
      projects: ["appimage-manager"],
      summary: {
        en: "Single-file application format the manager wraps; users download one file and the script turns it into a first-class desktop app.",
        id: "Format aplikasi satu berkas yang dibungkus manajer ini; pengguna mengunduh satu berkas lalu skrip menjadikannya aplikasi desktop kelas satu."
      }
    },
    gjs: {
      name: "GJS",
      projects: ["material3"],
      summary: {
        en: "JavaScript bindings for GNOME Shell that power the modular Material 3 components, starting with Quick Settings.",
        id: "Binding JavaScript untuk GNOME Shell yang menggerakkan komponen Material 3 modular, dimulai dari Quick Settings."
      }
    },
    "gtk-4": {
      name: "GTK 4",
      projects: ["material3"],
      summary: {
        en: "GNOME's widget toolkit, used for the preferences and dialog surfaces that sit beside the shell components.",
        id: "Toolkit widget GNOME, dipakai untuk preferensi dan dialog yang mendampingi komponen shell."
      }
    },
    "vite-8": {
      name: "Vite 8",
      projects: ["dokulens"],
      summary: {
        en: "Dev server and production bundler behind DokuLens, including the service-worker setup for offline use.",
        id: "Dev server dan bundler produksi di balik DokuLens, termasuk pengaturan service worker untuk pemakaian offline."
      }
    },
    "tesseract-js": {
      name: "Tesseract.js",
      projects: ["dokulens"],
      summary: {
        en: "In-browser OCR engine that reads text from images and scanned PDF pages without uploading the files anywhere.",
        id: "Mesin OCR di browser yang membaca teks dari gambar dan halaman PDF hasil pindai tanpa mengunggah berkas ke mana pun."
      }
    },
    pwa: {
      name: "PWA",
      projects: ["dokulens"],
      summary: {
        en: "Installable, offline-capable web app shell: the DokuLens tools open like a desktop app and keep working without a network.",
        id: "Shell aplikasi web yang bisa dipasang dan dipakai offline: alat DokuLens terbuka seperti aplikasi desktop dan tetap berjalan tanpa jaringan."
      }
    }
  };

  window.PortfolioPathData = {
    categories: categories,
    skills: skills,
    experiences: experiences,
    stacks: stacks,
    categoriesList: ["frontend", "backend-database", "tools", "additional"],
    experienceList: ["teaching-assistant", "co-founder", "intern"]
  };
})();
