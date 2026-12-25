"use client";

import { useEffect } from "react";
import { useCart } from "@/app/context/cartContext";
import { finishCheckout } from "@/app/context/cart-storage";

export default function ClearPaidCart({ orderId }: { orderId: number }) {
  const { clearCart } = useCart();
  useEffect(() => {
    if (finishCheckout(orderId)) clearCart();
  }, [orderId, clearCart]);
  return null;
}
