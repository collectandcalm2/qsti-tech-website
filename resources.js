(function () {
  var tree = document.querySelector(".resource-tree");
  if (!tree) return;

  var browse = tree.querySelector(".resource-tree-toggle");
  var status = document.getElementById("copy-status");

  function setBrowse(open) {
    tree.classList.toggle("is-open", open);
    if (!browse) return;
    browse.setAttribute("aria-expanded", open ? "true" : "false");
    var caret = browse.querySelector(".browse-caret");
    if (caret) caret.textContent = open ? "▾" : "▸";
  }

  if (browse) {
    browse.addEventListener("click", function () {
      setBrowse(browse.getAttribute("aria-expanded") !== "true");
    });
  }

  tree.querySelectorAll(".tree-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.closest(".tree-item");
      var open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", open ? "true" : "false");
      if (item) item.classList.toggle("is-open", open);
      var caret = button.querySelector(".tree-caret");
      if (caret) caret.textContent = open ? "▾" : "▸";
      var name = button.getAttribute("data-name") || "folder";
      button.setAttribute("aria-label", (open ? "Collapse " : "Expand ") + name);
    });
  });

  function pageName() {
    var name = location.pathname.split("/").pop() || "resources.html";
    return name === "" ? "resources.html" : name;
  }

  function markCurrent() {
    var page = pageName();
    var hash = location.hash;
    var links = tree.querySelectorAll("a.tree-link");
    var matched = null;

    links.forEach(function (link) {
      link.classList.remove("is-current");
      link.removeAttribute("aria-current");
    });

    if (hash) {
      links.forEach(function (link) {
        if (matched) return;
        var url = new URL(link.getAttribute("href"), location.href);
        if (url.pathname.split("/").pop() === page && url.hash === hash) matched = link;
      });
    }

    if (!matched) {
      links.forEach(function (link) {
        if (matched) return;
        if (link.getAttribute("data-page") === page) matched = link;
      });
    }

    if (!matched) return;
    matched.classList.add("is-current");
    matched.setAttribute("aria-current", "true");

    var item = matched.closest(".tree-item");
    while (item) {
      item.classList.add("is-open");
      var button = item.querySelector(":scope > .tree-line > .tree-toggle");
      if (button) {
        button.setAttribute("aria-expanded", "true");
        var caret = button.querySelector(".tree-caret");
        if (caret) caret.textContent = "▾";
        var name = button.getAttribute("data-name") || "folder";
        button.setAttribute("aria-label", "Collapse " + name);
      }
      item = item.parentElement ? item.parentElement.closest(".tree-item") : null;
    }
  }

  markCurrent();
  window.addEventListener("hashchange", markCurrent);

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    try { document.execCommand("copy"); } catch (error) { /* ignore */ }
    document.body.removeChild(area);
  }

  document.querySelectorAll(".copy-cmd").forEach(function (button) {
    button.addEventListener("click", function () {
      var text = button.getAttribute("data-copy") || "";
      function done() {
        var previous = button.textContent;
        button.textContent = "Copied";
        if (status) status.textContent = "Copied " + text;
        window.setTimeout(function () {
          button.textContent = previous;
          if (status) status.textContent = "";
        }, 1500);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          fallbackCopy(text);
          done();
        });
      } else {
        fallbackCopy(text);
        done();
      }
    });
  });
})();
