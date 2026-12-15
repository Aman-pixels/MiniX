import React, { createContext, useState, useContext, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import API_BASE_URL from "../config";
import { toast } from "react-toastify";

const WishlistContext = createContext(null);
const API_URL = `${API_BASE_URL}/api/wishlist`;
const LOCAL_WISHLIST_KEY = "minix_demo_wishlist";

const readLocalWishlist = () => {
  try {
    const saved = localStorage.getItem(LOCAL_WISHLIST_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const writeLocalWishlist = (items) => {
  try {
    localStorage.setItem(LOCAL_WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
};

export function WishlistProvider({ children }) {
  const [wishlist, setWishlist] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setWishlist([]);
      return;
    }
    if (user.isDemo) {
      setWishlist(readLocalWishlist());
      return;
    }
    fetchWishlist();
  }, [user]);

  const fetchWishlist = async () => {
    try {
      const { data } = await axios.get(API_URL, { withCredentials: true });
      if (data.success) {
        setWishlist(transformWishlist(data.wishlist));
      }
    } catch (error) {
      console.error("Failed to fetch wishlist, using local wishlist", error);
      setWishlist(readLocalWishlist());
    }
  };

  const transformWishlist = (items) => {
    return items.map((item) => ({
      ...item,
      id: item._id || item.id,
    }));
  };

  const toggleLocalWishlist = (product) => {
    const productId = product.id || product._id || product.slug;
    setWishlist((prev) => {
      const exists = prev.some((item) => (item.id || item._id) === productId);
      const next = exists
        ? prev.filter((item) => (item.id || item._id) !== productId)
        : [...prev, { ...product, id: productId }];
      writeLocalWishlist(next);
      toast.success(exists ? "Removed from wishlist" : "Added to wishlist");
      return next;
    });
  };

  const toggleWishlist = async (product) => {
    if (!user) {
      toast.error("Please login to use wishlist");
      return;
    }

    if (user.isDemo || !product._id) {
      toggleLocalWishlist(product);
      return;
    }

    try {
      const { data } = await axios.post(
        `${API_URL}/toggle`,
        { productId: product.id || product._id },
        { withCredentials: true }
      );

      if (data.success) {
        setWishlist(transformWishlist(data.wishlist));
        const isAdded = data.wishlist.some(
          (item) => item._id === (product.id || product._id)
        );
        toast.success(isAdded ? "Added to wishlist" : "Removed from wishlist");
      }
    } catch (error) {
      console.error("Toggle wishlist error, using local fallback", error);
      toggleLocalWishlist(product);
    }
  };

  const isWishlisted = (id) => {
    return wishlist.some((item) => (item.id || item._id) === id);
  };

  const removeFromWishlist = async (id) => {
    await toggleWishlist({ id });
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isWishlisted,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return ctx;
}
