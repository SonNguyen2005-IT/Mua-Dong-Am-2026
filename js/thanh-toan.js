// Dán URL Web App từ Google Apps Script vào giữa dấu ngoặc kép bên dưới
const SHEET_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbxgWOkJj-WdVPwFV25S2UgwkCDETIUv3Jr3EcAKrynO11STDcBCAD9zN0SseTBXLW-LIA/exec";

function getLineUnitPrice(l) {
  if (l.x.prices && l.o && l.x.prices[l.o] != null) {
    return Number(l.x.prices[l.o]);
  }
  return Number(l.x.p);
}

function setQR() {
  const checked = document.querySelector('input[name="pay"]:checked');
  const on = checked && checked.value === "Chuyển khoản";
  $("qrbox").hidden = !on;
  if (!on) return;
  $("qrimg").innerHTML = qrHtml();
  const nd = `MDA ${$("n").value.trim() || "Họ tên"} ${$("p").value.trim()}`.trim();
  $("qrinfo").innerHTML = bankInfo($("tot2").textContent, nd);
}

function renderSummary() {
  const L = getCartLines();
  let t = 0;
  let html = "";

  L.forEach((l) => {
    const unitPrice = getLineUnitPrice(l);
    const lineTotal = unitPrice * l.q;
    t += lineTotal;
    const nm = esc(l.x.n) + (l.o ? `<small>Loại/vị: ${esc(l.o)}</small>` : "");
    html += `<div class="line sum-line"><div>${nm} × ${l.q}</div><div><b>${fmt(lineTotal)}</b></div></div>`;
  });

  $("sum").innerHTML = html || `<p class="empty">Giỏ hàng đang trống. <a href="thuc-don.html">Chọn món từ thực đơn</a> để bắt đầu.</p>`;
  $("tot2").textContent = fmt(t);
  setQR();
}

function sendOrderToSheet(payload) {
  if (!SHEET_WEBHOOK_URL || SHEET_WEBHOOK_URL.includes("https://docs.google.com/spreadsheets/d/1uLjOdGXenjH868SlPlXaHvtL-KdefPdoNtQjysejWR8/edit?usp=sharing")) return;

  try {
    fetch(SHEET_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
  } catch (_) {}
}

$("place").addEventListener("click", () => {
  const L = getCartLines();
  const n = $("n").value.trim();
  const p = $("p").value.trim();
  const c = $("c").value.trim();
  const er = $("err");
  const cleanPhone = p.replace(/[\s.-]/g, "");

  if (!L.length) { er.textContent = "Giỏ hàng đang trống. Hãy chọn món trước khi đặt hàng."; return; }
  if (!n) { er.textContent = "Vui lòng nhập họ và tên."; return; }
  if (!/^(\+84|84|0)\d{8,10}$/.test(cleanPhone)) {
    er.textContent = "Số điện thoại chưa hợp lệ. Hãy nhập số điện thoại Việt Nam (ví dụ: 09xx xxx xxx).";
    return;
  }
  if (!c) { er.textContent = "Vui lòng nhập lớp hoặc địa chỉ nhận hàng."; return; }
  er.textContent = "";

  const pay = document.querySelector('input[name="pay"]:checked').value;
  const code = "MDA" + Date.now().toString().slice(-6);
  const nt = $("t").value.trim();

  let t = 0;
  const itemLines = [];
  let s = `ĐƠN HÀNG ${code} – CHIẾN DỊCH "MÙA ĐÔNG ẤM 2026"\nHọ tên: ${n}\nSĐT: ${p}\nLớp/địa chỉ: ${c}\nThanh toán: ${pay}\n\n`;

  L.forEach((l) => {
    const unitPrice = getLineUnitPrice(l);
    const lineTotal = unitPrice * l.q;
    const label = `${l.x.n}${l.o ? ` (${l.o})` : ""} x${l.q}`;
    t += lineTotal;
    itemLines.push(`${label} = ${fmt(lineTotal)}`);
    s += `- ${label} = ${fmt(lineTotal)}\n`;
  });

  s += `\nTổng cộng: ${fmt(t)}`;
  if (nt) s += `\nGhi chú: ${nt}`;

  // Gửi dữ liệu về Google Sheets
  sendOrderToSheet({
    code,
    name: n,
    phone: p,
    address: c,
    payment: pay,
    itemsText: itemLines.join(" | "),
    total: t,
    note: nt
  });

  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify({
      code,
      text: s,
      pay,
      total: t,
      phone: cleanPhone
    }));
  } catch (_) {}

  saveCart({});
  window.location.href = "hoan-tat.html";
});

document.querySelectorAll('input[name="pay"]').forEach((r) => r.addEventListener("change", setQR));
$("n").addEventListener("input", setQR);
$("p").addEventListener("input", setQR);

renderSummary();