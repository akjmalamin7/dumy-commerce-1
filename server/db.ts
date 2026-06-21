import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';

// Initial products matching src/data.ts
export const DEFAULT_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Premium Semi-Fit Cotton Panjabi',
    banglaName: 'প্রিমিয়াম সেমি-ফিট কটন পাঞ্জাবি',
    description: '100% fine cotton fabric, perfect for festive wear and regular elegance. Detailed embroidery work on collar.',
    banglaDescription: '১০০% ফাইন সুতি কাপড়ে তৈরি, উৎসবের দিন বা ক্যাজুয়াল পরিধানের জন্য চমৎকার। কলার ও বুকে চমৎকার এমব্রয়ডারি করা।',
    category: 'fashion',
    brand: 'Anjans',
    stockCount: 25,
    price: 1850,
    image: 'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&q=80&w=600',
    isStock: true,
    rating: 4.8,
    reviewsCount: 124
  },
  {
    id: 'prod-2',
    name: 'Wild Flower Honey (Sundarbans)',
    banglaName: 'সুন্দরবনের খাঁটি খলিশা ফুলের মধু',
    description: '100% pure and raw organic honey collected fresh from the deep honeycombs of the Sundarbans mangrove forest.',
    banglaDescription: 'সুন্দরবনের গভীর জঙ্গল থেকে সংগৃহীত শতভাগ খাঁটি ও প্রাকৃতিক খলিশা ফুলের মধু। কোনো প্রকার কৃত্রিম মিষ্টি বা প্রিজারভেটিভ নেই।',
    category: 'organic',
    brand: 'Sundarban Organic',
    stockCount: 8,
    price: 950,
    image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&q=80&w=600',
    isStock: true,
    rating: 4.9,
    reviewsCount: 88
  },
  {
    id: 'prod-3',
    name: 'Nordic Bass Pro Wireless Headphones',
    banglaName: 'নরডিক বাস প্রো ওয়্যারলেস হেডফোন',
    description: 'Active Noise Cancelling (ANC), 40-hour battery life with immersive studio sound quality and comfort padding.',
    banglaDescription: 'অ্যাক্টিভ নয়েজ ক্যান্সেলেশন (ANC) সহ ৪০ ঘণ্টার ব্যাটারি ব্যাকআপ, ট্রু-স্টুডিও সাউন্ড কোয়ালিটি ও নরম আরামদায়ক কুশন।',
    category: 'electronics',
    brand: 'Nordic',
    stockCount: 3,
    price: 3499,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=600',
    isStock: true,
    rating: 4.7,
    reviewsCount: 156
  },
  {
    id: 'prod-4',
    name: 'Genuine Leather Bi-Fold Wallet',
    banglaName: 'জেনুইন লেদার বাই-ফোল্ড ওয়ালেট',
    description: 'Handcrafted from full-grain Bangladeshi cowhide leather. Includes multiple card slots and secure cash pocket.',
    banglaDescription: 'বাংলাদেশের ফুল-গ্রেইন ডেইরি লেদার দিয়ে সম্পূর্ণ হাতে তৈরি ওয়ালেট। আকর্ষণীয় এবং স্থায়ী ফিনিশিং।',
    category: 'accessories',
    brand: 'Bengal Leather',
    stockCount: 0,
    price: 1200,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=600',
    isStock: false,
    rating: 4.6,
    reviewsCount: 72
  },
  {
    id: 'prod-5',
    name: 'Handloom Pure Jamdani Saree',
    banglaName: 'হাতে বোনা খাঁটি হাফ-সিল্ক জামদানি শাড়ি',
    description: 'Traditional Dhakai geometric motifs, intricately hand-woven by local weavers of Rupganj. Soft and lightweight.',
    banglaDescription: 'রূপগঞ্জের স্থানীয় দক্ষ তাঁতিদের নিখুঁত হাতের কাজ, ঐতিহ্যবাহী নকশায় সমৃদ্ধ হাফ-সিল্ক আরামদায়ক জামদানি শাড়ি।',
    category: 'fashion',
    brand: 'Dhakai Heritage',
    stockCount: 15,
    price: 4500,
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=600',
    isStock: true,
    rating: 4.9,
    reviewsCount: 42
  },
  {
    id: 'prod-6',
    name: 'Srimangal Premium Orthodox Black Tea',
    banglaName: 'শ্রীমঙ্গল প্রিমিয়াম ব্ল্যাক টি লুজ',
    description: 'Whole leaf black tea from the finest tea gardens of Srimangal. Rich amber color with robust, malty aroma.',
    banglaDescription: 'চায়ের রাজধানী শ্রীমঙ্গলের সেরা বাগান থেকে বাছাইকৃত পাতার ব্ল্যাক টি। চমৎকার কড়া লিকার ও রিফ্রেশিং সুবাস।',
    category: 'organic',
    brand: 'Srimangal Estates',
    stockCount: 45,
    price: 420,
    image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=600',
    isStock: true,
    rating: 4.5,
    reviewsCount: 64
  }
];

