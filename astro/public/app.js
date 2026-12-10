/* Gentle Beam - Unico script condiviso
   Plausible + Google Ads Consent Mode v2 + Banner Cookie + Menu Mobile
   + Validazione form accessibile + MapGate al clic + WhatsApp tucking + Barra Search */
(function () {
  "use strict";

  /* 1. Plausible Analytics (senza cookie, server UE) */
  (function initPlausible() {
    var src = "https://plausible.io/js/pa-ucOIjyM1xVjNoOiM20rqz.js";
    window.plausible = window.plausible || function () {
      (window.plausible.q = window.plausible.q || []).push(arguments);
    };
    window.plausible.init = window.plausible.init || function (i) {
      window.plausible.o = i || {};
    };
    window.plausible.init();
    var s = document.createElement("script");
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  })();

  function goal(name, props) {
    if (window.plausible) {
      window.plausible(name, props ? { props: props } : undefined);
    }
  }

  /* 2. Google Ads Consent Mode v2 base (carica gtag.js SOLO dopo "Accetta") */
  var AW = "AW-18315282135";
  var TEL_CONV = "AW-18315282135/EVi6CNzC1oMdENeNtJ1E";
  var CONSENT_KEY = "gb_ads_consent";

  function loadAds() {
    if (window.__awLoaded) return;
    window.__awLoaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = gtag;
    gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    });
    gtag("consent", "update", {
      ad_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "denied",
    });
    gtag("js", new Date());
    gtag("config", AW);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + AW;
    document.head.appendChild(s);
  }

  function saveConsent(val) {
    try {
      localStorage.setItem(CONSENT_KEY, val);
    } catch (e) {}
  }

  var banner = document.getElementById("cookie-banner");
  var choice = null;
  try {
    choice = localStorage.getItem(CONSENT_KEY);
    localStorage.removeItem("gb_consent");
  } catch (e) {}

  if (choice === "granted") {
    loadAds();
  } else if (choice !== "denied" && banner) {
    banner.classList.add("ccb--show");
  }

  var btnAccept = document.getElementById("cc-accept");
  var btnReject = document.getElementById("cc-reject");
  var btnClose = document.getElementById("cc-close");

  if (btnAccept) {
    btnAccept.addEventListener("click", function () {
      saveConsent("granted");
      if (banner) banner.classList.remove("ccb--show");
      loadAds();
    });
  }

  function rejectCookie() {
    saveConsent("denied");
    if (banner) banner.classList.remove("ccb--show");
  }

  if (btnReject) btnReject.addEventListener("click", rejectCookie);
  if (btnClose) btnClose.addEventListener("click", rejectCookie);

  document.addEventListener("click", function (e) {
    var resetLink = e.target && e.target.closest ? e.target.closest("[data-cc-reset]") : null;
    if (!resetLink) return;
    e.preventDefault();
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch (err) {}
    location.reload();
  });

  /* 3. Eventi Plausible + Conversione telefono Google Ads */
  document.addEventListener(
    "click",
    function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      if (t.closest('a[href*="wa.me"]')) {
        goal("Clic WhatsApp");
        return;
      }
      if (t.closest("#ep-bar a")) {
        goal("Clic barra");
        return;
      }
      if (t.closest('a[href^="tel:"]')) {
        goal("Clic telefono");
        if (window.gtag) {
          window.gtag("event", "conversion", {
            send_to: TEL_CONV,
            transport_type: "beacon",
          });
        }
      }
    },
    true
  );

  if (/\/gentletest\/grazie\/?$/.test(location.pathname)) {
    goal("Lead confermato");
  }

  /* 4. Menu mobile hamburger accessibile */
  var navToggle = document.getElementById("nav-toggle");
  var navMobile = document.getElementById("nav-mobile");
  if (navToggle && navMobile) {
    navToggle.addEventListener("click", function () {
      var expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMobile.classList.toggle("is-open", !expanded);
    });
    navMobile.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navToggle.setAttribute("aria-expanded", "false");
        navMobile.classList.remove("is-open");
      });
    });
  }

  /* 5. Validazione form accessibile */
  var MSG = {
    nome: "Scrivi il tuo nome e cognome.",
    email: "Scrivi la tua email.",
    emailBad: "Questa email non sembra completa. Controlla la @ e il punto.",
    telefono: "Scrivi il tuo numero di telefono.",
    telShort: "Il numero sembra incompleto. Controlla le cifre.",
    privacy: "Per inviare la richiesta serve la spunta sulla privacy.",
    summary: function (n) {
      return n === 1
        ? "Manca un campo obbligatorio: controlla qui sopra."
        : "Mancano " + n + " campi obbligatori: controlla qui sopra.";
    },
    sending: "Invio in corso...",
  };

  function isValidField(el) {
    if (el.type === "checkbox") return el.checked;
    var v = el.value.trim();
    if (!v) return false;
    if (el.type === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (el.type === "tel") return v.replace(/\D/g, "").length >= 8;
    return v.length >= 2;
  }

  function errorText(el) {
    if (el.type === "checkbox") return MSG.privacy;
    var hasValue = !!el.value.trim();
    if (el.name === "email") return hasValue ? MSG.emailBad : MSG.email;
    if (el.name === "telefono") return hasValue ? MSG.telShort : MSG.telefono;
    return MSG[el.name] || "Campo obbligatorio.";
  }

  document.querySelectorAll("form.form").forEach(function (form) {
    var fields = Array.prototype.slice.call(form.querySelectorAll("input[required]"));
    fields.forEach(function (el) {
      var row = el.closest(".form__row");
      if (!row || row.querySelector(".form__err")) return;
      var p = document.createElement("p");
      p.className = "form__err";
      p.id = el.id + "-err";
      p.textContent = errorText(el);
      row.appendChild(p);

      var check = function () {
        var good = isValidField(el);
        p.textContent = errorText(el);
        row.classList.toggle("is-bad", !good);
        el.setAttribute("aria-invalid", good ? "false" : "true");
        if (good) {
          el.removeAttribute("aria-describedby");
        } else {
          el.setAttribute("aria-describedby", p.id);
        }
        return good;
      };

      if (el.type === "checkbox") {
        el.addEventListener("change", function () {
          if (row.classList.contains("is-bad")) check();
        });
      } else {
        el.addEventListener("blur", check);
        el.addEventListener("input", function () {
          if (row.classList.contains("is-bad")) check();
        });
      }
      el._check = check;
    });

    var btn = form.querySelector('button[type="submit"]');
    var status = document.createElement("p");
    status.className = "form__status";
    status.setAttribute("role", "alert");
    if (btn) {
      form.insertBefore(status, btn);
    } else {
      form.appendChild(status);
    }

    form.setAttribute("novalidate", "");
    form.addEventListener("submit", function (e) {
      var bad = fields.filter(function (el) {
        return !el._check();
      });
      if (bad.length) {
        e.preventDefault();
        status.textContent = MSG.summary(bad.length);
        status.classList.add("is-on");
        bad[0].focus();
        return;
      }
      status.classList.remove("is-on");
      status.textContent = "";
      goal("Invio modulo", {
        posizione: form.getAttribute("data-form-location") || "unknown",
      });
      if (btn) {
        btn.dataset.label = btn.textContent;
        btn.textContent = MSG.sending;
        btn.disabled = true;
      }
      setTimeout(function () {
        if (!document.body.contains(form)) return;
        if (btn && btn.dataset.label) {
          btn.textContent = btn.dataset.label;
          btn.disabled = false;
        }
      }, 12000);
    });
  });

  /* 6. MapGate: carica Google Maps iframe solo al clic */
  document.querySelectorAll(".mapgate").forEach(function (gate) {
    var btn = gate.querySelector(".mapgate__btn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var src = gate.getAttribute("data-map-src");
      if (!src) return;
      var iframe = document.createElement("iframe");
      iframe.src = src;
      iframe.title = gate.getAttribute("data-map-title") || "Mappa Gentle Beam Palermo";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.setAttribute("allowfullscreen", "");
      gate.innerHTML = "";
      gate.appendChild(iframe);
    });
  });

  /* 7. Barra fissa mobile su epilazione-laser-palermo */
  var epBar = document.getElementById("ep-bar");
  var heroSec = document.querySelector(".hero");
  var searchForm = document.getElementById("prenota-search");
  if (epBar && heroSec) {
    var heroOut = false;
    var formIn = false;
    var syncBar = function () {
      if (heroOut && !formIn) {
        epBar.setAttribute("data-on", "");
      } else {
        epBar.removeAttribute("data-on");
      }
    };
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(
        function (entries) {
          heroOut = !entries[0].isIntersecting;
          syncBar();
        },
        { threshold: 0.1 }
      ).observe(heroSec);
      if (searchForm) {
        new IntersectionObserver(
          function (entries) {
            formIn = entries[0].isIntersecting;
            syncBar();
          },
          { threshold: 0.15 }
        ).observe(searchForm);
      }
    }
  }

  /* 8. WhatsApp tucking quando il form e in vista */
  var wa = document.querySelector(".wa-float");
  var forms = Array.prototype.slice.call(document.querySelectorAll("form.form"));
  if (wa && forms.length && "IntersectionObserver" in window) {
    var visibleCount = 0;
    var visMap = new WeakMap();
    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          var prev = visMap.get(en.target) || false;
          if (en.isIntersecting !== prev) {
            visMap.set(en.target, en.isIntersecting);
            visibleCount += en.isIntersecting ? 1 : -1;
          }
        });
        wa.setAttribute("data-tucked", String(visibleCount > 0));
      },
      { threshold: 0.2 }
    );
    forms.forEach(function (f) {
      obs.observe(f);
    });
  }

  /* 9. Reset preferenze cookie: mostra subito il banner senza bisogno di scroll */
  // Gestito direttamente da [data-cc-reset] sopra e da z-index: 9999 in styles.css.
})();
