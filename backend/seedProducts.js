const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./Models/Product");
const Category = require("./Models/Category"); // We'll need to create/ensure categories exist

dotenv.config();

const productData = [
    {
        id: "tee-001",
        name: "Classic Oversized Tee",
        category: "tees",
        price: 29,
        stock: 6,
        description: "Premium oversized tee made from 240 GSM combed cotton. Slightly dropped shoulders for a relaxed streetwear silhouette.",
        images: [
            "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "hoodie-001",
        name: "Minimal Hoodie",
        category: "hoodies",
        price: 49,
        stock: 10,
        description: "Heavyweight brushed fleece hoodie with minimal chest insignia. Engineered for everyday warmth and structured drape.",
        images: [
            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "bottom-001",
        name: "Streetwear Denim",
        category: "bottoms",
        price: 59,
        stock: 4,
        description: "Relaxed tapered raw-edge denim with Japanese streetwear influence and reinforced utility stitching.",
        images: [
            "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "hoodie-002",
        name: "Y2K Grunge Star Hoodie",
        category: "hoodies",
        price: 89,
        stock: 15,
        description: "Heavy oversized ivory white hoodie with a distressed dark faded star graphic on the chest. Pure Y2K streetwear aesthetic.",
        images: ["/products/y2k_star_hoodie.png"],
    },
    {
        id: "bottom-002",
        name: "Techwear Cargo Pants",
        category: "bottoms",
        price: 120,
        stock: 8,
        description: "Futuristic tactical cargo pants with dynamic utility straps and deep pockets. Engineered for premium cyber-streetwear fits.",
        images: ["/products/techwear_cargo_pants.png"],
    },
    {
        id: "tee-002",
        name: "Washed Vintage Graphic Tee",
        category: "tees",
        price: 45,
        stock: 20,
        description: "Premium washed dark grey graphic tee with a distressed minimalist typography design. The ultimate vintage fit.",
        images: ["/products/vintage_washed_tee.png"],
    },
    {
        id: "outerwear-001",
        name: "Technical Shell Jacket",
        category: "outerwear",
        price: 185,
        stock: 5,
        description: "3-layer seam-sealed storm shell with concealed matte zippers, high storm collar, and modular storm hood.",
        images: [
            "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "outerwear-002",
        name: "Distressed Moto Bomber",
        category: "outerwear",
        price: 210,
        stock: 3,
        description: "Cropped heavyweight flight bomber with dropped shoulders, quilted satin lining, and industrial metal hardware.",
        images: [
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "tee-003",
        name: "Heavyweight Boxy Tee",
        category: "tees",
        price: 38,
        stock: 18,
        description: "Architectural 280 GSM jersey tee with thick mock-ribbed collar and clean tonal back seam.",
        images: [
            "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "hoodie-003",
        name: "Acid-Wash Zip Hoodie",
        category: "hoodies",
        price: 95,
        stock: 9,
        description: "Double-zip heavyweight hoodie treated with mineral acid wash for a one-of-one brutalist patina.",
        images: [
            "https://images.unsplash.com/photo-1509942774463-acf339cf87d5?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "bottom-003",
        name: "Wide-Leg Pleated Trousers",
        category: "bottoms",
        price: 110,
        stock: 7,
        description: "Tailored wide-leg wool-blend trousers with deep front pleats and clean floor-skimming drape.",
        images: [
            "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80",
        ],
    },
    {
        id: "hoodie-004",
        name: "Brutalist Fleece Crewneck",
        category: "hoodies",
        price: 75,
        stock: 12,
        description: "Collarless heavyweight crewneck sweatshirt with reverse flatlock seams and raw-cut hem.",
        images: [
            "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1200&q=80",
        ],
    },
];


const seedProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected");

        // Clear existing products? Maybe better to upsert or just clear for clean slate
        // await Product.deleteMany({});
        // console.log("Cleared existing products");

        for (const p of productData) {
            // 1. Ensure Category Exists
            let category = await Category.findOne({ slug: p.category });
            if (!category) {
                category = await Category.create({
                    name: p.category.charAt(0).toUpperCase() + p.category.slice(1),
                    slug: p.category,
                    image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=300&q=80", // Placeholder
                    description: `All ${p.category} products`,
                });
                console.log(`Created category: ${category.name}`);
            }

            // 2. Create/Update Product
            // We use the 'id' from frontend as the 'slug' in backend to match logic
            const existingProduct = await Product.findOne({ slug: p.id });
            if (existingProduct) {
                console.log(`Product already exists: ${p.name}`);
                // Optionally update it
                existingProduct.stock = p.stock;
                existingProduct.price = p.price;
                existingProduct.category = category._id;
                await existingProduct.save();
            } else {
                await Product.create({
                    name: p.name,
                    slug: p.id, // VITAL: Mapping frontend ID to backend slug
                    description: p.description,
                    price: p.price,
                    stock: p.stock,
                    images: p.images,
                    category: category._id,
                    isFeatured: true,
                });
                console.log(`Created product: ${p.name}`);
            }
        }

        console.log("Seeding completed");
        process.exit();
    } catch (error) {
        console.error("Error seeding products:", JSON.stringify(error, null, 2));
        process.exit(1);
    }
};

seedProducts();
