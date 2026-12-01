// ===== CẤU HÌNH THÔNG TIN CHUNG (SỬA TẠI ĐÂY) =====
const BANK = {
  bank: "VietinBank – Ngân hàng TMCP Công Thương Việt Nam",
  acc: "103883091992",
  holder: "Trần Thị Thuỳ Linh",
  qr: "hinh-anh/qr ngan hang.jpg"
};

const PRODUCTS = [
  { id: 1, n: "Bánh tráng 6 vị", p: 15000, i: "🥠", img: "hinh-anh/banh trang.png", o: ["Chanh sả", "Sa tế bò", "Rong biển", "Phô mai", "Gà quẩy", "Sa tế tôm"] },
  { id: 2, n: "Bánh tráng phơi sương", p: 10000, i: "🌫️", img: "hinh-anh/banh trang phoi suong.png", d: "Dẻo mềm, đậm đà" },
  { id: 3, n: "Thịt khô", p: 25000, i: "🥩", img: "hinh-anh/kho.png", o: ["Khô gà", "Khô bò", "Khô heo"] },
  { id: 4, n: "Snacks", p: 20000, i: "🥜", img: "hinh-anh/snack.png", o: ["Đậu phộng dừa", "Đậu phộng cay", "Snack pillows sữa dừa", "Snack pillows socola", "Bim bim đậu xanh"] },
  { id: 5, n: "Bỏng ngô vị caramel", p: 20000, i: "🍿", img: "hinh-anh/bong ngo.png", d: "Giòn ngọt, thơm bơ" },
  {
    id: 6,
    n: "Xoài",
    p: 25000,
    i: "🥭",
    img: "hinh-anh/xoai.png",
    o: ["Xoài lắc muối ớt", "Xoài sấy dẻo muối ớt"],
    prices: {
      "Xoài lắc muối ớt": 25000,
      "Xoài sấy dẻo muối ớt": 40000
    }
  }
];
// ===================================================

