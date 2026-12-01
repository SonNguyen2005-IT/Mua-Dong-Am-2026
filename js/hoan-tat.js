let order = null;
try {
  order = JSON.parse(localStorage.getItem(ORDER_KEY) || "null");
} catch (_) {}

if (!order || !order.text) {
  window.location.replace("../index.html");
} else {
  $("donelead").textContent = `Cảm ơn bạn đã ủng hộ! Mã đơn của bạn là ${order.code}. Ban Tổ chức sẽ sớm liên hệ để xác nhận và giao món.`;
  $("ordertxt").textContent = order.text;

  if (order.pay === "Chuyển khoản") {
    $("bank").hidden = false;
    $("bqr").innerHTML = qrHtml();
    $("binfo").innerHTML = `${bankInfo(fmt(order.total), `${order.code} ${order.phone}`)}<br>Vui lòng chuyển khoản đúng số tiền và nội dung để Ban Tổ chức dễ đối chiếu.`;
  }
}