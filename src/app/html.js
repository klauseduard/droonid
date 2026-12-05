// Every piece of HTML that the page writes comes from the repository's own content files (src/content/), which are
// bundled at build time. Nothing that a reader types and nothing fetched from the network is written as HTML.
// New code writes HTML through this one function, so that a review of that rule has one place to look.

export function setHtml(el, html) {
  el.innerHTML = html;
}
