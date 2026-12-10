(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- pixel avatar ---------- */
  const AVATAR = [
    "................",
    ".....hhhhhh.....",
    "....hhhhhhhh....",
    "...hhhhhhhhhh...",
    "...hhssssssshh..",
    "...hsssssssssh..",
    "...hsewsssewsh..",
    "....sssssssss...",
    "....ssssdssss...",
    ".....smmmmms....",
    "......dssd......",
    "....bbbbbbbb....",
    "...bbbbBBbbbb...",
    "..bbLLLLLLLLbb..",
    "..ssLllllllLss..",
    "....LLLLLLLL....",
  ];
  const PAL = { h: "#2a1a12", s: "#d9a066", d: "#b97a45", e: "#111", w: "#fff", m: "#8a3b2a", b: "#3cbcfc", B: "#1f7fb0", L: "#6b7280", l: "#c0c6d8" };
  function pixelSvg(map, pal) {
    let rects = "";
    map.forEach((row, y) => [...row].forEach((c, x) => {
      if (pal[c]) rects += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${pal[c]}"/>`;
    }));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects}</svg>`;
  }
  const avatar = document.getElementById("avatar");
  if (avatar) avatar.innerHTML = pixelSvg(AVATAR, PAL);

  /* ---------- starfield ---------- */
  const canvas = document.getElementById("stars");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let stars = [];
    const resize = () => {
      canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
      stars = Array.from({ length: Math.floor(canvas.width * canvas.height / 5000) }, () => ({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        z: Math.random() * 2 + 0.5, c: ["#fff", "#f8b800", "#3cbcfc", "#ff3d7f"][Math.floor(Math.random() * 4)],
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of stars) {
        ctx.fillStyle = s.c;
        const size = Math.ceil(s.z * 1.5);
        ctx.fillRect(Math.floor(s.x), Math.floor(s.y), size, size);
        if (!reduced) { s.y += s.z * 0.6; if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; } }
      }
      if (!reduced) requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener("resize", resize);
  }

  /* ---------- 8-bit sound (off by default) ---------- */
  let soundOn = false, actx = null;
  const soundBtn = document.getElementById("sound");
  function blip(freq = 660, dur = 0.07, type = "square") {
    if (!soundOn) return;
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.06, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + dur);
  }
  function jingle() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.1), i * 90)); }
  soundBtn.addEventListener("click", () => {
    soundOn = !soundOn;
    soundBtn.setAttribute("aria-pressed", soundOn);
    soundBtn.textContent = "SFX: " + (soundOn ? "ON" : "OFF");
    jingle();
  });
  document.querySelectorAll("a, button").forEach(el => {
    el.addEventListener("mouseenter", () => blip(880, 0.03));
    el.addEventListener("click", () => blip(520, 0.08));
  });

  /* ---------- reveal + stat bars ---------- */
  const targets = document.querySelectorAll(".card, .cart, .quests li, .trophy");
  targets.forEach(t => t.classList.add("reveal"));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      e.target.querySelectorAll(".bars").forEach(b => b.classList.add("on"));
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  targets.forEach(t => io.observe(t));

  /* ---------- galleries ---------- */
  const G = {
    "product-factory": { title: "PRODUCT FACTORY", shots: [
      ["04-stage1-strategist-chat", "Stage 1: the Product Strategist agent drafts a concept note from an idea"],
      ["08-stage1-artifact-html-expanded", "Generated concept note, rendered from HTML templates"],
      ["15-variant-compare-side-by-side", "Compare 2-3 product variants side by side"],
      ["29-stage3-subagent-orchestration", "Stage 3: actuarial pricing with sub-agent orchestration"],
      ["33-stage3-pricing-dashboard-expanded", "Pricing dashboard built from the validated workbook"],
      ["02-overview-dashboard", "Overview of products moving through the pipeline"],
      ["39-platform-console", "Multi-tenant platform console"],
    ]},
    "klipin": { title: "KLIPIN STUDIO", shots: [
      ["01-landing-hero", "Landing page: one long video in, many viral clips out"],
      ["07-editor-clip", "Clip editor with transcript, AI suggestions and timeline"],
      ["08-editor-caption", "Caption styling with per-word highlight presets"],
      ["10-cerita-anak-adegan", "Kids' stories: AI-generated scenes from a one-line idea"],
      ["11-jadwal-posting", "Posting schedule and content calendar"],
      ["12-statistik", "Post statistics pulled from each platform"],
      ["06-dashboard-proyek", "Project dashboard"],
    ]},
    "cocokan": { title: "COCOKAN", shots: [
      ["desktop-01-landing-id", "Landing page (Indonesian / English)"],
      ["desktop-10-jelajahi", "Explore profiles"],
      ["desktop-12-chat", "Realtime chat with contact details hidden until upgrade"],
      ["mobile-12-chat", "Mobile chat"],
      ["desktop-21-admin-ringkasan", "Admin: overview and safety queue"],
      ["desktop-29-admin-pendapatan", "Admin: revenue"],
    ]},
    "epos": { title: "EPOS", shots: [
      ["06-ops-sales-dashboard", "Operations sales dashboard"],
      ["01-advisor-home-modules", "Advisor home with modules"],
      ["02-leads-list", "Leads list with automatic assignment and bulk import"],
      ["07-settings-users-management", "User hierarchy and role management"],
    ]},
    "fresh-basket": { title: "FRESH BASKET", shots: [
      ["01-home-hero", "Homepage on the Glozin 'Fresh Basket' layout, localized to Indonesian"],
      ["02-home-categories-bestsellers", "Category carousel and best-seller tabs wired to WooCommerce categories"],
      ["03-home-daily-deals", "Daily deals: sale products with countdown"],
      ["04-shop-catalog", "Shop catalog with category, stock and price filters"],
      ["05-product-variable", "Variable product: weight options with their own prices and stock"],
      ["06-cart", "Cart with sale savings and shipping options"],
      ["07-checkout", "Checkout: bank transfer or cash on delivery, IDR pricing"],
      ["08-order-email", "Order confirmation email, captured in Mailpit"],
      ["09-mobile", "Mobile layout"],
    ]},
    "trevis": { title: "TREVIS", shots: [
      ["03-try-agent", "Agent simulator: role → skill → permission check → source → audit log, traced live"],
      ["02-overview", "Overview: questions answered with a source, recent activity, integration health"],
      ["08-skills", "Skills: draft → pending review → active, each with its own use:<skill> permission"],
      ["09-skill-history", "Audit history for every skill: who created, submitted and approved it"],
      ["06-channel-roles", "WhatsApp roles: a column per approved skill, granted per role"],
      ["05-access", "Allowlisted WhatsApp users with role, scope and direct skill grants"],
      ["07-integrations", "Integrations: folders, APIs, login-only web apps and GitHub, with a playbook each"],
      ["11-runtime", "Runtime: OpenClaw gateway health, model and skill workspace reload"],
      ["13-roles-permissions", "Console roles: a separate permission matrix for admins"],
      ["og", "Trevis: on-prem AI for WhatsApp and Slack, permission-aware, cited, audited"],
    ]},
    "karira": { title: "KARIRA", shots: [
      ["03-job-detail-match", "Job detail with a profile match score: matched skills and salary fit"],
      ["02-job-listings", "JobStreet + Indeed listings, scraped hourly, with a match % on every card"],
      ["04-dashboard", "Dashboard: profile completeness, Pro tokens and best-matching jobs"],
      ["07-cv-editor-ai-assist", "CV maker: auto-filled from the profile, with AI Assist per section"],
      ["08-cv-optimizer-result", "ATS CV optimizer (Pro): upload an old CV, get a rewritten version"],
      ["09-cover-letter", "Cover letter generator, drafted from the profile and the chosen job"],
      ["11-interview-simulation", "Voice interview simulator: the agent asks, you answer by microphone"],
      ["10-application-tracker", "Drag-and-drop application tracker: applied, interview, offer, rejected"],
      ["12-personality-test", "Big Five personality test, saved to the profile"],
      ["15-mobile-job-detail", "Mobile layout"],
      ["18-admin-scraper-sources", "Admin panel: scraper health per source, hourly schedule, manual run"],
    ]},
  };
  const modal = document.getElementById("modal"), mImg = document.getElementById("modal-img"),
        mCap = document.getElementById("modal-cap"), mTitle = document.getElementById("modal-title"),
        mCount = document.getElementById("modal-count");
  let cur = null, idx = 0, lastFocus = null;
  function show() {
    const [file, cap] = G[cur].shots[idx];
    mImg.src = `assets/img/${cur}/${file}.webp`; mImg.alt = cap; mCap.textContent = cap;
    mCount.textContent = `${idx + 1}/${G[cur].shots.length}`;
  }
  function open(key) { cur = key; idx = 0; lastFocus = document.activeElement; mTitle.textContent = G[key].title; show(); modal.hidden = false; modal.querySelector(".close").focus(); jingle(); }
  function close() { modal.hidden = true; if (lastFocus) lastFocus.focus(); }
  function step(d) { const n = G[cur].shots.length; idx = (idx + d + n) % n; show(); blip(d > 0 ? 990 : 440, 0.05); }
  document.querySelectorAll(".cart[data-gallery]").forEach(c => {
    const k = c.dataset.gallery;
    c.querySelector(".play").addEventListener("click", () => open(k));
    c.querySelector(".cart-screen").addEventListener("click", () => open(k));
    c.querySelector(".cart-screen").style.cursor = "zoom-in";
  });
  modal.querySelector(".close").addEventListener("click", close);
  modal.querySelector(".prev").addEventListener("click", () => step(-1));
  modal.querySelector(".next").addEventListener("click", () => step(1));
  modal.addEventListener("click", e => { if (e.target === modal) close(); });

  /* ---------- continue countdown ---------- */
  const cd = document.getElementById("countdown");
  let n = 9, timer = null;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !timer && !reduced) {
      timer = setInterval(() => { n = n <= 0 ? 9 : n - 1; cd.textContent = n; blip(330, 0.04); }, 1000);
    } else if (!e.isIntersecting && timer) { clearInterval(timer); timer = null; }
  }).observe(cd);

  /* ---------- keyboard: modal + konami ---------- */
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let k = 0;
  document.addEventListener("keydown", e => {
    if (!modal.hidden) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
      return;
    }
    k = (e.key.toLowerCase() === KONAMI[k].toLowerCase()) ? k + 1 : (e.key === KONAMI[0] ? 1 : 0);
    if (k === KONAMI.length) {
      k = 0;
      const t = document.getElementById("toast");
      t.hidden = false; document.body.classList.add("rainbow"); jingle();
      setTimeout(() => { t.hidden = true; document.body.classList.remove("rainbow"); }, 3000);
    }
  });
})();
