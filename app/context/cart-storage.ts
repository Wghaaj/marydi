const pendingKey = "marydi:pending-checkout";

export function rememberCheckout(orderId: number, cart: unknown[]) {
  localStorage.setItem(pendingKey, JSON.stringify({ orderId, cart }));
}

// Only consume the checkout started in this browser. Never erase a newer cart.
export function finishCheckout(orderId: number) {
  const pending = JSON.parse(localStorage.getItem(pendingKey) || "null");
  if (pending?.orderId !== orderId) return false;
  localStorage.removeItem(pendingKey);
  if (localStorage.getItem("cart") !== JSON.stringify(pending.cart)) return false;
  localStorage.removeItem("cart");
  return true;
}
