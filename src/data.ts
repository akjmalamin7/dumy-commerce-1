import { Product } from './types';

export const CATEGORIES = [
  { id: 'all', name: 'সব প্রোডাক্ট', englishName: 'All Products' },
  { id: 'fashion', name: 'ফ্যাশন', englishName: 'Fashion' },
  { id: 'electronics', name: 'ইলেকট্রনিক্স', englishName: 'Electronics' },
  { id: 'organic', name: 'অর্গানিক ফুড', englishName: 'Organic Food' },
  { id: 'accessories', name: 'এক্সেসরিজ', englishName: 'Accessories' }
];

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Premium Semi-Fit Cotton Panjabi',
    banglaName: 'প্রিমিয়াম সেমি-ফিট কটন পাঞ্জাবি',
    description: '100% fine cotton fabric, perfect for festive wear and regular elegance. Detailed embroidery work on collar.',
    banglaDescription: '১০০% ফাইন সুতি কাপড়ে তৈরি, উৎসবের দিন বা ক্যাজুয়াল পরিধানের জন্য চমৎকার। কলার ও বুকে চমৎকার এমব্রয়ডারি করা।',
    category: 'fashion',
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
    price: 1200,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&q=80&w=600',
    isStock: true,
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
    price: 420,
    image: 'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&q=80&w=600',
    isStock: true,
    rating: 4.5,
    reviewsCount: 64
  },
  {
    id: 'prod-7',
    name: 'Classic Minimalist Leather Strap Watch',
    banglaName: 'ক্ল্যাসিক মিনিমালিস্ট লেদার ওয়াচ',
    description: 'Japanese quartz movement, elegant rose gold bezel with scratch-resistant glass and brown leather strap.',
    banglaDescription: 'জাপানি কোয়ার্টজ মুভমেন্ট, স্ক্র্যাচ-প্রতিরোধী স্যাফায়ার গ্লাস এবং আকর্ষণীয় কফি লেদার বেল্ট ওয়াচ।',
    category: 'accessories',
    price: 2600,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
    isStock: false,
    rating: 4.4,
    reviewsCount: 38
  },
  {
    id: 'prod-8',
    name: 'Smart Fitness Tracker Band 7',
    banglaName: 'স্মার্ট ফিটনেস ট্র্যাকার ব্যান্ড ৭',
    description: 'AMOLED display, Spo2 blood oxygen monitoring, 14-day battery life, and 5ATM water resistance.',
    banglaDescription: 'অ্যামোলেড ডিসপ্লে, ২৪ ঘণ্টা অক্সিজেন মনিটরিং রিডিং, ১৪ দিনের দীর্ঘ ব্যাটারি লাইফ ও সাঁতার উপযোগী ওয়াটার প্রুফ ডিজাইন।',
    category: 'electronics',
    price: 2850,
    image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?auto=format&fit=crop&q=80&w=600',
    isStock: true,
    rating: 4.7,
    reviewsCount: 110
  }
];
