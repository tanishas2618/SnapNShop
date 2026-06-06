/**
 * Seed Script — run once to populate demo data
 * Usage: node seed.js
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/snapnshop');
  console.log('✅ Connected to MongoDB');
};

async function seed() {
  await connectDB();

  // Inline models to avoid import issues during seeding
  const { Schema } = mongoose;

  const userSchema = new Schema({
    name: String, email: { type: String, unique: true }, password: String,
    role: { type: String, default: 'buyer' }, shopName: String, shopDescription: String,
    escrowBalance: { type: Number, default: 0 }, totalEarnings: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now }
  });

  const productSchema = new Schema({
    name: String, description: String, price: Number, category: String,
    images: [String], tryOnImage: String, stock: Number,
    seller: { type: Schema.Types.ObjectId, ref: 'User' }, sellerName: String,
    ratings: { average: { type: Number, default: 0 }, count: { type: Number, default: 0 } },
    tags: [String], isActive: { type: Boolean, default: true }, createdAt: { type: Date, default: Date.now }
  });

  const User = mongoose.models.User || mongoose.model('User', userSchema);
  const Product = mongoose.models.Product || mongoose.model('Product', productSchema);

  // Clear existing
  await User.deleteMany({});
  await Product.deleteMany({});

  // Create users
  const salt = await bcrypt.genSalt(10);
  const hashedPwd = await bcrypt.hash('demo123', salt);

  const buyer = await User.create({
    name: 'Arjun Sharma', email: 'buyer@demo.com', password: hashedPwd,
    role: 'buyer'
  });

  const seller1 = await User.create({
    name: 'Priya Nair', email: 'seller@demo.com', password: hashedPwd,
    role: 'seller', shopName: "Priya's Boutique",
    shopDescription: 'Handcrafted clothing and accessories from South India'
  });

  const seller2 = await User.create({
    name: 'Rahul Tech', email: 'seller2@demo.com', password: hashedPwd,
    role: 'seller', shopName: "Rahul's Electronics",
    shopDescription: 'Quality gadgets and tech accessories'
  });

  const admin = await User.create({
    name: 'Admin User', email: 'admin@demo.com', password: hashedPwd,
    role: 'admin'
  });

  // Demo products
  const products = [
    {
      name: 'Handwoven Cotton Kurta', description: 'Beautiful handwoven cotton kurta with traditional South Indian motifs. Comfortable for daily wear and festive occasions. Available in multiple sizes.', 
      price: 899, category: 'clothing', stock: 45, seller: seller1._id, sellerName: "Priya's Boutique",
      tags: ['cotton', 'handwoven', 'traditional'], images: [],
      ratings: { average: 4.5, count: 23 }
    },
    {
      name: 'Leather Crossbody Bag', description: 'Genuine leather crossbody bag with adjustable strap. Fits essentials perfectly. Hand-stitched with premium quality hardware.',
      price: 1499, category: 'accessories', stock: 20, seller: seller1._id, sellerName: "Priya's Boutique",
      tags: ['leather', 'bag', 'handmade'], images: [],
      ratings: { average: 4.8, count: 15 }
    },
    {
      name: 'Block Print Saree', description: 'Elegant block print saree in natural dyes. Each piece is unique. 5.5 meters with matching blouse piece.',
      price: 2499, category: 'clothing', stock: 15, seller: seller1._id, sellerName: "Priya's Boutique",
      tags: ['saree', 'blockprint', 'ethnic'], images: [],
      ratings: { average: 4.7, count: 31 }
    },
    {
      name: 'Wireless Earbuds Pro', description: 'Premium wireless earbuds with 30-hour battery life, ANC, and crystal-clear audio. IPX5 water resistant.',
      price: 3999, category: 'electronics', stock: 30, seller: seller2._id, sellerName: "Rahul's Electronics",
      tags: ['wireless', 'earbuds', 'audio'], images: [],
      ratings: { average: 4.3, count: 48 }
    },
    {
      name: 'Smart Watch Series 5', description: 'Feature-packed smartwatch with health monitoring, GPS, sleep tracking and 7-day battery. Compatible with iOS & Android.',
      price: 8999, category: 'electronics', stock: 12, seller: seller2._id, sellerName: "Rahul's Electronics",
      tags: ['smartwatch', 'fitness', 'gadget'], images: [],
      ratings: { average: 4.6, count: 62 }
    },
    {
      name: 'Kolhapuri Chappal', description: 'Authentic Kolhapuri leather sandals, handcrafted by artisans. Durable and stylish. Available sizes 6-11.',
      price: 799, category: 'footwear', stock: 60, seller: seller1._id, sellerName: "Priya's Boutique",
      tags: ['kolhapuri', 'leather', 'handmade'], images: [],
      ratings: { average: 4.4, count: 19 }
    },
    {
      name: 'Bamboo Desk Organizer', description: 'Eco-friendly bamboo desk organizer with 5 compartments. Perfect for home and office. Sustainable and stylish.',
      price: 599, category: 'home', stock: 35, seller: seller2._id, sellerName: "Rahul's Electronics",
      tags: ['bamboo', 'eco', 'organizer'], images: [],
      ratings: { average: 4.2, count: 11 }
    },
    {
      name: 'Rose Hip Face Serum', description: 'Cold-pressed rose hip oil serum enriched with Vitamin C and E. Natural, organic formula for glowing skin.',
      price: 699, category: 'beauty', stock: 50, seller: seller1._id, sellerName: "Priya's Boutique",
      tags: ['organic', 'skincare', 'rosehip'], images: [],
      ratings: { average: 4.9, count: 77 }
    }
  ];

  await Product.insertMany(products);

  console.log('🌱 Seed complete!');
  console.log('');
  console.log('👤 Demo Accounts:');
  console.log('   Buyer:  buyer@demo.com  / demo123');
  console.log('   Seller: seller@demo.com / demo123');
  console.log('   Admin:  admin@demo.com  / demo123');
  console.log('');
  console.log(`📦 Created ${products.length} products`);

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
