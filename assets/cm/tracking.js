/* CREATE Marketing — Site-Wide Tracking, Attribution Persistence & VSL Qualification Funnel
 * Standard: Acquisition.com 21-field URL parameter persistence + Qualified-Only Meta Pixel / CAPI loop
 * Real GA4 installed: G-62YNGCNGZN (Property 495895733, createmarketing.io)
 * Meta Pixel ID & CAPI Webhook: leave empty until supplied by Trey / Hayes; zero fake IDs fire.
 */
(function () {
  "use strict";

  var CFG = Object.assign({
    ga4Id: "G-62YNGCNGZN",
    metaPixelId: "30322206404136143",          // Paste real Meta Pixel ID when ready
    capiWebhookUrl: "",       // Paste GHL / Meta CAPI webhook URL when ready
    ghlFormWebhookUrl: "https://services.leadconnectorhq.com/hooks/ld6BicWk0AlzpUqnUBla/webhook-trigger/c3729dd2-1d9a-4f36-bcdc-ea4ba7943616",    // GHL inbound webhook for modal application submissions
    storageKey: "create_attr_v1",
    sessionAppKey: "create_app_v1"
  }, window.CREATE_TRACKING_CONFIG || {});

  var ATTR_KEYS = [
    "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "utm_id",
    "campaign_id", "adset_id", "ad_id", "campaign_name", "adset_name", "ad_name",
    "fbc_id", "h_ad_id", "fbclid", "fbc", "fbp", "gclid",
    "exp", "landing_page_url", "referrer", "segment"
  ];

  // QA / preview guard: never train Meta ad account on localhost or ?qa=1 traffic
  var host = (window.location.hostname || "").toLowerCase();
  var urlParams = new URLSearchParams(window.location.search || "");
  var IS_QA = host === "localhost" || host === "127.0.0.1" || host.endsWith(".local") || urlParams.get("qa") === "1";

  function getCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/([.$?*|{}()\[\]\\/+^])/g, "\\$1") + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  function setCookie(name, val, days) {
    if (!val) return;
    var d = new Date();
    d.setTime(d.getTime() + (days || 90) * 86400000);
    document.cookie = name + "=" + encodeURIComponent(val) + "; expires=" + d.toUTCString() + "; path=/; SameSite=Lax";
  }

  function loadStore() {
    try {
      return JSON.parse(localStorage.getItem(CFG.storageKey) || "{}");
    } catch (_) {
      return {};
    }
  }

  function saveStore(obj) {
    try {
      localStorage.setItem(CFG.storageKey, JSON.stringify(obj));
    } catch (_) {}
  }

  // 1. Capture & persist all 21 SOP attribution parameters + segment
  var store = loadStore();
  var updated = false;
  ATTR_KEYS.forEach(function (k) {
    var v = urlParams.get(k);
    if (v) {
      store[k] = v;
      setCookie("cm_" + k, v, 90);
      updated = true;
    }
  });

  if (!store.landing_page_url) {
    store.landing_page_url = window.location.href;
    updated = true;
  }
  if (!store.referrer && document.referrer) {
    store.referrer = document.referrer;
    updated = true;
  }

  // Build _fbc from fbclid if missing; read _fbp cookie if present
  var fbcCookie = getCookie("_fbc");
  if (fbcCookie) {
    store.fbc = fbcCookie;
  } else if (store.fbclid && !store.fbc) {
    store.fbc = "fb.1." + Math.floor(Date.now() / 1000) + "." + store.fbclid;
    setCookie("_fbc", store.fbc, 90);
    updated = true;
  }
  var fbpCookie = getCookie("_fbp");
  if (fbpCookie && store.fbp !== fbpCookie) {
    store.fbp = fbpCookie;
    updated = true;
  }
  if (updated) saveStore(store);

  // Restore query string via history.replaceState if stripped on internal navigation
  if (!window.location.search && Object.keys(store).length > 0) {
    var restored = new URLSearchParams();
    ATTR_KEYS.forEach(function (k) {
      if (k !== "landing_page_url" && k !== "referrer" && k !== "fbc" && k !== "fbp" && store[k]) {
        restored.set(k, store[k]);
      }
    });
    if (restored.toString() && window.history && window.history.replaceState) {
      try {
        window.history.replaceState(null, "", window.location.pathname + "?" + restored.toString() + window.location.hash);
      } catch (_) {}
    }
  }

  // 2. Populate hidden attribution fields on native & late-rendering GHL forms
  function fillHiddenFields(root) {
    var scope = root || document;
    ATTR_KEYS.forEach(function (k) {
      var val = store[k] || "";
      if (!val) return;
      var inputs = scope.querySelectorAll('input[name="' + k + '"], input[data-attr-key="' + k + '"]');
      inputs.forEach(function (el) {
        if (el.value !== val) {
          el.value = val;
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
    });
  }

  // 3. Decorate same-site links and GHL booking calendar iframes with stored parameters
  function buildQueryString() {
    var q = new URLSearchParams(window.location.search || "");
    ATTR_KEYS.forEach(function (k) {
      if (k !== "landing_page_url" && k !== "referrer" && k !== "fbc" && k !== "fbp" && store[k] && !q.has(k)) {
        q.set(k, store[k]);
      }
    });
    var s = q.toString();
    return s ? "?" + s : "";
  }

  function decorateLinksAndIframes() {
    var qs = buildQueryString();
    if (!qs) return;
    document.querySelectorAll("iframe[data-decorate-utm], iframe[src*='brand.createmarketing.io'], iframe[src*='leadconnectorhq.com']").forEach(function (fr) {
      if (fr.dataset.utmDecorated) return;
      try {
        var u = new URL(fr.src);
        var q = new URLSearchParams(qs.slice(1));
        q.forEach(function (v, k) {
          if (!u.searchParams.has(k)) u.searchParams.set(k, v);
        });
        fr.src = u.toString();
        fr.dataset.utmDecorated = "1";
      } catch (_) {}
    });
  }

  // 4. Optional Meta Pixel bootstrap (ONLY when real metaPixelId is configured & not QA)
  if (CFG.metaPixelId && !IS_QA && !window.fbq) {
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("init", CFG.metaPixelId);
    window.fbq("track", "PageView");
  }

  function genEventId(name) {
    return "cm_" + name.toLowerCase() + "_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  }

  var STANDARD_META = {
    PageView: true, ViewContent: true, Lead: true, Schedule: true, CompleteRegistration: true
  };

  function trackEvent(eventName, payload) {
    var body = document.body;
    // HARD GUARD: /unqualified must NEVER fire QualifiedLead, Schedule, or QualifiedSchedule
    if (body && body.dataset.funnelConversion === "none" && /Qualified|Schedule/i.test(eventName)) {
      return;
    }
    var eventId = (payload && payload.event_id) || genEventId(eventName);
    var enriched = Object.assign({}, store, payload || {}, { event_id: eventId, qa: IS_QA });

    // GA4
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, enriched);
    }

    // Meta Pixel (if configured and not QA)
    if (!IS_QA && typeof window.fbq === "function") {
      if (STANDARD_META[eventName]) {
        window.fbq("track", eventName, enriched, { eventID: eventId });
      } else {
        window.fbq("trackCustom", eventName, enriched, { eventID: eventId });
      }
    }

    // Meta CAPI webhook hook (if configured and not QA)
    if (!IS_QA && CFG.capiWebhookUrl && navigator.sendBeacon) {
      try {
        var capiPayload = JSON.stringify({
          event_name: eventName,
          event_id: eventId,
          event_time: Math.floor(Date.now() / 1000),
          event_source_url: window.location.href,
          attribution: store,
          custom_data: payload || {}
        });
        navigator.sendBeacon(CFG.capiWebhookUrl, new Blob([capiPayload], { type: "application/json" }));
      } catch (_) {}
    }
  }

  window.CreateTracking = {
    config: CFG,
    getAttribution: function () { return Object.assign({}, store); },
    track: trackEvent,
    buildQueryString: buildQueryString,
    isQA: IS_QA
  };

  // 5. Segment-specific eyebrow swap (?segment=roofing | hvac | clinics)
  var SEGMENTS = {
    roofing: "For Established Roofing Companies",
    hvac: "For Established HVAC, Plumbing & Home-Service Companies",
    clinics: "For Clinics & Appointment-Based Practices"
  };

  function applySegment() {
    var seg = (store.segment || "").toLowerCase();
    var el = document.querySelector("[data-segment-eyebrow]");
    if (el && SEGMENTS[seg]) {
      el.textContent = SEGMENTS[seg];
    }
  }

  // 6. VSL & Pre-Call Video Player + Watch-Time Milestones (25 / 50 / 75 / 90%)
  function initVideoSlots() {
    document.querySelectorAll("[data-video-slot]").forEach(function (slot) {
      var kind = slot.getAttribute("data-video-slot") || "vsl";
      var overlay = slot.querySelector("[data-unmute-btn]");
      var video = slot.querySelector("video");
      var fired = {};

      function fireMilestone(pct) {
        if (fired[pct]) return;
        fired[pct] = true;
        trackEvent(kind + "_watch_" + pct, { video_kind: kind, percent_watched: pct });
      }

      if (overlay) {
        overlay.addEventListener("click", function () {
          slot.classList.add("is-playing");
          overlay.setAttribute("aria-pressed", "true");
          trackEvent("ViewContent", { content_name: kind + "_video_play", video_kind: kind });
          if (video) {
            video.muted = false;
            video.play().catch(function () {});
          }
        });
      }

      if (video) {
        video.addEventListener("timeupdate", function () {
          if (!video.duration || !isFinite(video.duration)) return;
          var pct = (video.currentTime / video.duration) * 100;
          [25, 50, 75, 90].forEach(function (m) { if (pct >= m) fireMilestone(m); });
        });
      }
    });
  }

  // 7. Qualifying Modal Open / Close
  function initModal() {
    var modal = document.getElementById("apply-modal");
    if (!modal) return;
    var dialog = modal.querySelector(".modal-panel");

    function openModal(e) {
      if (e) e.preventDefault();
      modal.hidden = false;
      document.body.classList.add("modal-open");
      fillHiddenFields(modal);
      trackEvent("apply_modal_open", { page: window.location.pathname });
      var firstInput = modal.querySelector("input[type='text'], input[type='email']");
      if (firstInput) setTimeout(function () { firstInput.focus(); }, 40);
    }

    function closeModal() {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
    }

    document.querySelectorAll("[data-open-apply]").forEach(function (btn) {
      btn.addEventListener("click", openModal);
    });
    modal.querySelectorAll("[data-close-apply]").forEach(function (btn) {
      btn.addEventListener("click", closeModal);
    });
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });

    // Auto-open modal if ?open=apply is passed (useful for direct links & QA)
    if (urlParams.get("open") === "apply") {
      openModal();
    }
  }

  // 8. Qualification Logic & Form Submission
  var QUALIFIED_BIZ = {
    "Roofing": true,
    "HVAC / Plumbing / Electrical": true,
    "Clinic / Med Spa / Healthcare": true,
    "Other Local Service Business": true
  };
  var QUALIFIED_REV = {
    "$50K - $150K / mo": true,
    "$150K - $350K / mo": true,
    "$350K+ / mo": true
  };
  var QUALIFIED_LEADS = {
    "20 - 50 / mo": true,
    "50 - 150 / mo": true,
    "150+ / mo": true
  };
  var QUALIFIED_ROLE = {
    "Owner / Founder / Partner": true,
    "General Manager / Director": true
  };
  var QUALIFIED_TIMELINE = {
    "Ready In The Next 14 Days": true,
    "Within 30 Days": true
  };

  function isQualified(data) {
    return Boolean(
      QUALIFIED_BIZ[data.business_type] &&
      QUALIFIED_REV[data.monthly_revenue] &&
      QUALIFIED_LEADS[data.monthly_leads] &&
      QUALIFIED_ROLE[data.decision_role] &&
      QUALIFIED_TIMELINE[data.timeline]
    );
  }

  // POST JSON to the GHL inbound webhook.
  // fetch() with application/json performs the CORS preflight (GHL answers OPTIONS with
  // access-control-allow-origin: * and allows POST + content-type); keepalive lets it finish
  // after the redirect to /confirmed or /unqualified. sendBeacon cannot preflight, so an
  // application/json beacon is dropped cross-origin; it is only a text/plain fallback.
  function postGhlWebhook(url, payload) {
    var body = JSON.stringify(payload);
    if (typeof window.fetch === "function") {
      try {
        window.fetch(url, {
          method: "POST",
          mode: "cors",
          headers: { "Content-Type": "application/json" },
          body: body,
          keepalive: true
        }).catch(function () {});
        return;
      } catch (_) {}
    }
    if (navigator.sendBeacon) {
      try {
        navigator.sendBeacon(url, new Blob([body], { type: "text/plain;charset=UTF-8" }));
      } catch (_) {}
    }
  }

  function initApplyForms() {
    document.querySelectorAll("form[data-qualify-form]").forEach(function (form) {
      fillHiddenFields(form);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var errBox = form.querySelector("[data-form-error]");
        if (errBox) errBox.textContent = "";

        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        var fd = new FormData(form);
        var payload = {};
        fd.forEach(function (v, k) { payload[k] = String(v).trim(); });
        var qualified = isQualified(payload);
        var tier = qualified ? "qualified" : "unqualified";
        payload.qualification_tier = tier;
        payload.submitted_at = new Date().toISOString();

        // rgb_ aliases: the GHL inbound webhook workflow maps these prefixed keys.
        payload.rgb_business_type = payload.business_type || "";
        payload.rgb_monthly_revenue = payload.monthly_revenue || "";
        payload.rgb_monthly_leads = payload.monthly_leads || "";
        payload.rgb_decision_role = payload.decision_role || "";
        payload.rgb_timeline = payload.timeline || "";
        payload.rgb_qualification_status = tier;   // "qualified" or "unqualified"
        payload.rgb_submitted_at = payload.submitted_at;

        try {
          sessionStorage.setItem(CFG.sessionAppKey, JSON.stringify({
            first_name: payload.first_name || "",
            company: payload.company || "",
            business_type: payload.business_type || "",
            tier: tier,
            fired_confirmed: false
          }));
        } catch (_) {}

        // Fire Lead event for every application; QualifiedLead fires ONLY on /confirmed
        trackEvent("Lead", {
          qualification_tier: tier,
          business_type: payload.business_type,
          monthly_revenue: payload.monthly_revenue
        });

        // Optional GHL inbound webhook post (non-blocking)
        if (CFG.ghlFormWebhookUrl) {
          postGhlWebhook(CFG.ghlFormWebhookUrl, payload);
        }

        var qs = buildQueryString();
        var dest = qualified ? "/confirmed" : "/unqualified";
        window.location.href = dest + qs;
      });
    });
  }

  // 9. Confirmed Page (/confirmed): QualifiedLead + Schedule / QualifiedSchedule hooks
  function initConfirmedPage() {
    if (!document.body || document.body.dataset.funnelStage !== "confirmed") return;
    var app = null;
    try {
      app = JSON.parse(sessionStorage.getItem(CFG.sessionAppKey) || "null");
    } catch (_) {}

    if (app && app.first_name) {
      var greet = document.querySelector("[data-confirmed-name]");
      if (greet) greet.textContent = app.first_name + ", You Qualify.";
    }

    if (!app || !app.fired_confirmed) {
      trackEvent("QualifiedLead", {
        qualification_tier: "qualified",
        business_type: (app && app.business_type) || store.segment || "local_service"
      });
      if (app) {
        app.fired_confirmed = true;
        try { sessionStorage.setItem(CFG.sessionAppKey, JSON.stringify(app)); } catch (_) {}
      }
    }

    // Listen for GoHighLevel booking widget postMessage completion to fire Schedule + QualifiedSchedule
    window.addEventListener("message", function (ev) {
      if (!ev || !ev.data) return;
      var msg = typeof ev.data === "string" ? ev.data : JSON.stringify(ev.data);
      if (/appointment|booking_confirmed|scheduled|msgsndr.*booked/i.test(msg)) {
        trackEvent("Schedule", { qualification_tier: "qualified" });
        trackEvent("QualifiedSchedule", { qualification_tier: "qualified" });
      }
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    applySegment();
    fillHiddenFields(document);
    decorateLinksAndIframes();
    initVideoSlots();
    initModal();
    initApplyForms();
    initConfirmedPage();

    // Watch for late-rendering GHL forms and re-fill hidden inputs
    if (window.MutationObserver && document.body) {
      var obs = new MutationObserver(function () { fillHiddenFields(document); });
      obs.observe(document.body, { childList: true, subtree: true });
      setTimeout(function () { obs.disconnect(); }, 15000);
    }
  });
})();
