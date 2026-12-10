(function () {
  var STORAGE_KEY = "qsti-consent";
  var CLARITY_PROJECT_ID = "";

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
      hide();
    });
    el.querySelector("#consent-accept").addEventListener("click", function () {
      if (gpcOn()) {
        save("declined");
        hide();
        return;
      }
      save("accepted");
      loadClarity();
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
      show("Your browser is sending Global Privacy Control, so Microsoft Clarity stays off.", false);
      return;
    }
    show("Microsoft Clarity helps us see how the site is used. It loads only if you accept. Decline leaves the site unchanged.", true);
  }

  document.addEventListener("click", function (event) {
    if (!event.target.closest("#cookie-settings")) return;
    event.preventDefault();
    openSettings();
  });

  if (gpcOn()) return;

  if (choice() === "accepted") {
    loadClarity();
    return;
  }

  if (choice() === "declined") return;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      openSettings();
    });
  } else {
    openSettings();
  }
})();
