import useSEO from "../hooks/useSEO";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { Search, Filter, X } from "lucide-react";
import axios from "axios";

import ShopSkeleton from "../Components/skeletons/ShopSkeleton";
import Navbar from "../Components/Navbar";
import Footer from "../Components/Footer";
import ProductCard from "../Components/ProductCard";
import API_BASE_URL from "../config";
import localProductData from "../data/productData";

export default function Shop() {
  useSEO({
    title: "Archive // MiniX",
    description: "Browse the complete collection. Future kinetics apparel.",
    url: "/shop",
  });

  const [searchParams] = useSearchParams();

  /* ---------------- Products from Backend ---------------- */
  const [productData, setProductData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const normalizedLocal = localProductData.map((item) => ({
      ...item,
      category:
        typeof item.category === "string"
          ? {
              name: item.category.charAt(0).toUpperCase() + item.category.slice(1),
              slug: item.category,
            }
          : item.category,
    }));

    const fetchProducts = async () => {
      try {
        const { data } = await axios.get(`${API_BASE_URL}/api/product/all`);
        const apiProducts = data.products || [];
        const existingSlugs = new Set(
          apiProducts.map((p) => p.slug || p.id || p._id)
        );
        const missingLocal = normalizedLocal.filter(
          (p) => !existingSlugs.has(p.slug || p.id)
        );
        setProductData([...apiProducts, ...missingLocal]);
      } catch (error) {
        console.error("Failed to fetch products, using local catalog:", error);
        setProductData(normalizedLocal);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  /* ---------------- URL → STATE ---------------- */
  const categoryFromURL = searchParams.get("category") || "ALL";
  const searchFromURL = searchParams.get("search") || "";

  const [activeCategory, setActiveCategory] = useState(categoryFromURL);
  const [searchQuery, setSearchQuery] = useState(searchFromURL);
  const [sortType, setSortType] = useState("relevance");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedPriceRange, setSelectedPriceRange] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const priceRanges = [
    { key: "under-50", label: "Under $50", matches: (price) => price < 50 },
    { key: "50-100", label: "$50 - $99.99", matches: (price) => price >= 50 && price < 100 },
    { key: "100-200", label: "$100 - $200", matches: (price) => price >= 100 && price <= 200 },
    { key: "over-200", label: "Over $200", matches: (price) => price > 200 },
  ];

  useEffect(() => {
    setActiveCategory(categoryFromURL.toUpperCase());
    setSearchQuery(searchFromURL);
  }, [categoryFromURL, searchFromURL]);

  /* ---------------- STATE → URL ---------------- */
  const updateURL = (updates) => {
    const params = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value.toUpperCase() === "ALL") {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    window.history.replaceState({}, "", `/shop?${params.toString()}`);
  };

  /* ---------------- Categories ---------------- */
  const categories = [
    "ALL",
    ...new Set(productData.map((p) => (p.category?.slug || "UNCATEGORIZED").toUpperCase())),
  ];

  /* ---------------- Filtering & Sorting ---------------- */
  const filteredProducts = productData.filter((p) => {
    const productCategory = (p.category?.slug || "UNCATEGORIZED").toUpperCase();
    const matchesCategory = activeCategory === "ALL" || productCategory === activeCategory;
    const matchesSearch = (p.name || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSize = !selectedSize || p.variants?.sizes?.includes(selectedSize);
    const range = priceRanges.find((item) => item.key === selectedPriceRange);
    const matchesPrice = !range || range.matches(p.price);
    return matchesCategory && matchesSearch && matchesSize && matchesPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortType === "lowToHigh") return a.price - b.price;
    if (sortType === "highToLow") return b.price - a.price;
    return 0;
  });

  const SidebarContent = () => (
    <>
      {/* Search */}
      <div className="relative mb-8">
        <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
        <input
          type="text"
          placeholder="SEARCH..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            updateURL({ search: e.target.value });
          }}
          className="w-full bg-transparent border border-white/20 text-white text-xs font-mono uppercase tracking-widest pl-10 pr-4 py-3 focus:border-white outline-none transition-colors"
        />
      </div>

      {/* Categories */}
      <div className="mb-8 border-b border-white/10 pb-8">
        <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Categories</h3>
        <div className="flex flex-col gap-3">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                updateURL({ category: cat });
              }}
              className={`text-left text-xs font-mono uppercase tracking-widest transition-colors flex items-center justify-between group ${
                activeCategory === cat ? "text-white font-bold" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <span>{cat}</span>
              {activeCategory === cat && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div className="mb-8 border-b border-white/10 pb-8">
        <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Sort By</h3>
        <div className="flex flex-col gap-4">
          {[
            { key: "relevance", label: "Relevance" },
            { key: "lowToHigh", label: "Price Ascending" },
            { key: "highToLow", label: "Price Descending" },
          ].map((opt) => (
            <label key={opt.key} className="flex items-center gap-3 cursor-pointer group">
              <div className={`w-4 h-4 border flex items-center justify-center transition-colors ${sortType === opt.key ? 'border-white' : 'border-white/30 group-hover:border-white/60'}`}>
                {sortType === opt.key && <div className="w-2 h-2 bg-white" />}
              </div>
              <span className={`text-xs font-mono uppercase tracking-widest ${sortType === opt.key ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'}`}>
                {opt.label}
              </span>
              <input
                type="radio"
                name="sort"
                value={opt.key}
                checked={sortType === opt.key}
                onChange={() => setSortType(opt.key)}
                className="hidden"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Size filter */}
      <div className="mb-8 border-b border-white/10 pb-8">
        <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Size</h3>
        <div className="grid grid-cols-4 gap-2">
          {["S", "M", "L", "XL"].map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={selectedSize === size}
              onClick={() => setSelectedSize((current) => current === size ? "" : size)}
              className={`border text-[10px] font-mono py-2 transition-colors ${selectedSize === size ? "border-white bg-white text-black" : "border-white/20 text-zinc-500 hover:border-white hover:text-white"}`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Price range filter */}
      <div className="mb-8 border-b border-white/10 pb-8">
        <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Price Range</h3>
        <div className="flex flex-col gap-4">
          {priceRanges.map((range) => (
            <button
              key={range.key}
              type="button"
              aria-pressed={selectedPriceRange === range.key}
              onClick={() => setSelectedPriceRange((current) => current === range.key ? "" : range.key)}
              className={`flex items-center gap-3 text-left group ${selectedPriceRange === range.key ? "text-white" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <span className={`w-4 h-4 border flex items-center justify-center transition-colors ${selectedPriceRange === range.key ? "border-white" : "border-white/30 group-hover:border-white/60"}`}>
                {selectedPriceRange === range.key && <span className="w-2 h-2 bg-white" />}
              </span>
              <span className="text-xs font-mono uppercase tracking-widest">{range.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );

  return (
    <div className="bg-[#050505] text-white min-h-[100svh] pt-[120px]">
      <Navbar />

      <main className="max-w-[1400px] mx-auto px-6 lg:px-12 pb-32">
        {/* HEADER */}
        <div className="py-8 md:py-16 border-b border-white/10 mb-12 relative overflow-hidden flex flex-col md:flex-row justify-between md:items-end gap-6">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-[3rem] md:text-[6rem] font-black uppercase tracking-tighter leading-none"
            >
              Archive
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 1 }}
              className="text-zinc-500 font-mono text-sm uppercase tracking-widest mt-4 max-w-md"
            >
              A complete log of all issued garments.
            </motion.p>
          </div>
          
          <button 
             onClick={() => setMobileFiltersOpen(true)}
             className="lg:hidden w-max flex items-center gap-2 border border-white/20 px-6 py-3 text-xs font-mono uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
          >
             <Filter size={14} /> Filters & Sort
          </button>
        </div>

        {/* 2-COLUMN LAYOUT */}
        <div className="grid lg:grid-cols-4 gap-12">
          
          {/* LEFT SIDEBAR (Desktop) */}
          <div className="hidden lg:block lg:col-span-1 border-r border-white/10 pr-8">
            <div className="sticky top-[120px] max-h-[calc(100vh-140px)] overflow-y-auto custom-scrollbar pr-4">
              <SidebarContent />
            </div>
          </div>

          {/* PRODUCT GRID (col-span-3) */}
          <div className="lg:col-span-3">
            {/* Header info for active filters */}
            <div className="flex justify-between items-center mb-8 text-xs font-mono uppercase tracking-widest text-zinc-500">
              <span>{activeCategory === "ALL" ? "All Products" : activeCategory}</span>
              <span>{sortedProducts.length} Items</span>
            </div>

            {loading ? (
              <ShopSkeleton />
            ) : sortedProducts.length === 0 ? (
              <div className="py-32 flex flex-col items-center justify-center border border-white/10 text-center">
                <p className="text-4xl font-black uppercase tracking-tighter text-white/20 mb-2">No Signal</p>
                <p className="text-zinc-500 font-mono text-sm uppercase tracking-widest">Adjust your filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                <AnimatePresence mode="popLayout">
                  {sortedProducts.map((product, idx) => (
                    <motion.div
                      key={product._id || product.slug}
                      layout
                      initial={{ opacity: 0, y: 50 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], delay: idx * 0.05 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

        </div>
      </main>

      {/* MOBILE FILTERS DRAWER */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div 
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ type: "tween", duration: 0.3 }}
            className="fixed inset-0 z-[100] bg-[#0c0c0c] flex flex-col"
          >
            <div className="flex justify-between items-center p-6 border-b border-white/10 shrink-0">
              <h2 className="text-xl font-black uppercase tracking-tighter">Filters</h2>
              <button 
                onClick={() => setMobileFiltersOpen(false)}
                className="text-white hover:text-zinc-400 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              <SidebarContent />
            </div>

            <div className="p-6 border-t border-white/10 shrink-0">
              <button 
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full bg-white text-black font-bold uppercase tracking-widest text-xs py-4 hover:bg-zinc-200 transition-colors"
              >
                Apply Filters ({sortedProducts.length})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
