require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Category = require('../models/Category');
const Brand = require('../models/Brand');
const Product = require('../models/Product');
const Slider = require('../models/Slider');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URL);
  console.log('✅ MongoDB Connected for seeding');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await User.deleteMany({});
  await Category.deleteMany({});
  await Brand.deleteMany({});
  await Product.deleteMany({});
  await Slider.deleteMany({});

  console.log('🗑️  Cleared existing data');

  // Seed Users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const customerPassword = await bcrypt.hash('123456', 10);
  await User.insertMany([
    { name: 'Admin', email: 'admin@govindsweets.com', phone: '9876543210', password: adminPassword, role: 'admin', gender: 'male' },
    { name: 'Rahul Kumar', email: 'customer@gmail.com', phone: '9876543211', password: customerPassword, role: 'customer', gender: 'male', city: 'Jabalpur', state: 'Madhya Pradesh', pincode: '482001' },
  ]);
  console.log('✅ Users seeded');

  // Seed Categories
  const categories = await Category.insertMany([
    { name: 'Kaju Sweets', slug: 'kaju-sweets', image: 'https://placehold.co/400x400/C8421B/white?text=Kaju', status: 1 },
    { name: 'Chocolate Sweets', slug: 'chocolate-sweets', image: 'https://placehold.co/400x400/7B3F00/white?text=Choco', status: 1 },
    { name: 'Festival Specials', slug: 'festival-specials', image: 'https://placehold.co/400x400/D4AC0D/white?text=Festival', status: 1 },
    { name: 'Dry Fruit Sweets', slug: 'dry-fruit-sweets', image: 'https://placehold.co/400x400/8B4513/white?text=DryFruit', status: 1 },
    { name: 'Sugar Free', slug: 'sugar-free', image: 'https://placehold.co/400x400/2D7A22/white?text=SugarFree', status: 1 },
  ]);
  console.log('✅ Categories seeded');

  // Seed Brands
  const brands = await Brand.insertMany([
    { name: 'Govind Sweets', slug: 'govind-sweets', description: 'Our signature handmade sweets', status: 1 },
    { name: 'Premium Collection', slug: 'premium-collection', description: 'Premium quality sweets', status: 1 },
    { name: 'Classic Range', slug: 'classic-range', description: 'Traditional classic sweets', status: 1 },
  ]);
  console.log('✅ Brands seeded');

  // Seed Products (10 Indian sweets)
  const products = [
    {
      name: 'Kaju Katli', slug: 'kaju-katli',
      description: 'Premium cashew fudge made with finest quality kaju. A timeless Indian sweet loved by all. Made fresh daily with pure ghee and silver varq.',
      category_id: categories[0]._id, brand_id: brands[0]._id,
      main_image: 'https://placehold.co/500x500/F5E6D3/C8421B?text=Kaju+Katli',
      is_featured: true, is_new_arrival: true, status: 1,
      variants: [
        { sku: 'KK-250', size_label: '250g', price: 350, sale_price: 299, stock: 50, images: ['https://placehold.co/500x500/F5E6D3/C8421B?text=KK+250g'] },
        { sku: 'KK-500', size_label: '500g', price: 650, sale_price: 579, stock: 30, images: ['https://placehold.co/500x500/F5E6D3/C8421B?text=KK+500g'] },
        { sku: 'KK-1KG', size_label: '1kg', price: 1200, sale_price: 1099, stock: 20, images: ['https://placehold.co/500x500/F5E6D3/C8421B?text=KK+1kg'] },
      ],
    },
    {
      name: 'Gulab Jamun', slug: 'gulab-jamun',
      description: 'Soft, melt-in-your-mouth gulab jamuns soaked in sugar syrup flavored with rose water and cardamom. A beloved Indian dessert.',
      category_id: categories[2]._id, brand_id: brands[0]._id,
      main_image: 'https://placehold.co/500x500/8B1A1A/white?text=Gulab+Jamun',
      is_featured: true, is_trending: true, status: 1,
      variants: [
        { sku: 'GJ-500', size_label: '500g (12 pcs)', price: 280, sale_price: 249, stock: 40, images: ['https://placehold.co/500x500/8B1A1A/white?text=GJ+12pc'] },
        { sku: 'GJ-1KG', size_label: '1kg (24 pcs)', price: 520, sale_price: 469, stock: 25, images: ['https://placehold.co/500x500/8B1A1A/white?text=GJ+24pc'] },
      ],
    },
    {
      name: 'Rasgulla', slug: 'rasgulla',
      description: 'Light and spongy Bengali rasgulla made from fresh chhena, soaked in light sugar syrup. Refreshing and delightful.',
      category_id: categories[2]._id, brand_id: brands[2]._id,
      main_image: 'https://placehold.co/500x500/E8F5E9/2D4A22?text=Rasgulla',
      is_trending: true, status: 1,
      variants: [
        { sku: 'RG-500', size_label: '500g (10 pcs)', price: 220, sale_price: 199, stock: 35, images: ['https://placehold.co/500x500/E8F5E9/2D4A22?text=RG+10pc'] },
        { sku: 'RG-1KG', size_label: '1kg (20 pcs)', price: 420, sale_price: 379, stock: 20, images: ['https://placehold.co/500x500/E8F5E9/2D4A22?text=RG+20pc'] },
      ],
    },
    {
      name: 'Besan Ladoo', slug: 'besan-ladoo',
      description: 'Traditional roasted gram flour ladoos made with pure ghee and dry fruits. A perfect festive sweet for all occasions.',
      category_id: categories[2]._id, brand_id: brands[0]._id,
      main_image: 'https://placehold.co/500x500/D4AC0D/white?text=Besan+Ladoo',
      is_featured: true, is_new_arrival: true, status: 1,
      variants: [
        { sku: 'BL-250', size_label: '250g', price: 200, sale_price: 179, stock: 60, images: ['https://placehold.co/500x500/D4AC0D/white?text=BL+250g'] },
        { sku: 'BL-500', size_label: '500g', price: 380, sale_price: 339, stock: 40, images: ['https://placehold.co/500x500/D4AC0D/white?text=BL+500g'] },
        { sku: 'BL-1KG', size_label: '1kg', price: 720, sale_price: 649, stock: 25, images: ['https://placehold.co/500x500/D4AC0D/white?text=BL+1kg'] },
      ],
    },
    {
      name: 'Kaju Barfi', slug: 'kaju-barfi',
      description: 'Rich and creamy cashew fudge squares, garnished with pistachios and silver varq. A premium gift choice.',
      category_id: categories[0]._id, brand_id: brands[1]._id,
      main_image: 'https://placehold.co/500x500/FFF8DC/8B6914?text=Kaju+Barfi',
      is_featured: true, is_trending: true, status: 1,
      variants: [
        { sku: 'KB-250', size_label: '250g', price: 320, sale_price: 289, stock: 45, images: ['https://placehold.co/500x500/FFF8DC/8B6914?text=KB+250g'] },
        { sku: 'KB-500', size_label: '500g', price: 600, sale_price: 549, stock: 30, images: ['https://placehold.co/500x500/FFF8DC/8B6914?text=KB+500g'] },
      ],
    },
    {
      name: 'Chocolate Burfi', slug: 'chocolate-burfi',
      description: 'A modern twist on traditional burfi — rich chocolate flavored with cardamom, made with finest cocoa and pure milk.',
      category_id: categories[1]._id, brand_id: brands[1]._id,
      main_image: 'https://placehold.co/500x500/3D1C02/white?text=Choco+Burfi',
      is_trending: true, is_new_arrival: true, status: 1,
      variants: [
        { sku: 'CB-250', size_label: '250g', price: 280, sale_price: 249, stock: 50, images: ['https://placehold.co/500x500/3D1C02/white?text=CB+250g'] },
        { sku: 'CB-500', size_label: '500g', price: 520, sale_price: 469, stock: 30, images: ['https://placehold.co/500x500/3D1C02/white?text=CB+500g'] },
      ],
    },
    {
      name: 'Dry Fruit Mix Barfi', slug: 'dry-fruit-mix-barfi',
      description: 'Luxurious barfi loaded with premium dry fruits — almonds, cashews, pistachios, and raisins. Perfect for gifting.',
      category_id: categories[3]._id, brand_id: brands[1]._id,
      main_image: 'https://placehold.co/500x500/8B4513/white?text=Dry+Fruit',
      is_featured: true, status: 1,
      variants: [
        { sku: 'DFB-250', size_label: '250g', price: 450, sale_price: 399, stock: 35, images: ['https://placehold.co/500x500/8B4513/white?text=DFB+250g'] },
        { sku: 'DFB-500', size_label: '500g', price: 850, sale_price: 779, stock: 20, images: ['https://placehold.co/500x500/8B4513/white?text=DFB+500g'] },
        { sku: 'DFB-1KG', size_label: '1kg', price: 1600, sale_price: 1449, stock: 15, images: ['https://placehold.co/500x500/8B4513/white?text=DFB+1kg'] },
      ],
    },
    {
      name: 'Sugar Free Kaju Katli', slug: 'sugar-free-kaju-katli',
      description: 'All the goodness of traditional kaju katli without sugar! Made with stevia, perfect for diabetics and health-conscious sweet lovers.',
      category_id: categories[4]._id, brand_id: brands[0]._id,
      main_image: 'https://placehold.co/500x500/E8F5E9/2D7A22?text=SF+Kaju',
      is_new_arrival: true, status: 1,
      variants: [
        { sku: 'SFK-250', size_label: '250g', price: 420, sale_price: 379, stock: 25, images: ['https://placehold.co/500x500/E8F5E9/2D7A22?text=SF+250g'] },
        { sku: 'SFK-500', size_label: '500g', price: 780, sale_price: 699, stock: 15, images: ['https://placehold.co/500x500/E8F5E9/2D7A22?text=SF+500g'] },
      ],
    },
    {
      name: 'Motichoor Ladoo', slug: 'motichoor-ladoo',
      description: 'Delicate, melt-in-mouth motichoor ladoos with tiny boondi pearls. Flavored with saffron and cardamom.',
      category_id: categories[2]._id, brand_id: brands[2]._id,
      main_image: 'https://placehold.co/500x500/FF8C00/white?text=Motichoor',
      is_trending: true, status: 1,
      variants: [
        { sku: 'ML-500', size_label: '500g', price: 260, sale_price: 229, stock: 45, images: ['https://placehold.co/500x500/FF8C00/white?text=ML+500g'] },
        { sku: 'ML-1KG', size_label: '1kg', price: 480, sale_price: 429, stock: 30, images: ['https://placehold.co/500x500/FF8C00/white?text=ML+1kg'] },
      ],
    },
    {
      name: 'Pista Barfi', slug: 'pista-barfi',
      description: 'Premium pistachio fudge with vibrant green color and rich nutty flavor. A festive favourite made with pure kesar pista.',
      category_id: categories[3]._id, brand_id: brands[1]._id,
      main_image: 'https://placehold.co/500x500/90EE90/006400?text=Pista+Barfi',
      is_featured: true, is_new_arrival: true, status: 1,
      variants: [
        { sku: 'PB-250', size_label: '250g', price: 380, sale_price: 339, stock: 40, images: ['https://placehold.co/500x500/90EE90/006400?text=PB+250g'] },
        { sku: 'PB-500', size_label: '500g', price: 720, sale_price: 649, stock: 25, images: ['https://placehold.co/500x500/90EE90/006400?text=PB+500g'] },
        { sku: 'PB-1KG', size_label: '1kg', price: 1380, sale_price: 1249, stock: 12, images: ['https://placehold.co/500x500/90EE90/006400?text=PB+1kg'] },
      ],
    },
  ];

  await Product.insertMany(products);
  console.log('✅ Products seeded (10 Indian sweets)');

  // Seed Sliders
  await Slider.insertMany([
    {
      title: 'Pure Sweets, Pure Love',
      subtitle: 'Handcrafted Indian sweets made with love & finest ingredients',
      image: 'https://placehold.co/1400x500/C8421B/white?text=Govind+Sweets+%7C+Pure+Sweets+Pure+Love',
      url: '/products',
      button_text: 'Shop Now',
      status: 1,
    },
    {
      title: 'Festival Special Hampers',
      subtitle: 'Gift your loved ones the sweetness of tradition',
      image: 'https://placehold.co/1400x500/D4AC0D/white?text=Festival+Special+Hampers',
      url: '/products?is_featured=true',
      button_text: 'Explore Gifts',
      status: 1,
    },
    {
      title: 'Sugar Free Collection',
      subtitle: 'Enjoy sweets without guilt — made with stevia & natural sweeteners',
      image: 'https://placehold.co/1400x500/2D4A22/white?text=Sugar+Free+Collection',
      url: '/products?category_id=sugar-free',
      button_text: 'Shop Sugar Free',
      status: 1,
    },
  ]);
  console.log('✅ Sliders seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log('📧 Admin: admin@govindsweets.com / admin123');
  console.log('📧 Customer: customer@gmail.com / 123456');
  process.exit(0);
};

seedData().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
