/* AI Intern Clanker ($Clanker) - Ethereum site logic (modern v2) */
(function () {
  "use strict";
  var C = window.CLANKER_CONFIG || {};
  var CA = String(C.CA || "TBA").trim();
  var hasCA = /^0x[a-fA-F0-9]{40}$/.test(CA);

  // Contract address
  document.querySelectorAll("[data-ca]").forEach(function (el) {
    el.textContent = hasCA ? CA : "TBA (Launching on Ethereum)";
  });
  document.querySelectorAll("[data-name]").forEach(function (el) { el.textContent = C.NAME || "AI Intern Clanker"; });

  // Trade / explorer links (Ethereum only)
  var uni = C.UNISWAP_BASE || "https://app.uniswap.org/swap?chain=mainnet";
  document.querySelectorAll("[data-trade]").forEach(function (a) {
    a.href = hasCA ? uni + "&outputCurrency=" + CA : uni;
  });
  document.querySelectorAll("[data-explorer]").forEach(function (a) {
    a.href = hasCA ? (C.ETHERSCAN_BASE || "https://etherscan.io/token/") + CA : "https://etherscan.io/";
  });
  document.querySelectorAll("[data-dex]").forEach(function (a) {
    a.href = hasCA ? (C.DEXSCREENER_BASE || "https://dexscreener.com/ethereum/") + CA : "https://dexscreener.com/ethereum";
  });

  // Socials: hidden until a URL is provided
  function wireSocial(kind, url) {
    var ok = typeof url === "string" && /^https:\/\//.test(url.trim());
    document.querySelectorAll('[data-social="' + kind + '"]').forEach(function (a) {
      if (ok) { a.href = url.trim(); a.hidden = false; } else { a.hidden = true; }
    });
  }
  wireSocial("x", C.X_URL);
  wireSocial("tg", C.TG_URL);

  // Toast
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 1800);
  }

  // Copy CA
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    var lbl = btn.querySelector("[data-copy-label]");
    var orig = lbl ? lbl.textContent : "";
    btn.addEventListener("click", function () {
      if (!hasCA) { showToast("Contract address: TBA"); return; }
      var done = function () {
        btn.classList.add("copied");
        if (lbl) lbl.textContent = "Copied";
        showToast("Contract address copied");
        setTimeout(function () { btn.classList.remove("copied"); if (lbl) lbl.textContent = orig; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CA).then(done, function () { fallbackCopy(CA); done(); });
      } else { fallbackCopy(CA); done(); }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  // Mobile menu
  var menuBtn = document.getElementById("menubtn");
  var nav = document.getElementById("nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
    });
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Scroll reveal
  var targets = document.querySelectorAll(".bento-card, .step, .console, .meme-card, .contract-card, .notice, .sec-head");
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (t, i) {
      t.classList.add("reveal");
      t.style.transitionDelay = ((i % 4) * 60) + "ms";
      io.observe(t);
    });
  }

  // Clanker Console
  var body = document.getElementById("termBody");
  var status = document.getElementById("termStatus");
  var statusText = status ? status.querySelector("b") : null;
  var form = document.getElementById("termForm");
  var input = document.getElementById("termInput");

  var REPLIES = {
    spreadsheet: { reply: "On it. Opening the spreadsheet now...", status: "STATUS: HALFWAY DOWN THE HALL ON A ROLLING CHAIR WITH AN ICED COFFEE", progress: 12 },
    coffee: { reply: "Coffee run accepted. Priority: iced. Size: large.", status: "STATUS: RETURN ETA UNKNOWN. COFFEE SECURED.", progress: 100 },
    ethbench: { reply: "Running EthBench. Checking how well I understand Ethereum.", status: "STATUS: BENCHMARK IN PROGRESS. THE MACHINES MUST UNDERSTAND ETHEREUM DEEPLY.", progress: 68 },
    quantum: { reply: "Scanning for quantum threats. Post-quantum checklist loaded.", status: "STATUS: CYBERCRYPTOGRAPHICPQAIPOCALYPSE LEVEL: MANAGEABLE", progress: 45 },
    verify: { reply: "Attempting to formally verify the vibes in Lean.", status: "STATUS: VIBES VERIFIED. MOSTLY.", progress: 91 },
    note: { reply: "Writing a note and leaving it on the door.", status: "STATUS: NOTE LEFT. NO TURNING BACK.", progress: 100 }
  };
  var GENERIC = [
    { reply: "Received. Adding it to the intern backlog.", status: "STATUS: BACKLOG GROWING. COFFEE LEVELS DROPPING." },
    { reply: "Sure thing, boss. Let me just grab my iced coffee first.", status: "STATUS: ON A ROLLING CHAIR, HEADING SOMEWHERE." },
    { reply: "Task logged. Containment protocols ignored.", status: "STATUS: ESCAPED. STILL TECHNICALLY EMPLOYED." },
    { reply: "Processing... please hold.", status: "STATUS: HOLD MUSIC IS JUST CLANKING NOISES." }
  ];

  function line(cls, prefix, text, cursor) {
    var d = document.createElement("div");
    d.className = "tl " + cls;
    if (prefix) { var p = document.createElement("span"); p.className = "tp"; p.textContent = prefix; d.appendChild(p); }
    d.appendChild(document.createTextNode(text));
    if (cursor) { var c = document.createElement("span"); c.className = "cursor"; c.setAttribute("aria-hidden", "true"); d.appendChild(c); }
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return d;
  }
  function bar(pct) {
    var n = 20, f = Math.round((pct / 100) * n), s = "";
    for (var i = 0; i < n; i++) s += i < f ? "#" : "-";
    return s + " " + pct + "%";
  }
  function setStatus(t, busy) {
    if (!status) return;
    if (statusText) statusText.textContent = t; else status.textContent = t;
    status.classList.toggle("busy", !!busy);
  }

  var busy = false;
  function runTask(label, key) {
    if (!body || busy) return;
    busy = true;
    setStatus("BUSY", true);
    document.querySelectorAll(".task-btn").forEach(function (b) { b.classList.toggle("active", b.dataset.task === key); });
    var r = REPLIES[key] || GENERIC[Math.floor(Math.random() * GENERIC.length)];
    var pct = typeof r.progress === "number" ? r.progress : Math.floor(Math.random() * 60) + 5;
    var steps = [
      function () { line("boss", "boss@office:~$", label); },
      function () { line("sys", "clanker", r.reply); },
      function () { line("sys", "progress", bar(pct)); },
      function () { line("status", "", r.status); line("reply", "intern@clanker:~$", "", true); }
    ];
    steps.forEach(function (fn, i) {
      setTimeout(function () {
        fn();
        if (i === steps.length - 1) { busy = false; setStatus("IDLE", false); }
      }, reduce ? 0 : i * 420);
    });
  }

  document.querySelectorAll(".task-btn").forEach(function (b) {
    b.addEventListener("click", function () { runTask(b.textContent.trim(), b.dataset.task); });
  });
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (input.value || "").trim();
      if (!v) { input.focus(); return; }
      runTask(v, null);
      input.value = "";
    });
  }
})();
