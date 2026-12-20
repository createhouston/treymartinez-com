/* treymartinez.com free-resources funnel
   - Video slots: any .vslot[data-video-src]. Leave data-video-src="" until the video is hosted,
     then paste the URL (YouTube, Vimeo, Loom, Wistia or a direct .mp4) into that attribute.
   - Opt-in modal on the LEAK / REVIVE / SKILLS download buttons, qualification split:
       $50K+/mo  -> /confirmed/?asset=...
       Under $50K/mo -> /thank-you/?asset=...
   - Confirmation pages read ?asset=leak|revive|skills and show the matching download. */

/* ===== GHL inbound webhook (one-line hook) =====
   Paste the GoHighLevel inbound webhook URL between the quotes to send each opt-in to GHL.
   Leave it empty and the funnel still works: the visitor is routed straight to their download. */
var GHL_WEBHOOK_URL = "";

(function () {
  "use strict";

  var ASSETS = {
    leak: {
      key: "leak", kw: "LEAK", title: "The Lead-Leak Self-Audit", kind: "Checklist · Keyword LEAK",
      thumb: "../assets/media/card-leak-3d-bold.webp",
      blurb: "Yes/no questions that show where your leads and estimates are leaking before you spend another dollar on ads.",
      downloads: [{ label: "Download the audit (PDF)", href: "../assets/downloads/lead-leak-self-audit.pdf", file: "Lead-Leak-Self-Audit.pdf" }]
    },
    revive: {
      key: "revive", kw: "REVIVE", title: "Old Estimates Revival Playbook", kind: "Playbook · Keyword REVIVE",
      thumb: "../assets/media/card-revive-3d-bold.webp",
      blurb: "Restart conversations with homeowners who got your estimate and went quiet. Includes the Bonus Revenue OS Snapshot.",
      downloads: [
        { label: "Download the playbook (PDF)", href: "../assets/downloads/old-estimates-revival-playbook.pdf", file: "Old-Estimates-Revival-Playbook.pdf" },
        { label: "Bonus: Revenue OS Snapshot", href: "https://affiliates.gohighlevel.com/?fp_ref=fitterdocs74&share=UAKhAaMtqiyqNJVUr5lp", external: true, ghost: true }
      ]
    },
    vsl: {
      key: "vsl", kw: "", title: "Your Free Resources", kind: "LEAK · REVIVE · SKILLS",
      thumb: "../assets/media/hero-bundle-3d-bold.webp",
      blurb: "While you wait for the call, grab the free tools: the Lead-Leak Self-Audit, the Old Estimates Revival Playbook, and the Home-Service AI Skills Pack.",
      downloads: [{ label: "See all free resources", href: "../free-resources/" }]
    },
    skills: {
      key: "skills", kw: "SKILLS", title: "Home-Service AI Skills Pack", kind: "5 runnable AI skills · Keyword SKILLS",
      thumb: "../assets/media/card-skills-3d-bold.webp",
      blurb: "Five real skills your AI assistant can run, plus the Quick-Start guide and the public GitHub repo.",
      downloads: [
        { label: "Download the Quick-Start (PDF)", href: "../assets/downloads/home-service-ai-skills-quickstart.pdf", file: "Home-Service-AI-Skills-Quick-Start.pdf" },
        { label: "Download the skills (ZIP)", href: "../assets/downloads/home-service-ai-skills.zip", file: "home-service-ai-skills.zip", ghost: true },
        { label: "Open the GitHub repo", href: "https://github.com/createhouston/home-service-ai-skills", external: true, ghost: true }
      ]
    }
  };

  var TRACK_KEYS = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","utm_id",
    "campaign_id","adset_id","ad_id","campaign_name","adset_name","ad_name",
    "fbc_id","h_ad_id","fbclid","gclid","exp"];
  var HIDDEN = TRACK_KEYS.concat(["fbc","fbp","landing_page_url","referrer"]); // 21 hidden fields
  var STORE = "create_attr_v1";

  function cookie(n){ var m = document.cookie.match(new RegExp("(?:^|;\\s*)" + n + "=([^;]*)")); return m ? decodeURIComponent(m[1]) : ""; }
  function load(){ try { return JSON.parse(localStorage.getItem(STORE) || "{}"); } catch (e) { return {}; } }
  function save(o){ try { localStorage.setItem(STORE, JSON.stringify(o)); } catch (e) {} }

  /* ---- attribution persistence (CREATE tracking spec) ---- */
  var saved = load(), qs = new URLSearchParams(location.search), fresh = false;
  TRACK_KEYS.forEach(function (k) { var v = qs.get(k); if (v) { saved[k] = v; fresh = true; } });
  if (!saved.landing_page_url || (fresh && !saved._ft)) { saved.landing_page_url = location.href; saved.referrer = document.referrer || ""; saved._ft = 1; }
  save(saved);

  function attribution() {
    var o = {};
    TRACK_KEYS.forEach(function (k) { o[k] = saved[k] || ""; });
    o.fbc = cookie("_fbc") || (saved.fbclid ? "fb.1." + Date.now() + "." + saved.fbclid : "");
    o.fbp = cookie("_fbp");
    o.landing_page_url = saved.landing_page_url || "";
    o.referrer = saved.referrer || "";
    return o;
  }

  function decorate(u) {
    TRACK_KEYS.forEach(function (k) { if (saved[k] && !u.searchParams.get(k)) u.searchParams.set(k, saved[k]); });
    return u;
  }
  function decorateLinks() {
    var host = location.hostname.replace(/^www\./, "");
    document.querySelectorAll("a[href]").forEach(function (a) {
      if (a.hasAttribute("download") || a.hasAttribute("data-share")) return;
      var u; try { u = new URL(a.href, location.href); } catch (e) { return; }
      if (u.hostname.replace(/^www\./, "") !== host && !/leadconnectorhq|msgsndr|iclosed/.test(u.hostname)) return;
      a.href = decorate(u).toString();
    });
    document.querySelectorAll("iframe[data-booking]").forEach(function (f) {
      var u = new URL(f.getAttribute("data-src") || f.src, location.href);
      var next = decorate(u).toString();
      if (f.src !== next) f.src = next;
    });
  }
  function restoreQuery() {
    if (location.search) return;
    var p = new URLSearchParams();
    TRACK_KEYS.forEach(function (k) { if (saved[k]) p.set(k, saved[k]); });
    if (p.toString()) try { history.replaceState(history.state, "", location.pathname + "?" + p.toString() + location.hash); } catch (e) {}
  }
  function runTracking() { restoreQuery(); decorateLinks(); }

  /* ---- video slots ---- */
  function embedFor(src) {
    var u; try { u = new URL(src, location.href); } catch (e) { return null; }
    var h = u.hostname.replace(/^www\./, ""), m;
    if (/youtube\.com|youtu\.be|youtube-nocookie\.com/.test(h)) {
      var id = h === "youtu.be" ? u.pathname.slice(1) : (u.searchParams.get("v") || ((m = u.pathname.match(/\/(?:embed|shorts)\/([\w-]+)/)) && m[1]));
      if (id) return { type: "iframe", src: "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0&playsinline=1" };
    }
    if (/vimeo\.com/.test(h)) { m = u.pathname.match(/(\d+)/); if (m) return { type: "iframe", src: "https://player.vimeo.com/video/" + m[1] + "?autoplay=1" }; }
    if (/loom\.com/.test(h)) { m = u.pathname.match(/\/(?:share|embed)\/([\w]+)/); if (m) return { type: "iframe", src: "https://www.loom.com/embed/" + m[1] + "?autoplay=1" }; }
    if (/wistia\./.test(h)) { m = u.pathname.match(/\/(?:medias|iframe)\/([\w]+)/); if (m) return { type: "iframe", src: "https://fast.wistia.net/embed/iframe/" + m[1] + "?autoPlay=true" }; }
    if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(u.pathname) || u.hostname === location.hostname) return { type: "video", src: u.toString() };
    return { type: "iframe", src: u.toString() };
  }

  function initSlots() {
    document.querySelectorAll(".vslot").forEach(function (slot) {
      var btn = slot.querySelector(".vslot-poster");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var src = (slot.getAttribute("data-video-src") || "").trim();
        var frame = slot.querySelector(".vslot-frame");
        if (!src) {
          slot.classList.add("is-waiting");
          var note = slot.querySelector(".vslot-note");
          return;
        }
        var e = embedFor(src);
        if (!e || !frame) return;
        frame.innerHTML = "";
        if (e.type === "video") {
          var v = document.createElement("video");
          v.src = e.src; v.controls = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", "");
          frame.appendChild(v);
        } else {
          var f = document.createElement("iframe");
          f.src = e.src; f.title = slot.getAttribute("data-video-title") || "Video";
          f.allow = "autoplay; fullscreen; picture-in-picture; encrypted-media"; f.allowFullscreen = true;
          frame.appendChild(f);
        }
        slot.classList.add("is-playing");
      });
    });
  }

  /* ---- opt-in modal ---- */
  var ICO_DL = '<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12"/><path d="M6 11l6 6 6-6"/><path d="M5 20h14"/></svg></span>';
  var ICO_GO = '<span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg></span>';
  var modal, lastFocus, currentAsset = "leak";

  function buildModal() {
    modal = document.createElement("div");
    modal.className = "fm-overlay";
    modal.hidden = true;
    modal.innerHTML =
      '<div class="fm" role="dialog" aria-modal="true" aria-labelledby="fm-title">' +
        '<button class="fm-close" type="button" aria-label="Close">&times;</button>' +
        '<div class="fm-progress" aria-hidden="true"><span style="width:82%"></span></div>' +
        '<p class="fm-step">Step 2 of 2: Where should we send your copy?</p>' +
        '<div class="fm-res"><img id="fm-thumb" src="" alt=""><div><span class="fm-kind" id="fm-kind"></span><h2 id="fm-title"></h2></div></div>' +
        '<form class="fm-form" id="fm-form" novalidate>' +
          '<input type="hidden" name="asset" value="">' +
          '<div class="fm-row"><label>First name<input name="first_name" type="text" autocomplete="given-name" required placeholder="First name"></label>' +
          '<label>Email<input name="email" type="email" autocomplete="email" required placeholder="you@company.com"></label></div>' +
          '<label>Phone <span class="fm-opt">(optional)</span><input name="phone" type="tel" autocomplete="tel" placeholder="(555) 555-5555"></label>' +
          '<label>Monthly revenue<select name="monthly_revenue" required><option value="">Select your monthly revenue</option>' +
            '<option value="under_50k">Under $50K/mo</option><option value="50k_150k">$50K–$150K/mo</option>' +
            '<option value="150k_500k">$150K–$500K/mo</option><option value="500k_plus">$500K+/mo</option></select></label>' +
          '<label>Primary trade<select name="primary_trade" required><option value="">Select your trade</option>' +
            '<option>Roofing</option><option>HVAC</option><option>Plumbing</option><option>Electrical</option>' +
            '<option>Remodeling / Restoration</option><option>Other Home Service</option></select></label>' +
          '<p class="fm-err" id="fm-err" hidden></p>' +
          '<button class="btn fm-submit" type="submit">Send me my copy ' + ICO_DL + '</button>' +
          '<p class="fm-consent">By submitting, you agree to receive your free resource and occasional emails from Trey Martinez. Unsubscribe anytime.</p>' +
        '</form>' +
      '</div>';
    document.body.appendChild(modal);

    var form = modal.querySelector("#fm-form");
    HIDDEN.forEach(function (k) { var i = document.createElement("input"); i.type = "hidden"; i.name = k; form.appendChild(i); });

    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    modal.querySelector(".fm-close").addEventListener("click", closeModal);
    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") closeModal();
      if (e.key === "Tab") {
        var f = modal.querySelectorAll('button, input:not([type=hidden]), select, a[href]');
        f = Array.prototype.filter.call(f, function (el) { return !el.disabled && el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    form.addEventListener("submit", onSubmit);
  }

  function openModal(key, trigger) {
    if (!modal) buildModal();
    var a = ASSETS[key] || ASSETS.leak;
    currentAsset = a.key;
    lastFocus = trigger || document.activeElement;
    modal.querySelector("#fm-thumb").src = a.thumb;
    modal.querySelector("#fm-thumb").alt = a.title;
    modal.querySelector("#fm-kind").textContent = a.kind;
    modal.querySelector("#fm-title").textContent = a.title;
    modal.querySelector(".fm-step").textContent = a.key === "vsl" ? "Step 2 of 2: Where should we send your Blueprint details?" : "Step 2 of 2: Where should we send your copy?";
    modal.querySelector(".fm-submit").innerHTML = (a.key === "vsl" ? "Get my Revenue Growth Blueprint " : "Send me my copy ") + ICO_DL;
    modal.querySelector(".fm-res").hidden = a.key === "vsl";
    var form = modal.querySelector("#fm-form");
    form.querySelector('[name="asset"]').value = a.key;
    var at = attribution();
    HIDDEN.forEach(function (k) { form.querySelector('[name="' + k + '"]').value = at[k] || ""; });
    modal.querySelector("#fm-err").hidden = true;
    modal.hidden = false;
    document.documentElement.classList.add("fm-open");
    setTimeout(function () { form.querySelector('[name="first_name"]').focus(); }, 30);
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.documentElement.classList.remove("fm-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function onSubmit(e) {
    e.preventDefault();
    var form = e.target, err = modal.querySelector("#fm-err");
    var get = function (n) { return (form.querySelector('[name="' + n + '"]').value || "").trim(); };
    var data = {
      first_name: get("first_name"), email: get("email"), phone: get("phone"),
      monthly_revenue: get("monthly_revenue"), primary_trade: get("primary_trade"), asset: currentAsset
    };
    var msg = "";
    if (!data.first_name) msg = "Please enter your first name.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) msg = "Please enter a valid email.";
    else if (!data.monthly_revenue) msg = "Please select your monthly revenue.";
    else if (!data.primary_trade) msg = "Please select your primary trade.";
    if (msg) { err.textContent = msg; err.hidden = false; return; }
    err.hidden = true;

    var payload = Object.assign({}, data, attribution(), { page_url: location.href, submitted_at: new Date().toISOString() });
    payload.qualified = data.monthly_revenue !== "under_50k";
    if (GHL_WEBHOOK_URL) {
      try {
        var body = JSON.stringify(payload);
        if (!(navigator.sendBeacon && navigator.sendBeacon(GHL_WEBHOOK_URL, new Blob([body], { type: "application/json" })))) {
          fetch(GHL_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true, mode: "no-cors" }).catch(function () {});
        }
      } catch (x) {}
    }
    try { sessionStorage.setItem("tm_freebie_asset", currentAsset); localStorage.setItem("tm_lead_first_name", data.first_name); } catch (x) {}

    var base = new URL(payload.qualified ? "../confirmed/" : "../thank-you/", location.href);
    var p = new URLSearchParams(location.search);
    TRACK_KEYS.forEach(function (k) { if (saved[k] && !p.get(k)) p.set(k, saved[k]); });
    p.set("asset", currentAsset);
    base.search = p.toString();
    var btn = form.querySelector(".fm-submit"); btn.disabled = true;
    setTimeout(function () { location.href = base.toString(); }, GHL_WEBHOOK_URL ? 250 : 0);
  }

  function initTriggers() {
    var map = [
      ['#leak .cta a[href*="lead-leak-self-audit"]', "leak"],
      ['#revive .cta a[href*="old-estimates-revival-playbook"]', "revive"],
      ['#skills .cta a[href*="home-service-ai-skills"]', "skills"]
    ];
    document.querySelectorAll("[data-vsl-optin]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        openModal("vsl", a);
      });
    });
    map.forEach(function (pair) {
      document.querySelectorAll(pair[0]).forEach(function (a) {
        a.setAttribute("data-optin", pair[1]);
        a.removeAttribute("download");
        a.addEventListener("click", function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
          e.preventDefault();
          openModal(pair[1], a);
        });
      });
    });
  }

  /* ---- confirmation pages ---- */
  function initConfirm() {
    var page = document.body.getAttribute("data-confirm-page");
    if (!page) return;
    var key = (new URLSearchParams(location.search).get("asset") || "").toLowerCase();
    if (!ASSETS[key]) { try { key = sessionStorage.getItem("tm_freebie_asset") || ""; } catch (e) {} }
    if (!ASSETS[key]) key = "leak";
    document.body.setAttribute("data-asset", key);
    document.querySelectorAll("[data-vsl-only]").forEach(function (el) { el.hidden = key !== "vsl"; });
    document.querySelectorAll("[data-freebie-only]").forEach(function (el) { el.hidden = key === "vsl"; });
    var a = ASSETS[key];
    document.querySelectorAll("[data-asset-title]").forEach(function (el) { el.textContent = a.title; });
    document.querySelectorAll("[data-asset-kind]").forEach(function (el) { el.textContent = a.kind; });
    document.querySelectorAll("[data-asset-blurb]").forEach(function (el) { el.textContent = a.blurb; });
    document.querySelectorAll("[data-asset-thumb]").forEach(function (el) { el.src = a.thumb; el.alt = a.title + " preview"; });
    var box = document.querySelector("[data-asset-downloads]");
    if (box) {
      box.innerHTML = "";
      a.downloads.forEach(function (d) {
        var l = document.createElement("a");
        l.className = "btn" + (d.ghost ? " ghost" : "");
        l.href = d.href;
        if (d.file) l.setAttribute("download", d.file);
        if (d.external) { l.target = "_blank"; l.rel = "noopener"; }
        l.innerHTML = d.label + " " + (d.file ? ICO_DL : ICO_GO);
        box.appendChild(l);
      });
    }
    var name = ""; try { name = localStorage.getItem("tm_lead_first_name") || ""; } catch (e) {}
    if (name) document.querySelectorAll("[data-first-name]").forEach(function (el) { el.textContent = ", " + name; });
    document.title = "Your copy: " + a.title + " | Trey Martinez";

    var share = document.querySelector("[data-share]");
    if (share) {
      var clean = location.origin + location.pathname.replace(/\/(confirmed|thank-you)\/$/, "/free-resources/");
      share.setAttribute("data-clean", clean);
      var input = document.querySelector("[data-share-url]");
      if (input) input.value = clean.replace(/^https?:\/\//, "");
      share.addEventListener("click", function () {
        var done = function () { share.textContent = "Link copied"; setTimeout(function () { share.textContent = "Copy link"; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(clean).then(done, done); else done();
      });
    }
  }

  function init() { initSlots(); initTriggers(); initConfirm(); runTracking(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.addEventListener("load", runTracking);
})();
