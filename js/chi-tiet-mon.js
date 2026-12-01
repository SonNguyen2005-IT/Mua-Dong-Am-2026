const PRODUCT_DESCS = {
  1: "Bánh tráng trộn đẫm sốt, đa dạng hương vị từ béo ngậy đến cay thơm để bạn thoải mái lựa chọn.",
  2: "Bánh tráng dẻo mềm, đậm đà gia vị — món ăn vặt quen thuộc rất hợp nhâm nhi cùng bạn bè.",
  3: "Thịt khô tẩm ướp đậm vị, thơm nồng và dai mềm vừa miệng, thích hợp nhâm nhi ngày lạnh.",
  4: "Đồ ăn vặt giòn rụm với nhiều vị ngọt béo, cay nhẹ — nhỏ gọn, tiện mang theo lên lớp.",
  5: "Hạt bỏng nổ đều, giòn rụm, phủ lớp caramel thơm bơ ngọt dịu ăn là cuốn.",
  6: "Vị xoài chua ngọt hài hòa quyện cùng muối ớt cay nhẹ, có cả loại lắc tươi và sấy dẻo để bạn chọn."
};

const params = new URLSearchParams(window.location.search);
const product = byId(params.get("id"));
const pd = $("pd");

if (!product) {
  window.location.replace("thuc-don.html");
} else if (pd) {
  let curQty = 1;
  let dmTimer = null;

  const hasOpts = Array.isArray(product.o) && product.o.length > 0;
  const defaultOpt = hasOpts ? product.o[0] : "";

  const getSelectedOpt = () => {
    const checked = pd.querySelector('input[name="v"]:checked');
    return checked ? checked.value : "";
  };

  const syncPriceView = () => {
    const unitPrice = getProductUnitPrice(product, getSelectedOpt());
    const priceEl = $("dp");
    const qtyEl = $("dq");
    const totalEl = $("dt");

    if (priceEl) priceEl.textContent = fmt(unitPrice);
    if (qtyEl) qtyEl.textContent = curQty;
    if (totalEl) totalEl.textContent = fmt(unitPrice * curQty);
  };

  document.title = `${product.n} – Chiến dịch "Mùa Đông Ấm 2026"`;

  const optsHtml = hasOpts
    ? `<div class="field-lbl">Chọn loại / vị</div>
       <div class="chips" role="radiogroup" aria-label="Chọn loại hoặc vị">${product.o.map((v, i) => {
         const priceTag = product.prices && product.prices[v] != null ? ` (${fmt(product.prices[v])})` : "";
         return `<label><input type="radio" name="v" value="${esc(v)}"${i === 0 ? " checked" : ""}><span>${esc(v + priceTag)}</span></label>`;
       }).join("")}</div>`
    : "";

  const desc = PRODUCT_DESCS[product.id]
    || (product.d ? `${product.d}.` : '100% lợi nhuận góp vào quỹ Chiến dịch "Mùa Đông Ấm 2026".');

  const others = cardsHtml(PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3));
  const initPrice = fmt(getProductUnitPrice(product, defaultOpt));

  pd.innerHTML = `
    <p>
      <a class="back" href="thuc-don.html">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M19 12H5"></path>
          <path d="M12 19l-7-7 7-7"></path>
        </svg>
        Quay lại thực đơn
      </a>
    </p>
    <div class="detail">
      <div class="big">${foodImgHtml(product)}</div>
      <div>
        <h2>${esc(product.n)}</h2>
        <div class="price" id="dp">${initPrice}</div>
        <p class="detail-desc">${esc(desc)}</p>
        ${optsHtml}
        <div class="field-lbl">Số lượng</div>
        <div class="qty">
          <button type="button" data-d="m" aria-label="Giảm số lượng">−</button>
          <b id="dq">1</b>
          <button type="button" data-d="p" aria-label="Tăng số lượng">+</button>
        </div>
        <p class="note mt-12 detail-sub">Thành tiền: <b id="dt">${initPrice}</b></p>
        <p class="mt-16 btn-row">
          <button type="button" class="btn alt" data-d="add">Thêm vào giỏ hàng</button>
          <button type="button" class="btn" data-d="buy">Thanh toán ngay</button>
        </p>
        <div class="err" id="dm" role="status" aria-live="polite"></div>
      </div>
    </div>
    <h3 class="others-title">Món khác trong thực đơn</h3>
    <div class="grid">${others}</div>`;

  pd.addEventListener("change", (e) => {
    if (e.target.name === "v") {
      syncPriceView();
    }
  });

  pd.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-d]");
    if (!btn) return;

    const action = btn.dataset.d;

    if (action === "p" && curQty < 99) {
      curQty++;
      syncPriceView();
      return;
    }

    if (action === "m" && curQty > 1) {
      curQty--;
      syncPriceView();
      return;
    }

    if (action === "add" || action === "buy") {
      const optVal = getSelectedOpt();
      const key = `${product.id}|${optVal}`;
      const cart = getCart();
      cart[key] = Math.min(99, (Number(cart[key]) || 0) + curQty);
      saveCart(cart);

      if (action === "buy") {
        window.location.href = "thanh-toan.html";
        return;
      }

      const addedQty = curQty;
      curQty = 1;
      syncPriceView();

      const dm = $("dm");
      const nameText = optVal ? `${product.n} (${optVal})` : product.n;
      if (dm) {
        dm.textContent = `Đã thêm ${addedQty} × ${nameText} vào giỏ hàng.`;
        clearTimeout(dmTimer);
        dmTimer = setTimeout(() => { dm.textContent = ""; }, 2200);
      }
    }
  });
}