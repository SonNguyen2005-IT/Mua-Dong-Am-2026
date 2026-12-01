function getLineUnitPrice(l) {
  if (l.x.prices && l.o && l.x.prices[l.o] != null) {
    return Number(l.x.prices[l.o]);
  }
  return Number(l.x.p);
}

function renderCart() {
  const L = getCartLines();
  let t = 0;
  let q = 0;
  let html = "";

  L.forEach((l) => {
    const unitPrice = getLineUnitPrice(l);
    const lineTotal = unitPrice * l.q;
    t += lineTotal;
    q += l.q;
    const nm = esc(l.x.n) + (l.o ? `<small>Loại/vị: ${esc(l.o)}</small>` : "");
    const keyAttr = esc(l.k);
    html += `<div class="line">
      <div>${nm}<small>Đơn giá: ${fmt(unitPrice)} · Thành tiền: <b>${fmt(lineTotal)}</b></small></div>
      <div class="qty">
        <button type="button" data-a="m" data-k="${keyAttr}" aria-label="Giảm">−</button>
        <b>${l.q}</b>
        <button type="button" data-a="p" data-k="${keyAttr}" aria-label="Tăng">+</button>
      </div>
      <button type="button" class="del" data-a="del" data-k="${keyAttr}" aria-label="Xóa món" title="Xóa món">
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/></svg>
      </button>
    </div>`;
  });

  $("cart").innerHTML = html || `<p class="empty">Giỏ hàng đang trống. <a href="thuc-don.html">Chọn món từ thực đơn</a> để bắt đầu.</p>`;
  $("qtot").textContent = `${q} món`;
  $("tot").textContent = fmt(t);
  updateCartBadge();
}

$("cart").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-a]");
  if (!btn) return;

  const { a, k } = btn.dataset;
  const cart = getCart();

  if (a === "p") cart[k] = Math.min(99, (cart[k] || 0) + 1);
  else if (a === "m") {
    cart[k]--;
    if (cart[k] < 1) delete cart[k];
  } else if (a === "del") {
    delete cart[k];
  }

  saveCart(cart);
  renderCart();
});

renderCart();