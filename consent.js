(function () {
  var STORAGE_KEY = "qsti-consent";
  var CLARITY_PROJECT_ID = "";
  var GA_MEASUREMENT_ID = "G-G4PZK37FPT";
  var GA_COOKIE_NAMES = ["_ga", "_ga_G4PZK37FPT"];

  function gpcOn() {
    return navigator.globalPrivacyControl === true;
  }

  function choice() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      return null;
    }
  }

  function save(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {
      return;
    }
  }

  function loadClarity() {
    if (!CLARITY_PROJECT_ID || gpcOn()) return;
    if (document.querySelector("script[data-clarity]")) return;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r);
      t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      t.setAttribute("data-clarity", "true");
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_PROJECT_ID);
  }

  function ensureGtag() {
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function () { window.dataLayer.push(arguments); };
    }
  }

  function loadGa() {
    if (gpcOn()) return;
    ensureGtag();
    var already = document.querySelector("script[data-ga4]");
    if (!already) {
      window.gtag("consent", "default", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied"
      });
    }
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "granted"
    });
    if (already) return;
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID);
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_MEASUREMENT_ID;
    script.setAttribute("data-ga4", "true");
    document.head.appendChild(script);
  }

  function clearGaCookies() {
    var hostname = location.hostname;
    var domains = [hostname, "." + hostname];
    var labels = hostname.split(".");
    if (labels.length > 2) {
      var parent = labels.slice(1).join(".");
      domains.push(parent, "." + parent);
    }
    var expiry = "expires=Thu, 01 Jan 1970 00:00:00 GMT";
    GA_COOKIE_NAMES.forEach(function (name) {
      document.cookie = name + "=; " + expiry + "; Max-Age=0; path=/";
      domains.forEach(function (domain) {
        document.cookie = name + "=; " + expiry + "; Max-Age=0; path=/; domain=" + domain;
      });
    });
  }

  function stopAnalytics() {
    window["ga-disable-" + GA_MEASUREMENT_ID] = true;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied"
      });
    }
    clearGaCookies();
  }

  function allowAnalytics() {
    window["ga-disable-" + GA_MEASUREMENT_ID] = false;
    loadClarity();
    loadGa();
  }

  function banner() {
    return document.getElementById("consent-banner");
  }

  function ensureBanner() {
    var existing = banner();
    if (existing) return existing;
    var el = document.createElement("div");
    el.id = "consent-banner";
    el.className = "consent-banner";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-labelledby", "consent-title");
    el.setAttribute("aria-describedby", "consent-text");
    el.hidden = true;
    el.innerHTML =
      '<p id="consent-title"><strong>Cookie settings</strong></p>' +
      '<p id="consent-text"></p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="consent-choice" id="consent-decline">Decline</button>' +
      '<button type="button" class="consent-choice" id="consent-accept">Accept</button>' +
      '<button type="button" class="consent-choice" id="consent-close">Close</button>' +
      "</div>";
    document.body.appendChild(el);
    el.querySelector("#consent-decline").addEventListener("click", function () {
      save("declined");
      stopAnalytics();
      hide();
    });
    el.querySelector("#consent-accept").addEventListener("click", function () {
      if (gpcOn()) {
        save("declined");
        stopAnalytics();
        hide();
        return;
      }
      save("accepted");
      allowAnalytics();
      hide();
    });
    el.querySelector("#consent-close").addEventListener("click", hide);
    return el;
  }

  function show(message, allowChoice) {
    var el = ensureBanner();
    el.querySelector("#consent-text").textContent = message;
    el.querySelector("#consent-decline").hidden = !allowChoice;
    el.querySelector("#consent-accept").hidden = !allowChoice;
    el.querySelector("#consent-close").hidden = allowChoice;
    el.hidden = false;
    var focus = allowChoice ? "#consent-decline" : "#consent-close";
    el.querySelector(focus).focus();
  }

  function hide() {
    var el = banner();
    if (el) el.hidden = true;
  }

  function openSettings() {
    if (gpcOn()) {
      show("Your browser is sending Global Privacy Control, so Google Analytics 4 and Microsoft Clarity stay off.", false);
      return;
    }
    show("Google Analytics 4 and Microsoft Clarity help us see how the site is used. They load only if you accept. Decline leaves the site unchanged.", true);
  }

  document.addEventListener("click", function (event) {
    if (!event.target.closest("#cookie-settings")) return;
    event.preventDefault();
    openSettings();
  });

  if (gpcOn() || choice() === "declined") {
    stopAnalytics();
    return;
  }

  if (choice() === "accepted") {
    allowAnalytics();
    return;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      openSettings();
    });
  } else {
    openSettings();
  }
})();
