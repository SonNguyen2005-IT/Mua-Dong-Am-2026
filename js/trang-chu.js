function renderHomeFeatured() {
  const popEl = document.getElementById("pop");
  if (!popEl || typeof PRODUCTS === "undefined" || typeof cardsHtml !== "function") return;
  popEl.innerHTML = cardsHtml(PRODUCTS.slice(0, 4));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", renderHomeFeatured);
} else {
  renderHomeFeatured();
}