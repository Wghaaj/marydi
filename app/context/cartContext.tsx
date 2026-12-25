"use client"

import { createContext, useContext, useCallback, useEffect, useState } from "react"

type CartItem = {
  id: number
  name: string
  price: number
  image: string
  colors: string[]
  scent: string
  comment: string
  quantity: number
}

type CartContextType = {
    cart: CartItem[]
    clearCart: () => void
    addToCart: (item: CartItem) => void
    removeFromCart: (index: number) => void
    increaseQuantity: (index: number) => void
    decreaseQuantity: (index: number) => void
}

const CartContext = createContext<CartContextType | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {

  const [cart, setCart] = useState<CartItem[]>([])

  const [loaded, setLoaded] = useState(false)

  const clearCart = useCallback(() => {
    localStorage.removeItem("cart")
    localStorage.removeItem("marydi:pending-checkout")
    setCart([])
  }, [])

  useEffect(() => {
    function loadCart() {
      setCart(JSON.parse(localStorage.getItem("cart") || "[]"))
    }
    function syncCart(event: StorageEvent) {
      if (event.key === "cart") loadCart()
    }
    loadCart()
    setLoaded(true)
    window.addEventListener("storage", syncCart)
    window.addEventListener("pageshow", loadCart)
    return () => {
      window.removeEventListener("storage", syncCart)
      window.removeEventListener("pageshow", loadCart)
    }
  }, [])

  useEffect(() => {
    if (!loaded) return
    if (cart.length) localStorage.setItem("cart", JSON.stringify(cart))
    else localStorage.removeItem("cart")
  }, [cart, loaded])

  function addToCart(item: CartItem) {
      setCart(prev => [...prev, item])
  }

  function removeFromCart(index: number) {
      setCart(prev => prev.filter((_, i) => i !== index))
  }

  function increaseQuantity(index: number) {
      setCart(prev => prev.map((item, i) => i === index ? { ...item, quantity: item.quantity + 1 } : item))
  }

  function decreaseQuantity(index: number) {
      setCart(prev =>
          prev.map((item, i) =>
              i === index && item.quantity > 1
                  ? { ...item, quantity: item.quantity - 1 }
                  : item
          )
      )  
  }

    return (
      <CartContext.Provider value={{ cart, clearCart, addToCart, removeFromCart, increaseQuantity, decreaseQuantity }}>
        {children}
      </CartContext.Provider>
    )
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error("useCart must be used within CartProvider")
  }

  return context
}