const BASE = (document.body && document.body.dataset.base) || (/\/html\//i.test(window.location.pathname) ? "../" : "");
const CART_KEY = "mda26_cart";
const ORDER_KEY = "mda26_last_order";

const CART_ICON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>`;
const CHECK_ICON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

const $ = (id) => document.getElementById(id);
const fmt = (v) => Number(v || 0).toLocaleString("vi-VN") + "đ";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const byId = (id) => PRODUCTS.find((p) => p.id === Number(id));
const assetUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  try {
    return BASE + encodeURI(decodeURI(path));
  } catch (_) {
    return BASE + encodeURI(path);
  }
};

function getProductUnitPrice(p, optVal) {
  if (p && p.prices && optVal && p.prices[optVal] != null) {
    return Number(p.prices[optVal]);
  }
  return Number(p ? p.p : 0);
}

function getCardPriceLabel(p) {
  if (p.prices) {
    const vals = Object.values(p.prices).map(Number).filter((n) => Number.isFinite(n));
    if (vals.length > 1) {
      const min = Math.min(...vals);
      const max = Math.max(...vals);
      if (min < max) return `Từ ${fmt(min)}`;
    }
  }
  return fmt(p.p);
}

function getCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "{}");
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch (_) {
    return {};
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (_) {}
  updateCartBadge();
}

function getCartLines() {
  const cart = getCart();
  return Object.keys(cart).map((k) => {
    const sep = k.indexOf("|");
    const id = sep === -1 ? k : k.slice(0, sep);
    const o = sep === -1 ? "" : k.slice(sep + 1);
    const x = byId(id);
    const q = Math.floor(Number(cart[k]));
    return x && Number.isFinite(q) && q > 0 ? { k, x, o, q } : null;
  }).filter(Boolean);
}

function updateCartBadge() {
  const badge = $("cnt");
  if (!badge) return;
  const totalQty = getCartLines().reduce((sum, item) => sum + item.q, 0);
  badge.textContent = totalQty;
}

function foodImgHtml(x) {
  if (!x.img) return x.i;
  return `<img src="${esc(assetUrl(x.img))}" alt="${esc(x.n)}" data-fb="${esc(x.i)}" onerror="this.replaceWith(document.createTextNode(this.dataset.fb))">`;
}

function cardsHtml(list) {
  const detailBase = BASE ? "chi-tiet-mon.html" : "html/chi-tiet-mon.html";

  return list.map((p) => {
    const href = `${detailBase}?id=${p.id}`;
    const btnTitle = p.o && p.o.length
      ? `Chọn loại/vị và số lượng cho ${p.n}`
      : `Chọn số lượng ${p.n} để thêm vào giỏ`;

    return `
      <div class="card">
        <a class="card-link" href="${href}">
          <div class="card-media">${foodImgHtml(p)}</div>
          <h3 class="card-title">${esc(p.n)}</h3>
        </a>
        <div class="card-foot">
          <span class="card-price">${esc(getCardPriceLabel(p))}</span>
          <button
            type="button"
            class="card-cart-btn"
            data-quick-add="${p.id}"
            title="${esc(btnTitle)}"
            aria-label="${esc(btnTitle)}"
          >${CART_ICON_SVG}</button>
        </div>
      </div>`;
  }).join("");
}

function qrHtml() {
  if (!BANK.qr) return `<div class="qrph">Mã QR của người nhận sẽ hiển thị ở đây</div>`;
  return `<img class="qrimg" src="${esc(assetUrl(BANK.qr))}" alt="Mã QR chuyển khoản của người nhận">`;
}

function bankInfo(amt, nd) {
  return `<span class="bank-name">${esc(BANK.bank)}</span><br>Số tài khoản: <b>${esc(BANK.acc)}</b><br>Chủ tài khoản: <b>${esc(BANK.holder)}</b><br>Số tiền: <b>${esc(amt)}</b><br>Nội dung: <b>${esc(nd)}</b>`;
}

function fallbackCopy(text, cb) {
  const a = document.createElement("textarea");
  a.value = String(text ?? "");
  a.setAttribute("readonly", "");
  a.style.cssText = "position:fixed;top:-9999px;opacity:0;";
  document.body.appendChild(a);
  a.select();
  a.setSelectionRange(0, a.value.length);
  try {
    if (document.execCommand("copy") && typeof cb === "function") cb();
  } catch (_) {}
  document.body.removeChild(a);
}

// ===== BẢNG CHỌN NHANH NGAY TRÊN THẺ SẢN PHẨM =====
let qpToastTimer = null;
const cartBtnTimers = new WeakMap();

function showQuickToast(msg) {
  let t = document.getElementById("qaToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "qaToast";
    t.className = "qa-toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(qpToastTimer);
  qpToastTimer = setTimeout(() => t.classList.remove("show"), 2000);
}

function closeAllQuickPanels() {
  document.querySelectorAll(".card-quick-panel").forEach((el) => el.remove());
  document.querySelectorAll(".card.is-open").forEach((el) => el.classList.remove("is-open"));
}

function updateCardQuickTotal(panel, product) {
  const checked = panel.querySelector('input[type="radio"]:checked');
  const optVal = checked ? checked.value : "";
  const qty = Number(panel.dataset.qty || 1);
  const unitPrice = getProductUnitPrice(product, optVal);
  const qtyEl = panel.querySelector("[data-qp-qty]");
  const btnEl = panel.querySelector('[data-qact="submit"]');

  if (qtyEl) qtyEl.textContent = qty;
  if (btnEl) btnEl.textContent = `Thêm vào giỏ · ${fmt(unitPrice * qty)}`;
}

function openCardQuickPanel(card, product) {
  const isSameOpen = card.querySelector(".card-quick-panel");
  closeAllQuickPanels();
  if (isSameOpen) return;

  const hasOpts = Array.isArray(product.o) && product.o.length > 0;
  const optsHtml = hasOpts
    ? `<div class="qp-opts" role="radiogroup" aria-label="Chọn loại hoặc vị">
        ${product.o.map((v, i) => {
          const priceTag = product.prices && product.prices[v] != null ? ` (${fmt(product.prices[v])})` : "";
          return `<label>
            <input type="radio" name="qopt-${product.id}" value="${esc(v)}"${i === 0 ? " checked" : ""}>
            <span>${esc(v + priceTag)}</span>
          </label>`;
        }).join("")}
      </div>`
    : "";

  const panel = document.createElement("div");
  panel.className = "card-quick-panel";
  panel.dataset.pid = product.id;
  panel.dataset.qty = "1";
  panel.innerHTML = `
    <div class="qp-head">
      <b>${hasOpts ? "Chọn vị & số lượng" : "Chọn số lượng"}</b>
      <button type="button" class="qp-close" data-qact="close" aria-label="Đóng">×</button>
    </div>
    ${optsHtml}
    <div class="qp-qty-row">
      <span>Số lượng</span>
      <div class="qp-qty-ctrl">
        <button type="button" data-qact="minus" aria-label="Giảm">−</button>
        <b data-qp-qty>1</b>
        <button type="button" data-qact="plus" aria-label="Tăng">+</button>
      </div>
    </div>
    <button type="button" class="qp-submit" data-qact="submit"></button>
  `;

  card.classList.add("is-open");
  card.appendChild(panel);
  updateCardQuickTotal(panel, product);
}

document.addEventListener("click", (e) => {
  const quickBtn = e.target.closest("[data-quick-add]");
  if (quickBtn) {
    e.preventDefault();
    e.stopPropagation();
    const card = quickBtn.closest(".card");
    const product = byId(Number(quickBtn.dataset.quickAdd));
    if (card && product) openCardQuickPanel(card, product);
    return;
  }

  const actBtn = e.target.closest("[data-qact]");
  if (actBtn) {
    e.preventDefault();
    e.stopPropagation();
    const panel = actBtn.closest(".card-quick-panel");
    const card = actBtn.closest(".card");
    if (!panel || !card) return;

    const product = byId(Number(panel.dataset.pid));
    if (!product) return;

    const act = actBtn.dataset.qact;
    const qty = Number(panel.dataset.qty || 1);

    if (act === "close") {
      closeAllQuickPanels();
      return;
    }

    if (act === "plus" && qty < 99) {
      panel.dataset.qty = String(qty + 1);
      updateCardQuickTotal(panel, product);
      return;
    }

    if (act === "minus" && qty > 1) {
      panel.dataset.qty = String(qty - 1);
      updateCardQuickTotal(panel, product);
      return;
    }

    if (act === "submit") {
      const checked = panel.querySelector('input[type="radio"]:checked');
      const optVal = checked ? checked.value : "";
      const key = `${product.id}|${optVal}`;
      const cart = getCart();
      cart[key] = Math.min(99, (Number(cart[key]) || 0) + qty);
      saveCart(cart);

      const cartBtn = card.querySelector("[data-quick-add]");
      closeAllQuickPanels();

      if (cartBtn) {
        clearTimeout(cartBtnTimers.get(cartBtn));
        cartBtn.classList.add("added");
        cartBtn.innerHTML = CHECK_ICON_SVG;
        cartBtnTimers.set(cartBtn, setTimeout(() => {
          cartBtn.classList.remove("added");
          cartBtn.innerHTML = CART_ICON_SVG;
        }, 900));
      }

      const nameText = optVal ? `${product.n} (${optVal})` : product.n;
      showQuickToast(`Đã thêm ${qty} × ${nameText} vào giỏ`);
    }
    return;
  }

  if (!e.target.closest(".card-quick-panel")) {
    closeAllQuickPanels();
  }
});

document.addEventListener("change", (e) => {
  const panel = e.target.closest(".card-quick-panel");
  if (!panel || e.target.type !== "radio") return;
  const product = byId(Number(panel.dataset.pid));
  if (product) updateCardQuickTotal(panel, product);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllQuickPanels();
});

window.addEventListener("pageshow", updateCartBadge);
window.addEventListener("storage", (e) => {
  if (e.key === CART_KEY) updateCartBadge();
});

updateCartBadge();