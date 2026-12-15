// src/data/productData.js

const productData = [
  {
    id: "tee-001",
    slug: "tee-001",
    name: "Classic Oversized Tee",
    category: "tees",
    price: 29,
    rating: 4.5,
    reviewCount: 12,
    stock: 6,
    description:
      "Premium oversized tee made from 240 GSM combed cotton. Slightly dropped shoulders for a relaxed streetwear silhouette.",
    details: {
      material: "100% Cotton, 240 GSM",
      fit: "Oversized, dropped shoulders",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Olive", hex: "#7c7f6b" },
        { name: "Black", hex: "#111111" },
        { name: "White", hex: "#eaeaea" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-01",
  },
  {
    id: "hoodie-001",
    slug: "hoodie-001",
    name: "Minimal Hoodie",
    category: "hoodies",
    price: 49,
    rating: 4.7,
    reviewCount: 18,
    stock: 10,
    description:
      "Heavyweight brushed fleece hoodie with minimal chest insignia. Engineered for everyday warmth and structured drape.",
    details: {
      material: "420 GSM Cotton Fleece Blend",
      fit: "Relaxed boxy fit",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Ash Gray", hex: "#b5b5b5" },
        { name: "Obsidian", hex: "#111111" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-02",
  },
  {
    id: "bottom-001",
    slug: "bottom-001",
    name: "Streetwear Denim",
    category: "bottoms",
    price: 59,
    rating: 4.6,
    reviewCount: 9,
    stock: 4,
    description:
      "Relaxed tapered raw-edge denim with Japanese streetwear influence and reinforced utility stitching.",
    details: {
      material: "13oz Selvedge Cotton Denim",
      fit: "Relaxed tapered",
    },
    variants: {
      sizes: ["28", "30", "32", "34"],
      colors: [
        { name: "Washed Indigo", hex: "#3e4a5c" },
        { name: "Pitch Black", hex: "#111111" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-03",
  },
  {
    id: "hoodie-002",
    slug: "hoodie-002",
    name: "Y2K Grunge Star Hoodie",
    category: "hoodies",
    price: 89,
    rating: 4.9,
    reviewCount: 24,
    stock: 15,
    description:
      "Heavy oversized ivory hoodie with a distressed dark faded star graphic on the chest. Pure Y2K streetwear aesthetic.",
    details: {
      material: "480 GSM French Terry Cotton",
      fit: "Oversized cropped waist",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Bone Ivory", hex: "#eaeaea" },
        { name: "Charcoal", hex: "#2b2b2b" },
      ],
    },
    images: [
      "/products/y2k_star_hoodie.png",
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-04",
  },
  {
    id: "bottom-002",
    slug: "bottom-002",
    name: "Techwear Cargo Pants",
    category: "bottoms",
    price: 120,
    rating: 4.8,
    reviewCount: 16,
    stock: 8,
    description:
      "Futuristic tactical cargo pants with dynamic utility straps, articulated knees, and deep gusseted pockets.",
    details: {
      material: "Water-Repellent Ripstop Nylon",
      fit: "Articulated tactical wide fit",
    },
    variants: {
      sizes: ["28", "30", "32", "34"],
      colors: [
        { name: "Stealth Black", hex: "#111111" },
        { name: "Tactical Slate", hex: "#4a4d52" },
      ],
    },
    images: [
      "/products/techwear_cargo_pants.png",
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-05",
  },
  {
    id: "tee-002",
    slug: "tee-002",
    name: "Washed Vintage Graphic Tee",
    category: "tees",
    price: 45,
    rating: 4.7,
    reviewCount: 31,
    stock: 20,
    description:
      "Enzyme-washed dark grey graphic tee with distressed minimalist typography. Sun-faded vintage finish.",
    details: {
      material: "100% Ring-Spun Cotton, 260 GSM",
      fit: "Boxy vintage drape",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Washed Charcoal", hex: "#35363a" },
        { name: "Faded Onyx", hex: "#161618" },
      ],
    },
    images: [
      "/products/vintage_washed_tee.png",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-06",
  },
  {
    id: "outerwear-001",
    slug: "outerwear-001",
    name: "Technical Shell Jacket",
    category: "outerwear",
    price: 185,
    rating: 4.9,
    reviewCount: 14,
    stock: 5,
    description:
      "3-layer seam-sealed storm shell with concealed matte zippers, high storm collar, and modular storm hood.",
    details: {
      material: "3L Technical Gore-Membrane Nylon",
      fit: "Structured layering fit",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Obsidian", hex: "#111111" },
        { name: "Concrete", hex: "#7d8085" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-07",
  },
  {
    id: "outerwear-002",
    slug: "outerwear-002",
    name: "Distressed Moto Bomber",
    category: "outerwear",
    price: 210,
    rating: 4.8,
    reviewCount: 7,
    stock: 3,
    description:
      "Cropped heavyweight flight bomber with dropped shoulders, quilted satin lining, and industrial metal hardware.",
    details: {
      material: "Heavyweight Ballistic Twill",
      fit: "Cropped boxy bomber",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Jet Black", hex: "#0f0f10" },
        { name: "Olive Drab", hex: "#4f553b" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-08",
  },
  {
    id: "tee-003",
    slug: "tee-003",
    name: "Heavyweight Boxy Tee",
    category: "tees",
    price: 38,
    rating: 4.6,
    reviewCount: 19,
    stock: 18,
    description:
      "Architectural 280 GSM jersey tee with thick mock-ribbed collar and clean tonal back seam.",
    details: {
      material: "100% Organic Cotton, 280 GSM",
      fit: "Boxy architectural fit",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Bone", hex: "#eaeaea" },
        { name: "Obsidian", hex: "#111111" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-09",
  },
  {
    id: "hoodie-003",
    slug: "hoodie-003",
    name: "Acid-Wash Zip Hoodie",
    category: "hoodies",
    price: 95,
    rating: 4.8,
    reviewCount: 11,
    stock: 9,
    description:
      "Double-zip heavyweight hoodie treated with mineral acid wash for a one-of-one brutalist patina.",
    details: {
      material: "500 GSM Loopback Cotton",
      fit: "Oversized drop-shoulder",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Mineral Slate", hex: "#3c3e42" },
        { name: "Onyx", hex: "#141416" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-10",
  },
  {
    id: "bottom-003",
    slug: "bottom-003",
    name: "Wide-Leg Pleated Trousers",
    category: "bottoms",
    price: 110,
    rating: 4.7,
    reviewCount: 8,
    stock: 7,
    description:
      "Tailored wide-leg wool-blend trousers with deep front pleats and clean floor-skimming drape.",
    details: {
      material: "Japanese Wool-Twill Blend",
      fit: "Wide-leg tailored drape",
    },
    variants: {
      sizes: ["28", "30", "32", "34"],
      colors: [
        { name: "Charcoal", hex: "#222326" },
        { name: "Obsidian", hex: "#111111" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-11",
  },
  {
    id: "hoodie-004",
    slug: "hoodie-004",
    name: "Brutalist Fleece Crewneck",
    category: "hoodies",
    price: 75,
    rating: 4.5,
    reviewCount: 15,
    stock: 12,
    description:
      "Collarless heavyweight crewneck sweatshirt with reverse flatlock seams and raw-cut hem.",
    details: {
      material: "440 GSM Organic Fleece",
      fit: "Relaxed boxy cut",
    },
    variants: {
      sizes: ["S", "M", "L", "XL"],
      colors: [
        { name: "Concrete", hex: "#8c8f94" },
        { name: "Black", hex: "#111111" },
      ],
    },
    images: [
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80",
    ],
    createdAt: "2025-01-12",
  },
];

export default productData;