// Connection state flags
export let isMongoConnected = false;

// 1. Mongoose schemas
const MongooseProductSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  banglaName: { type: String },
  description: { type: String, required: true },
  banglaDescription: { type: String },
  category: { type: String, required: true },
  brand: { type: String, default: 'General' },
  stockCount: { type: Number, default: 10 },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  isStock: { type: Boolean, default: true },
  rating: { type: Number, default: 4.5 },
  reviewsCount: { type: Number, default: 0 }
});

const MongooseInvoiceSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  date: { type: String, required: true },
  items: [
    {
      product: {
        id: String,
        name: String,
        banglaName: String,
        description: String,
        category: String,
        brand: String,
        stockCount: Number,
        price: Number,
        image: String,
        isStock: Boolean
      },
      quantity: Number
    }
  ],
  billingDetails: {
    name: String,
    phone: String,
    email: String,
    address: String,
    city: String,
    area: String
  },
  paymentMethod: String,
  paymentStatus: String,
  subtotal: Number,
  deliveryCharge: Number,
  discount: Number,
  totalAmount: Number,
  estimatedDeliveryDate: String
});

export const MongoProduct = mongoose.models.Product || mongoose.model('Product', MongooseProductSchema);
export const MongoInvoice = mongoose.models.Invoice || mongoose.model('Invoice', MongooseInvoiceSchema);

// Memory database file fallback path
const FALLBACK_DB_PATH = path.join(process.cwd(), 'data-store.json');

// Memory Database init state
export let fallbackData = {
  products: [...DEFAULT_PRODUCTS],
  invoices: [] as any[]
};

// Load initial state if file is present
export const loadFallbackData = () => {
  try {
    if (fs.existsSync(FALLBACK_DB_PATH)) {
      const data = fs.readFileSync(FALLBACK_DB_PATH, 'utf-8');
      fallbackData = JSON.parse(data);
      console.log('--- Fallback Local Database Loaded Successfully ---');
    } else {
      // Write default products initially
      fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(fallbackData, null, 2));
    }
  } catch (error) {
    console.error('Error loading fallback database:', error);
  }
};

export const saveFallbackData = () => {
  try {
    fs.writeFileSync(FALLBACK_DB_PATH, JSON.stringify(fallbackData, null, 2));
  } catch (error) {
    console.error('Error writing fallback database:', error);
  }
};

// Start DB connection OR run fallback
export const initDatabase = async () => {
  loadFallbackData();

  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri) {
    console.log('Attempting to connect to MongoDB cluster...');
    try {
      await mongoose.connect(mongoUri);
      isMongoConnected = true;
      console.log('--- MongoDB Connected Successfully ---');
      
      // Seed default products to MongoDB if collection is empty
      const count = await MongoProduct.countDocuments();
      if (count === 0) {
        await MongoProduct.insertMany(DEFAULT_PRODUCTS);
        console.log('--- MongoDB Seeded With Default Products ---');
      }
    } catch (err) {
      console.error('--- MongoDB Connection Failed, using JSON Database ---', err);
      isMongoConnected = false;
    }
  } else {
    console.log('--- MONGODB_URI absent. Running in Secure Fallback Local JSON DB Mode ---');
    isMongoConnected = false;
  }
};
