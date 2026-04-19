require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./db');
const User = require('../models/User');
const Product = require('../models/Product');

const products = [
  { name: 'Wireless Noise-Cancelling Headphones', price: 299, category: 'Electronics', description: 'Premium over-ear headphones with 30hr battery life, active noise cancellation, and studio-quality sound. Foldable design with memory foam cushions.', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600', stock: 50, featured: true, rating: 4.8, numReviews: 124 },
  { name: 'Minimalist Leather Watch', price: 189, category: 'Accessories', description: 'Swiss-inspired quartz movement with genuine Italian leather strap. Water resistant to 30m. Scratch-resistant sapphire crystal glass.', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600', stock: 30, featured: true, rating: 4.7, numReviews: 89 },
  { name: 'Ultralight Running Shoes', price: 145, category: 'Footwear', description: 'Engineered mesh upper with responsive foam midsole. 20% lighter than standard running shoes. Available in 8 colorways.', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', stock: 75, featured: true, rating: 4.9, numReviews: 203 },
  { name: 'Ceramic Pour-Over Coffee Set', price: 68, category: 'Home', description: 'Hand-thrown ceramic dripper and carafe set. Includes 40 bleached filters. Perfect for single-origin pour-over brewing.', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600', stock: 40, featured: false, rating: 4.6, numReviews: 67 },
  { name: 'Mechanical Keyboard TKL', price: 159, category: 'Electronics', description: 'Tenkeyless layout with Cherry MX Red switches. PBT doubleshot keycaps, per-key RGB, USB-C detachable cable.', image: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600', stock: 25, featured: false, rating: 4.8, numReviews: 156 },
  { name: 'Linen Relaxed Blazer', price: 220, category: 'Clothing', description: 'Unstructured single-button blazer in premium Irish linen. Relaxed fit with patch pockets. Dry clean or hand wash.', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600', stock: 20, featured: true, rating: 4.5, numReviews: 44 },
  { name: 'Portable Bluetooth Speaker', price: 89, category: 'Electronics', description: '360° sound with dual passive radiators. IPX7 waterproof, 12hr playtime, USB-C charging. Compact cylindrical design.', image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600', stock: 60, featured: false, rating: 4.4, numReviews: 98 },
  { name: 'Merino Wool Crew Sweater', price: 135, category: 'Clothing', description: '100% Merino wool, 18.5 micron. Temperature-regulating, odor-resistant. Ribbed collar, cuffs and hem. Machine washable.', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600', stock: 35, featured: false, rating: 4.7, numReviews: 71 },
  { name: 'Stainless Steel Water Bottle', price: 42, category: 'Home', description: 'Triple-wall vacuum insulation keeps cold 48hrs, hot 24hrs. 750ml capacity. BPA-free, leak-proof lid. Powder coat finish.', image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600', stock: 100, featured: false, rating: 4.6, numReviews: 189 },
  { name: 'Leather Bifold Wallet', price: 75, category: 'Accessories', description: 'Full-grain vegetable-tanned leather. 8 card slots, 2 bill compartments. RFID blocking. Gets better with age.', image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600', stock: 45, featured: false, rating: 4.8, numReviews: 112 },
  { name: 'Indoor Plant Pot Set', price: 55, category: 'Home', description: 'Set of 3 minimalist concrete-effect ceramic pots with drainage holes and bamboo saucers. Sizes: 10cm, 14cm, 18cm.', image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600', stock: 55, featured: false, rating: 4.5, numReviews: 38 },
  { name: 'Canvas Backpack 25L', price: 98, category: 'Accessories', description: 'Waxed canvas with full-grain leather trim. Laptop sleeve fits up to 16". YKK zippers throughout. Fits carry-on size.', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600', stock: 30, featured: true, rating: 4.7, numReviews: 85 }
];

const seed = async () => {
  await connectDB();
  await User.deleteMany();
  await Product.deleteMany();

  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  await User.create([
    { name: 'Admin User', email: 'admin@shopwave.com', password: adminPassword, role: 'admin' },
    { name: 'Jane Doe', email: 'jane@example.com', password: userPassword, role: 'user' }
  ]);

  await Product.insertMany(products);
  console.log('✅ Database seeded successfully');
  console.log('Admin: admin@shopwave.com / admin123');
  console.log('User:  jane@example.com / user123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
