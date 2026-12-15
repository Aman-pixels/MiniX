import { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import API_BASE_URL from "../config";

const CartContext = createContext(null);

const API_URL = `${API_BASE_URL}/api/cart`;
const LOCAL_CART_KEY = "minix_demo_cart";

const buildCartItemId = (productId, selectedSize, selectedColor) =>
  `${productId}-${selectedSize || ""}-${selectedColor?.name || selectedColor || ""}`;

const readLocalCart = () => {
  try {
    const saved = localStorage.getItem(LOCAL_CART_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const writeLocalCart = (items) => {
  try {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
};

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const { user } = useAuth();

  // Toast state
  const [showToastVisible, setShowToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Cart Drawer state
  const [isCartOpen, setIsCartOpen] = useState(false);

  const triggerToast = (message) => {
    setToastMessage(message);
    setShowToastVisible(true);
    setTimeout(() => {
      setShowToastVisible(false);
    }, 1800);
  };

  // Helper to format backend data for frontend
  const processCartData = (apiCartItems) => {
    return apiCartItems.map((item) => ({
      ...item.product,
      id: item.product?._id || item.product?.id,
      cartItemId: buildCartItemId(
        item.product?._id || item.product?.id,
        item.selectedSize,
        item.selectedColor
      ),
      quantity: item.quantity,
      selectedSize: item.selectedSize,
      selectedColor: item.selectedColor,
      product: item.product,
    }));
  };

  useEffect(() => {
    if (!user) {
      setCartItems([]);
      return;
    }
    if (user.isDemo) {
      setCartItems(readLocalCart());
      return;
    }
    fetchCart();
  }, [user]);

  const fetchCart = async () => {
    try {
      const { data } = await axios.get(API_URL, {
        withCredentials: true,
      });
      if (data.success) {
        setCartItems(processCartData(data.cart));
      }
    } catch (error) {
      console.error("Failed to fetch cart, falling back to local cart", error);
      setCartItems(readLocalCart());
    }
  };

  const addLocalItem = (product) => {
    const productId = product.id || product._id || product.slug;
    const cartItemId = buildCartItemId(
      productId,
      product.selectedSize,
      product.selectedColor
    );

    setCartItems((prev) => {
      const existing = prev.find((item) => item.cartItemId === cartItemId);
      const next = existing
        ? prev.map((item) =>
            item.cartItemId === cartItemId
              ? { ...item, quantity: item.quantity + (product.quantity || 1) }
              : item
          )
        : [
            ...prev,
            {
              ...product,
              id: productId,
              cartItemId,
              quantity: product.quantity || 1,
              product,
            },
          ];
      writeLocalCart(next);
      return next;
    });
    triggerToast("Added to cart");
    setIsCartOpen(true);
  };

  const addToCart = async (product) => {
    if (!user) {
      triggerToast("Please login to add items");
      return;
    }

    if (user.isDemo) {
      addLocalItem(product);
      return;
    }

    try {
      const { data } = await axios.post(
        `${API_URL}/add`,
        {
          productId: product.id || product._id,
          quantity: product.quantity || 1,
          selectedSize: product.selectedSize,
          selectedColor: product.selectedColor,
        },
        { withCredentials: true }
      );

      if (data.success) {
        setCartItems(processCartData(data.cart));
        triggerToast("Added to cart");
        setIsCartOpen(true);
      }
    } catch (error) {
      console.error("Add to cart error, using local cart fallback", error);
      addLocalItem(product);
    }
  };

  const updateQuantity = async (cartItemId, delta) => {
    if (!user) return;

    const targetItem = cartItems.find((item) => item.cartItemId === cartItemId);
    if (!targetItem) return;

    const newQuantity = Math.max(1, targetItem.quantity + delta);

    const updateLocal = () => {
      setCartItems((prev) => {
        const next = prev.map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: newQuantity }
            : item
        );
        writeLocalCart(next);
        return next;
      });
    };

    if (user.isDemo || !targetItem.product?._id) {
      updateLocal();
      return;
    }

    try {
      const { data } = await axios.put(
        `${API_URL}/update`,
        {
          productId: targetItem.product._id,
          selectedSize: targetItem.selectedSize,
          selectedColor: targetItem.selectedColor,
          quantity: newQuantity,
        },
        { withCredentials: true }
      );

      if (data.success) {
        setCartItems(processCartData(data.cart));
      }
    } catch (error) {
      console.error("Update quantity error, using local fallback", error);
      updateLocal();
    }
  };

  const removeFromCart = async (cartItemId) => {
    if (!user) return;

    const targetItem = cartItems.find((item) => item.cartItemId === cartItemId);
    if (!targetItem) return;

    const removeLocal = () => {
      setCartItems((prev) => {
        const next = prev.filter((item) => item.cartItemId !== cartItemId);
        writeLocalCart(next);
        return next;
      });
      triggerToast("Item removed");
    };

    if (user.isDemo || !targetItem.product?._id) {
      removeLocal();
      return;
    }

    try {
      const { data } = await axios.post(
        `${API_URL}/remove`,
        {
          productId: targetItem.product._id,
          selectedSize: targetItem.selectedSize,
          selectedColor: targetItem.selectedColor,
        },
        { withCredentials: true }
      );

      if (data.success) {
        setCartItems(processCartData(data.cart));
        triggerToast("Item removed");
      }
    } catch (error) {
      console.error("Remove from cart error, using local fallback", error);
      removeLocal();
    }
  };

  const clearCart = async () => {
    if (!user) return;

    const clearLocal = () => {
      setCartItems([]);
      writeLocalCart([]);
      triggerToast("Cart cleared");
    };

    if (user.isDemo) {
      clearLocal();
      return;
    }

    try {
      const { data } = await axios.delete(`${API_URL}/clear`, {
        withCredentials: true,
      });
      if (data.success) {
        clearLocal();
      }
    } catch (error) {
      console.error("Clear cart error, using local fallback", error);
      clearLocal();
    }
  };

  const total = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        total,
        showToastVisible,
        toastMessage,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
