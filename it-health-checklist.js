/* QSTI IT Health Checklist: live scoring.
   Runs only in the visitor's browser. It reads the checkboxes on this page and writes
   the counts, percentages, and grades back into the page. This script does not save, store,
   or send anything: no cookies, no localStorage, no network requests, no forms, and no analytics of its own. */
(function () {
  "use strict";

  var SECTION_SCALE = [["A", 90], ["B", 80], ["C", 70], ["D", 60], ["F", 0]];
  var TOTAL_SCALE = [["A+", 97], ["A", 93], ["A-", 90], ["B+", 87], ["B", 83], ["B-", 80],
                     ["C+", 77], ["C", 73], ["C-", 70], ["D+", 67], ["D", 63], ["D-", 60], ["F", 0]];

  // Exact whole-number math (100 * checked >= minimum percent * questions), so 6 of 8 is exactly 75% and a C.
  function gradeFor(scale, checked, total) {
    for (var i = 0; i < scale.length; i++) {
      if (100 * checked >= scale[i][1] * total) return scale[i][0];
    }
    return "F";
  }
  // One decimal at most, with a trailing .0 dropped (6 of 8 is 75%, 5 of 8 is 62.5%).
  function pct(checked, total) {
    return ((100 * checked) / total).toFixed(1).replace(/\.0$/, "");
  }

  var root = document.documentElement;
  root.classList.add("ihc-js");

  var sections = Array.prototype.slice.call(document.querySelectorAll(".ihc-sec"));
  if (!sections.length) return;

  var data = sections.map(function (sec) {
    var id = sec.id;
    var tally = sec.querySelector(".ihc-tally");
    return {
      id: id,
      boxes: Array.prototype.slice.call(sec.querySelectorAll('.ihc-checks input[type="checkbox"]')),
      tally: tally,
      count: tally && tally.querySelector('[data-live="count"]'),
      readout: tally && tally.querySelector('[data-live="readout"]'),
      speak: tally && tally.querySelector('[data-live="speak"]'),
      card: document.querySelector('tr[data-card="' + id + '"]')
    };
  });
  var totalBox = document.getElementById("ihc-total");
  var overallRow = document.querySelector('tr[data-card="overall"]');
  var started = false;

  function chip(letter) {
    var cls = letter === "-" ? "ihc-g ihc-gs" : "ihc-g g" + letter.charAt(0);
    return '<b class="' + cls + '">' + letter + "</b>";
  }
  function setReadout(el, speakEl, checked, total, letter, lead) {
    var p = pct(checked, total);
    var head = lead ? "<b class=\"ihc-total-n\">" + checked + "</b>" : String(checked);
    el.innerHTML = head + " of " + total + "<i>&middot;</i>" + p + "%<i>&middot;</i>" + chip(letter);
    if (speakEl) {
      speakEl.textContent = started
        ? checked + " of " + total + " checked, " + p + " percent, grade " + letter + "."
        : checked + " of " + total + " checked.";
    }
  }
  function setCard(row, checked, letter) {
    if (!row) return;
    var c = row.querySelector('[data-live="card-count"]');
    var g = row.querySelector('[data-live="card-grade"]');
    if (c) { c.textContent = started ? String(checked) : ""; c.removeAttribute("aria-hidden"); }
    if (g) { g.textContent = started ? letter : ""; g.removeAttribute("aria-hidden"); }
  }

  function update() {
    var all = 0, allQuestions = 0;
    data.forEach(function (s) {
      var n = s.boxes.length;
      var k = s.boxes.filter(function (b) { return b.checked; }).length;
      all += k; allQuestions += n;
      var letter = started ? gradeFor(SECTION_SCALE, k, n) : "-";
      if (s.count) { s.count.textContent = started ? String(k) : ""; s.count.removeAttribute("aria-hidden"); }
      if (s.readout) setReadout(s.readout, s.speak, k, n, letter, false);
      setCard(s.card, k, letter);
    });
    var tl = started ? gradeFor(TOTAL_SCALE, all, allQuestions) : "-";
    if (totalBox) {
      setReadout(totalBox.querySelector('[data-live="readout"]'), totalBox.querySelector('[data-live="speak"]'), all, allQuestions, tl, true);
    }
    setCard(overallRow, all, tl);
    if (started) root.setAttribute("data-ihc-started", "true");
  }

  function onChange(event) {
    var t = event.target;
    if (!t || t.type !== "checkbox") return;
    if (!t.closest(".ihc-checks")) return;
    started = true;
    update();
  }
  document.addEventListener("change", onChange);

  // If the browser restores ticked boxes (back button), pick them up.
  window.addEventListener("pageshow", function () {
    var any = data.some(function (s) { return s.boxes.some(function (b) { return b.checked; }); });
    if (any) started = true;
    update();
  });
  update();
})();
