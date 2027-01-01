// Landing-page waitlist wiring. The Tally URL lives in one place:
// the data-waitlist-form-url attribute on <html> in welcome.html.
// Leave that attribute empty to hide every waitlist control.
(function () {
  var url = (document.documentElement.getAttribute("data-waitlist-form-url") || "").trim();
  var blocks = document.querySelectorAll("[data-waitlist]");
  var links = document.querySelectorAll("[data-waitlist-link]");
  var i;

  if (!url) {
    for (i = 0; i < blocks.length; i += 1) blocks[i].hidden = true;
    return;
  }

  for (i = 0; i < links.length; i += 1) {
    links[i].href = url;
    links[i].target = "_blank";
    links[i].rel = "noopener";
  }
  for (i = 0; i < blocks.length; i += 1) blocks[i].hidden = false;
})();
