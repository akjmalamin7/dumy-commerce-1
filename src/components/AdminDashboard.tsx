import { useState, useEffect, FormEvent } from 'react';
import { 
  BarChart3, 
  Package, 
  ShoppingBag, 
  TrendingUp, 
  Database, 
  Plus, 
  Trash2, 
  Check, 
  X, 
  RefreshCw, 
  AlertCircle, 
  Info,
  Layers,
  ArrowRight,
  Search,
  Building2,
  Sliders,
  Eye,
  ArrowUpRight,
  ShieldCheck,
  PlusCircle,
  MinusCircle
} from 'lucide-react';
import { Product, Invoice } from '../types';

interface AdminDashboardProps {
  onRefreshProducts: () => void;
}

export default function AdminDashboard({ onRefreshProducts }: AdminDashboardProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Invoice[]>([]);
  const [dbStatus, setDbStatus] = useState({ connected: false, mode: 'Loading...', timestamp: '' });
  
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  
  // Tab controls
  const [activeTab, setActiveTab] = useState<'products' | 'inventory' | 'orders' | 'brands-categories' | 'database'>('products');

  // Search & Filtering controls for products and inventory
  const [productSearch, setProductSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');

  // New product form states with Brand and Inventory inputs
  const [newProduct, setNewProduct] = useState({
    name: '',
    banglaName: '',
    description: '',
    banglaDescription: '',
    category: 'fashion',
    brand: '', // Added brand
    stockCount: '15', // Added stock count input string (default 15)
    price: '',
    image: '',
    isStock: true
  });
  
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load backend systems
  const fetchDbStatus = async () => {
    try {
      const res = await fetch('/api/sys/status');
      if (res.ok) {
        const data = await res.json();
        setDbStatus(data);
      }
    } catch (e) {
      console.error('Error getting DB status', e);
    }
  };

  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error('Error loading products', e);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    setIsLoadingOrders(true);
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error('Error loading orders', e);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const loadAll = () => {
    fetchDbStatus();
    fetchProducts();
    fetchOrders();
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Update product stock number directly + recalculate isStock status on database
  const updateProductStockAmount = async (productId: string, newCount: number) => {
    const updatedCount = Math.max(0, newCount);
    const isAvailable = updatedCount > 0;
    
    // Optimistic UI update
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, stockCount: updatedCount, isStock: isAvailable } : p));

    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          stockCount: updatedCount,
          isStock: isAvailable
        })
      });

      if (!res.ok) {
        // Shifting fallback reload on error
        fetchProducts();
      } else {
        onRefreshProducts();
      }
    } catch (e) {
      console.error('Error updating stock level', e);
      fetchProducts();
    }
  };

  // Toggle single item stock binary switch on backend
  const toggleStockSwitch = async (product: Product) => {
    try {
      const updatedStock = !product.isStock;
      // If toggled to true but stock count is 0, reset stock count to 10 automatically!
      const finalStockCount = updatedStock && (product.stockCount || 0) <= 0 ? 10 : (updatedStock ? product.stockCount || 10 : 0);
      
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          isStock: updatedStock,
          stockCount: finalStockCount
        })
      });

      if (res.ok) {
        setProducts(products.map(p => p.id === product.id ? { ...p, isStock: updatedStock, stockCount: finalStockCount } : p));
        onRefreshProducts();
      }
    } catch (e) {
      console.error('Error toggling product stock switch', e);
    }
  };

  // Delete product fully from Database
  const deleteProduct = async (id: string) => {
    if (!window.confirm('আপনি কি নিশ্চিত যে এই পণ্যটি মুছে ফেলতে চান? (Are you sure to delete this product?)')) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setProducts(products.filter(p => p.id !== id));
        onRefreshProducts();
      }
    } catch (e) {
      console.error('Error deleting product from database', e);
    }
  };

  // Toggle order payment status (Paid <-> Pending)
  const togglePaymentStatus = async (orderId: string, currentStatus: string) => {
    try {
      const nextStatus = currentStatus === 'Paid' ? 'Pending' : 'Paid';
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentStatus: nextStatus })
      });

      if (res.ok) {
        setOrders(orders.map(o => o.orderId === orderId ? { ...o, paymentStatus: nextStatus as any } : o));
      }
    } catch (e) {
      console.error('Error shifting order status', e);
    }
  };

  // Submit product creation
  const handleCreateProduct = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!newProduct.name || !newProduct.description || !newProduct.price || !newProduct.image) {
      setFormError('অনুগ্রহ করে পণ্যের নাম (ইংরেজি), দাম, ডেসক্রিপশন এবং ইমেজ লিঙ্ক পূরণ করুন।');
      return;
    }

    const priceNum = parseFloat(newProduct.price);
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError('পণ্যটির সঠিক মূল্য প্রদান করুন।');
      return;
    }

    const initialStock = parseInt(newProduct.stockCount, 10);
    if (isNaN(initialStock) || initialStock < 0) {
      setFormError('স্টক পরিমাণ অবশ্যই ০ বা তার বেশি হতে হবে।');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        ...newProduct,
        price: priceNum,
        brand: newProduct.brand.trim() || 'General Brand',
        stockCount: initialStock,
        isStock: initialStock > 0,
        id: 'prod-' + Date.now(),
        rating: 4.5 + Math.random() * 0.5,
        reviewsCount: Math.floor(5 + Math.random() * 45)
      };

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const addedProduct = await res.json();
        setProducts([addedProduct, ...products]);
        setFormSuccess('নতুন পণ্যটি ব্র্যান্ড ও স্টক সহ ডাটাবেজে সফলভাবে যুক্ত হয়েছে!');
        
        // Reset form
        setNewProduct({
          name: '',
          banglaName: '',
          description: '',
          banglaDescription: '',
          category: 'fashion',
          brand: '',
          stockCount: '15',
          price: '',
          image: '',
          isStock: true
        });
        
        onRefreshProducts();
      } else {
        setFormError('পণ্যটি যুক্ত করতে ডাটাবেজ কনেকশন ব্যর্থ হয়েছে।');
      }
    } catch (error) {
      setFormError('সার্ভারের সাথে সংযোগ স্থাপন করা সম্ভব হয়নি।');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Extract unique brands and categories from dynamic list of products
  const uniqueCategories: string[] = Array.from(new Set(products.map(p => (p.category || 'other') as string)));
  const uniqueBrands: string[] = Array.from(new Set(products.map(p => ((p.brand || 'General Brand').trim()) as string).filter(Boolean)));

  // Filter products by searching, category and brand filters
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      (product.banglaName || '').toLowerCase().includes(productSearch.toLowerCase()) ||
      (product.brand || '').toLowerCase().includes(productSearch.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    const matchesBrand = brandFilter === 'all' || (product.brand || 'General Brand').trim() === brandFilter;

    return matchesSearch && matchesCategory && matchesBrand;
  });

  // Calculate detailed dashboard KPI metrics
  const stats = {
    totalRevenue: orders
      .filter(o => o.paymentStatus === 'Paid')
      .reduce((sum, o) => sum + o.totalAmount, 0),
    totalOrders: orders.length,
    totalProducts: products.length,
    outOfStockCount: products.filter(p => !p.isStock || (p.stockCount !== undefined && p.stockCount === 0)).length,
    lowStockCount: products.filter(p => p.isStock && p.stockCount !== undefined && p.stockCount > 0 && p.stockCount <= 5).length,
    totalInventoryUnits: products.reduce((sum, p) => sum + (p.stockCount || 0), 0),
    paidOrders: orders.filter(o => o.paymentStatus === 'Paid').length,
    pendingOrders: orders.filter(o => o.paymentStatus === 'Pending' || o.paymentStatus === 'Failed').length,
  };

  // Brand analytical computation
  const brandStats = uniqueBrands.map(brandName => {
    const brandProducts = products.filter(p => (p.brand || 'General Brand').trim() === brandName);
    const totalQty = brandProducts.reduce((sum, p) => sum + (p.stockCount || 0), 0);
    const averagePrice = Math.round(brandProducts.reduce((sum, p) => sum + p.price, 0) / (brandProducts.length || 1));
    return {
      name: brandName,
      productCount: brandProducts.length,
      totalInventory: totalQty,
      avgPrice: averagePrice
    };
  });

  // Category analytical computation
  const categoryStats = uniqueCategories.map(catName => {
    const catProducts = products.filter(p => p.category === catName);
    const totalQty = catProducts.reduce((sum, p) => sum + (p.stockCount || 0), 0);
    const averagePrice = Math.round(catProducts.reduce((sum, p) => sum + p.price, 0) / (catProducts.length || 1));
    return {
      name: catName,
      productCount: catProducts.length,
      totalInventory: totalQty,
      avgPrice: averagePrice
    };
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Admin Control Banner & Mongoose Status Indicator */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200 pb-6 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800">
              🛡️ ব্যাকঅফিস ইআরপি সমাধান (ERP & Inventory Core)
            </span>
            <span className="inline-flex items-center justify-center rounded-full bg-slate-105 border border-slate-200 px-2.5 py-1 text-[10.5px] font-mono font-bold text-slate-500">
              v3.2 Stable
            </span>
          </div>
          <h2 className="mt-1.5 font-sans text-3xl font-extrabold tracking-tight text-slate-900">
            আমার বাজার এডমিন অ্যাপ্লিকেশন
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            পণ্যের সুনির্দিষ্ট ব্র্যান্ড, ক্যাটাগরি, রিয়েল-টাইম স্টক লেভেল এবং গ্রাহকের ইনভয়েস ট্র্যাক করার রিয়েল-টাইম কন্ট্রোল প্যানেল।
          </p>
        </div>

        {/* Database connectivity dashboard */}
        <div className="flex items-center gap-3 bg-slate-950 text-white rounded-2xl border border-slate-800 p-4 shadow-xl">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-slate-950 font-bold shrink-0 shadow-lg shadow-teal-500/20">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-[10px] uppercase font-bold text-slate-400 font-mono tracking-wider">Storage Engine:</span>
              <span className={`inline-block h-2 w-2 rounded-full ${dbStatus.connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400 animate-pulse'}`}></span>
            </div>
            <p className="font-mono text-xs font-black text-teal-400 mt-1">
              {dbStatus.mode}
            </p>
            <div className="flex gap-2 items-center mt-1">
              <button 
                onClick={loadAll} 
                className="text-[9.5px] text-teal-350 hover:text-white transition-colors flex items-center gap-1 font-bold cursor-pointer"
              >
                <RefreshCw className="h-2.5 w-2.5" /> ডেটা সিঙ্ক করুন (Force Sync)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Statistics Block */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        {/* Total revenue */}
        <div className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">রিয়েল-টাইম রেভিনিউ</p>
            <h4 className="font-sans text-2xl font-black text-slate-900 mt-0.5">
              ৳{stats.totalRevenue.toLocaleString()}
            </h4>
            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-md mt-1 inline-block">
              {stats.paidOrders}টি পেইড ইনভয়েস
            </span>
          </div>
        </div>

        {/* Total Orders Count */}
        <div className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600 shrink-0">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">মোট অর্ডার তালিকা</p>
            <h4 className="font-sans text-2xl font-black text-slate-900 mt-0.5">
              {stats.totalOrders} টি
            </h4>
            <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md mt-1 inline-block">
              {stats.pendingOrders}টি ডেলিভারি ফ্লো
            </span>
          </div>
        </div>

        {/* Total Products & Brand/Category counts */}
        <div className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 shrink-0">
            <Package className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">ক্যাটালগ বৈচিত্র্য</p>
            <h4 className="font-sans text-2xl font-black text-slate-900 mt-0.5">
              {stats.totalProducts} টি
            </h4>
            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-md mt-1 inline-block">
              {uniqueBrands.length} ব্র্যান্ড | {uniqueCategories.length} ক্যাটাগরি
            </span>
          </div>
        </div>

        {/* Inventory Units Tracking */}
        <div className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600 shrink-0">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">মোট মোট স্টক ইউনিট</p>
            <h4 className="font-sans text-2xl font-black text-slate-900 mt-0.5">
              {stats.totalInventoryUnits} টি
            </h4>
            <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded-md mt-1 inline-block">
              {stats.outOfStockCount}টি স্টক শেষ | {stats.lowStockCount}টি সতর্কবার্তা
            </span>
          </div>
        </div>
      </div>

      {/* Main Responsive Tabs Panel with Brands & Category stats added */}
      <div className="flex flex-wrap gap-1 md:gap-2 border-b border-slate-200 mb-8 pb-px">
        <button
          onClick={() => setActiveTab('products')}
          className={`cursor-pointer pb-3 px-4 text-xs md:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'products'
              ? 'border-teal-600 text-teal-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Package className="h-4 w-4" /> পণ্য যোগ ও তালিকা (Products)
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`cursor-pointer pb-3 px-4 text-xs md:text-sm font-bold border-b-2 transition-all flex items-center gap-2 relative ${
            activeTab === 'inventory'
              ? 'border-teal-600 text-teal-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="h-4 w-4" /> স্টক রি-অর্ডার ও ইনভেন্টরি (Inventory)
          {stats.lowStockCount > 0 && (
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping absolute -top-1 -right-1"></span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('brands-categories')}
          className={`cursor-pointer pb-3 px-4 text-xs md:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'brands-categories'
              ? 'border-teal-600 text-teal-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="h-4 w-4" /> ব্র্যান্ড ও ক্যাটাগরি ট্র্যাকার (Analytics)
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`cursor-pointer pb-3 px-4 text-xs md:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'border-teal-600 text-teal-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ShoppingBag className="h-4 w-4" /> কাস্টমার অর্ডার তালিকা (Orders)
          {stats.pendingOrders > 0 && (
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500 text-[9px] text-white font-mono font-bold px-1 ml-1">
              {stats.pendingOrders}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`cursor-pointer pb-3 px-4 text-xs md:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'database'
              ? 'border-teal-600 text-teal-700 font-black'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Database className="h-4 w-4" /> ডাটাবেজ সেটিংস (Mongoose Guide)
        </button>
      </div>

      {/* TAB 1: PRODUCT ADD & DETAILED CATALOGUE */}
      {activeTab === 'products' && (
        <div id="tab-products-editor" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Create product form column */}
          <div className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm h-fit">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
              <Plus className="h-5 w-5 text-teal-600" />
              <h3 className="font-sans text-base font-bold text-slate-800">নতুন পণ্য যোগ করুন (Product Setup)</h3>
            </div>

            {formError && (
              <div className="mb-4 flex gap-2 items-start rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="mb-4 flex gap-2 items-start rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-700">
                <Check className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{formSuccess}</span>
              </div>
            )}

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  পণ্যের নাম (ইংরেজি)*
                </label>
                <input
                  type="text"
                  placeholder="e.g. Traditional Dhakai Silk Panjabi"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/20"
                  id="form-product-name"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  পণ্যের নাম (বাংলা)
                </label>
                <input
                  type="text"
                  placeholder="যেমন: প্রিমিয়াম সিল্ক কটন পাঞ্জাবি"
                  value={newProduct.banglaName}
                  onChange={(e) => setNewProduct({ ...newProduct, banglaName: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/20"
                  id="form-product-bangla-name"
                />
              </div>

              {/* BRAND: Added Brand Name input */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1 flex items-center gap-1">
                  <Building2 className="h-3 w-3 text-indigo-500" /> প্রস্তুতকারক ব্র্যান্ড (Brand Name) *
                </label>
                <input
                  type="text"
                  placeholder="যেমন: Aarong, Yellow, Srimangal Premium"
                  value={newProduct.brand}
                  onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/20 font-medium"
                  id="form-product-brand"
                />
                <span className="text-[9.5px] text-slate-400 mt-1 block">
                  * পণ্যের ব্র্যান্ডিং যুক্ত করার ফলে কাস্টমার সহজে ফিল্টার করতে পারবে।
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Category Selector */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                    ক্যাটাগরি (Category)
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-sm focus:border-teal-500 focus:outline-none"
                    id="form-product-category"
                  >
                    <option value="fashion">👗 ফ্যাশন (Fashion)</option>
                    <option value="organic">🍯 অর্গানিক (Organic)</option>
                    <option value="electronics">🔌 ইলেকট্রনিক্স (Electronics)</option>
                    <option value="accessories">👜 এক্সেসরিজ (Accessories)</option>
                    <option value="home">🏠 হোম ও লিভিং (Home)</option>
                    <option value="other">📦 অন্যান্য (Other)</option>
                  </select>
                </div>

                {/* Stock Level Input */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                    স্টক পরিমাণ (Stock)*
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="যেমন: ১৫"
                    value={newProduct.stockCount}
                    onChange={(e) => setNewProduct({ ...newProduct, stockCount: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/20"
                    id="form-product-stock-count"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  খুচরা মূল্য (৳ BDT Price)*
                </label>
                <input
                  type="number"
                  placeholder="যেমন: ১২৫০"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/20 font-bold text-teal-800"
                  id="form-product-price"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  ইমেজ লিঙ্ক URL*
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-mono text-slate-600 focus:border-teal-500 focus:outline-none"
                  id="form-product-image"
                />
                <span 
                  className="text-[9.5px] text-teal-600 hover:text-teal-800 hover:underline block mt-1 cursor-pointer font-bold" 
                  onClick={() => setNewProduct({...newProduct, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600'})}
                >
                  💡 বা ক্লিক করে ডেমো স্নিকার্স ইমেজ লিঙ্ক ব্যবহার করুন
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  পণ্যের বর্ণনা (ইংরেজি ডেসক্রিপশন)*
                </label>
                <textarea
                  placeholder="Write clear features and specifications in English..."
                  rows={2}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  id="form-product-desc"
                ></textarea>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                  পণ্যের বর্ণনা (বাংলা ডেসক্রিপশন)
                </label>
                <textarea
                  placeholder="পণ্যটির আকর্ষণীয় বিবরণ ও প্রস্তুত উপাদান বাংলা ভাষায়..."
                  rows={2}
                  value={newProduct.banglaDescription}
                  onChange={(e) => setNewProduct({ ...newProduct, banglaDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-teal-500 focus:outline-none"
                  id="form-product-bangla-desc"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full cursor-pointer bg-slate-900 hover:bg-teal-600 text-white hover:text-slate-950 font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md focus:outline-none flex justify-center items-center gap-2 border border-slate-800 hover:border-teal-500"
                id="btn-submit-product"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" /> সাবমিট হচ্ছে...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> ডাটাবেজে যুক্ত করুন (Add to System)
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Product list column with Search, Brand and Category Filters */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-150 p-6 shadow-sm flex flex-col justify-between">
            <div>
              {/* Product search and filter toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 mb-5 gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Package className="h-5 w-5 text-teal-600" />
                    <h3 className="font-sans text-base font-bold text-slate-800">পণ্যের ক্যাটালগ ({filteredProducts.length}টি মেলা পণ্যাদি)</h3>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">সার্চ, ক্যাটাগরি এবং ব্র্যান্ড নির্বাচন করে ক্যাটালগ ফিল্টার করুন।</p>
                </div>
                
                <button
                  onClick={fetchProducts}
                  className="text-xs text-teal-600 hover:text-teal-700 flex items-center justify-center gap-1 font-bold cursor-pointer border border-teal-200/50 hover:bg-teal-50 rounded-lg px-2.5 py-1.5 self-start md:self-auto shrink-0 transition-colors"
                  id="btn-refresh-inventory"
                >
                  <RefreshCw className={`h-3 w-3 ${isLoadingProducts ? 'animate-spin' : ''}`} /> ডেটা রিফ্রেসার (Sync)
                </button>
              </div>

              {/* Advanced search and dropdown filter inputs */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-5">
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <Search className="h-3.5 w-3.5" />
                  </span>
                  <input
                    type="text"
                    placeholder="নাম বা ব্র্যান্ড খুজুন..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="w-full pl-9 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none bg-slate-50 focus:bg-white"
                  />
                </div>

                <div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none bg-slate-50"
                  >
                    <option value="all">🔍 সব ক্যাটাগরি (All Categories)</option>
                    {uniqueCategories.map(cat => (
                      <option key={cat} value={cat}>👗 {cat.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <select
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none bg-slate-50"
                  >
                    <option value="all">🏷️ সব ব্র্যান্ড (All Brands)</option>
                    {uniqueBrands.map(br => (
                      <option key={br} value={br}>🏢 {br}</option>
                    ))}
                  </select>
                </div>
              </div>

              {isLoadingProducts ? (
                <div className="flex flex-col items-center justify-center py-24">
                  <RefreshCw className="h-9 w-9 text-teal-600 animate-spin mb-3" />
                  <p className="text-slate-500 text-xs">সার্ভার প্রোডাক্ট ডেটাবেজ সিঙ্ক করা হচ্ছে...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="text-center py-20 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
                  <Package className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-slate-500 text-sm font-bold">কোনো পণ্য নির্দিষ্ট ফিল্টারে মেলেনি।</p>
                  <p className="text-slate-400 text-xs mt-1">অনুগ্রহ করে ভিন্ন কোনো ব্র্যান্ড, ক্যাটাগরি বা কিওয়ার্ড দিয়ে চেষ্টা করুন।</p>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-150 rounded-xl overflow-y-auto max-h-[500px]">
                  <table className="min-w-full divide-y divide-slate-150 text-left">
                    <thead className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase tracking-wider sticky top-0 z-10">
                      <tr>
                        <th className="px-4 py-3">ছবি / নাম</th>
                        <th className="px-4 py-3">ব্র্যান্ড ও ক্যাটাগরি</th>
                        <th className="px-4 py-3">খুচরা মূল্য</th>
                        <th className="px-4 py-3 text-center">স্টক কোয়ান্টিটি</th>
                        <th className="px-4 py-3 text-right">মুছে ফেলুন</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredProducts.map((product) => {
                        const isLow = product.isStock && (product.stockCount !== undefined) && product.stockCount > 0 && product.stockCount <= 5;
                        const isNone = !product.isStock || product.stockCount === 0;

                        return (
                          <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                            {/* Product basic elements */}
                            <td className="px-4 py-3 flex items-center gap-3">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="h-11 w-11 rounded-lg object-cover bg-slate-100 border border-slate-150 shrink-0"
                              />
                              <div className="max-w-[150px] sm:max-w-[190px]">
                                <p className="font-extrabold text-slate-800 leading-tight truncate">{product.name}</p>
                                {product.banglaName && (
                                  <p className="text-[10.5px] text-slate-400 truncate mt-0.5 font-medium">{product.banglaName}</p>
                                )}
                              </div>
                            </td>

                            {/* Brand and Category badges */}
                            <td className="px-4 py-3">
                              <span className="inline-block px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[9px] font-bold uppercase tracking-wider mb-1">
                                🏢 {product.brand || 'General'}
                              </span>
                              <br />
                              <span className="inline-block px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[9px] font-bold">
                                👗 {product.category}
                              </span>
                            </td>

                            <td className="px-4 py-3 font-extrabold text-slate-800">
                              ৳{product.price}
                            </td>

                            {/* Stock Level status switch */}
                            <td className="px-4 py-3 text-center">
                              <div className="flex flex-col items-center justify-center gap-1">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${
                                  isNone 
                                    ? 'bg-rose-50 text-rose-700 border-rose-250 animate-pulse'
                                    : isLow 
                                      ? 'bg-amber-50 text-amber-700 border-amber-250'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-250'
                                }`}>
                                  {isNone ? 'স্টক শেষ' : isLow ? `কম স্টক (${product.stockCount})` : `আছে (${product.stockCount || '১০+'})`}
                                </span>
                                <button
                                  onClick={() => toggleStockSwitch(product)}
                                  className="text-[9.5px] text-teal-600 hover:text-teal-800 tracking-tight font-bold underline cursor-pointer"
                                  title="স্টক স্ট্যাটাস অল্টার্নেট করুন"
                                >
                                  {product.isStock ? 'আউট করুন' : 'ইন-স্টক'}
                                </button>
                              </div>
                            </td>

                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => deleteProduct(product.id)}
                                className="cursor-pointer h-7 w-7 inline-flex items-center justify-center rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-650 transition-colors border border-transparent hover:border-rose-100"
                                title="পণ্য ডিলিট করুন"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            
            {/* Direct database file info footer */}
            <div className="border-t border-slate-100 pt-3 mt-4 text-[10.5px] text-slate-400 flex flex-wrap gap-2 justify-between items-center bg-slate-50 p-3 rounded-xl">
              <span>* পণ্য মুছে ফেললে বা যুক্ত করলে মেইন শপ পেজে সঙ্গে সঙ্গে প্রভাব পড়বে।</span>
              <span className="font-mono text-[9px]">JSON ENGINE POOL DB / MONGODB AUTOMATION STRIKE ACTIVE</span>
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: INVENTORY STOCK CONTROL PANEL */}
      {activeTab === 'inventory' && (
        <div id="tab-inventory-manager" className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-4 mb-6 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-indigo-650" />
                <h3 className="font-sans text-base font-extrabold text-slate-850">
                  রিয়েল-টাইম ইনভেন্টরি স্টক কন্ট্রোলার (Stock Level Manager)
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                এখানে সরাসরি ক্যাটালগ পণ্যের নিখুঁত স্টক সংখ্যা হ্রাস-বৃদ্ধি করতে পারবেন। মেইন শপে স্টক ০ হলে স্বয়ংক্রিয়ভাবে কার্ট বুকিং লক হয়ে যাবে।
              </p>
            </div>

            <div className="flex items-center gap-2 font-bold text-xs">
              <span className="text-slate-500">স্টক ফিল্টার:</span>
              <button 
                onClick={() => setProductSearch('')}
                className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg hover:bg-slate-200 transition-colors"
              >
                রিসেট অল সার্চ (Reset)
              </button>
            </div>
          </div>

          {/* Warning boxes for Out-of-Stock and Low-stock products */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex gap-3">
              <div className="h-9 w-9 bg-rose-100 text-rose-700 rounded-xl flex items-center justify-center shrink-0">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-rose-800 uppercase">স্টক শূন্য পণ্যসমূহ ({stats.outOfStockCount} টি)</h4>
                <p className="text-[11.5px] text-rose-700 mt-1">
                  এই পণ্যগুলোর স্টক কাস্টমার কার্টে বুক করার পূর্বে অবশ্যই বৃদ্ধি করুন নতুবা গ্রাহক কার্ট চেকআউট লক থাকবে।
                </p>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
              <div className="h-9 w-9 bg-amber-100 text-amber-700 rounded-xl flex items-center justify-center shrink-0">
                <Info className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-amber-800 uppercase">স্বল্প স্টক সতর্কতা ({stats.lowStockCount} টি)</h4>
                <p className="text-[11.5px] text-amber-750 mt-1">
                  এই পণ্যগুলোর স্টক পরিমাণ ৫ বা তার নিচে নেমে গিয়েছে। দ্রুত রি-অর্ডারিং মেকানিজম বা প্যানেল ব্যবহার করে স্টক বাড়িয়ে নিন।
                </p>
              </div>
            </div>
          </div>

          {/* Quick search panel */}
          <div className="relative mb-5 max-w-md">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search className="h-3.5 w-3.5" />
            </span>
            <input
              type="text"
              placeholder="স্টক ক্যাটালগে নাম বা প্রস্তুতকারক ব্রান্ড খুজুন..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="w-full pl-9 rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-teal-500 focus:outline-none bg-slate-50"
            />
          </div>

          {/* Inventory control listing */}
          <div className="overflow-x-auto border border-slate-150 rounded-xl">
            <table className="min-w-full divide-y divide-slate-150 text-left text-xs">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4.5">পণ্যের তথ্য</th>
                  <th className="px-6 py-4.5">ক্যাটাগরি</th>
                  <th className="px-6 py-4.5">ম্যানুফ্যাকচারার ব্র্যান্ড</th>
                  <th className="px-6 py-4.5 text-center">স্টক কোয়ান্টিটি (অ্যাকশন)</th>
                  <th className="px-6 py-4.5 text-center">স্টক স্ট্যাটাস লাইভ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredProducts.map((p) => {
                  const currentStock = p.stockCount === undefined ? 10 : p.stockCount;
                  
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <img 
                          src={p.image} 
                          alt={p.name} 
                          className="h-10 w-10 object-cover rounded-lg border border-slate-200 shrink-0" 
                        />
                        <div>
                          <p className="font-extrabold text-slate-850">{p.name}</p>
                          {p.banglaName && (
                            <p className="text-[10.5px] text-slate-400 mt-0.5">{p.banglaName}</p>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4 capitalize">
                        <span className="bg-slate-100 text-slate-600 font-extrabold text-[9.5px] px-2 py-0.5 rounded">
                          {p.category}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-indigo-700">
                          <Building2 className="h-3.5 w-3.5" />
                          <span className="font-bold underline text-[11px]">{p.brand || 'General Brand'}</span>
                        </div>
                      </td>

                      {/* Interactive Inventory Stock adjuster */}
                      <td className="px-6 py-4 text-center">
                        <div className="inline-flex items-center gap-3 bg-slate-50 rounded-xl px-3 py-1.5 border border-slate-200">
                          <button
                            onClick={() => updateProductStockAmount(p.id, currentStock - 1)}
                            className="cursor-pointer text-slate-500 hover:text-rose-650 hover:bg-rose-50 p-1 rounded-md transition-colors"
                            title="স্টক ১টি কমান (Decrement)"
                          >
                            <MinusCircle className="h-4.5 w-4.5" />
                          </button>
                          
                          <span className="font-mono text-sm font-black text-slate-900 w-8 inline-block select-none">
                            {currentStock}
                          </span>

                          <button
                            onClick={() => updateProductStockAmount(p.id, currentStock + 1)}
                            className="cursor-pointer text-slate-500 hover:text-emerald-650 hover:bg-emerald-50 p-1 rounded-md transition-colors"
                            title="স্টক ১টি বৃদ্ধি করুন (Increment)"
                          >
                            <PlusCircle className="h-4.5 w-4.5" />
                          </button>
                        </div>
                        <div className="text-[9px] text-slate-400 mt-1">
                          ক্লিক করে ইনস্ট্যান্ট অ্যাডজাস্ট করুন
                        </div>
                      </td>

                      {/* Stock Level state colored badges */}
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center">
                          {currentStock === 0 ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-rose-100 text-rose-800 border border-rose-200 rounded-full font-black text-[9.5px]">
                              🔴 স্টক শেষ (Out)
                            </span>
                          ) : currentStock <= 5 ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-850 border border-amber-200 rounded-full font-black text-[9.5px]">
                              🟡 পুনঃ স্টক প্রয়োজন ({currentStock})
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-850 border border-emerald-200 rounded-full font-black text-[9.5px]">
                              🟢 পর্যাপ্ত (In Stock)
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BRANDS & CATEGORIES TRACKING ANALYTICS */}
      {activeTab === 'brands-categories' && (
        <div id="tab-analytics" className="space-y-8">
          
          {/* Top Brand distribution tracker */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                <Building2 className="h-5 w-5 text-indigo-600" />
                <h3 className="font-sans text-base font-extrabold text-slate-800">প্রস্তুতকারক ব্র্যান্ড এনালাইটিক্স (Brand Metrics)</h3>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                পণ্যের ব্র্যান্ড অনুসারে আপনার শপের ইনভেন্টরি বিন্যাস এবং সংগৃহীত পণ্য সংখ্যাসমূহ।
              </p>

              <div className="space-y-4">
                {brandStats.map(brand => (
                  <div key={brand.name} className="bg-indigo-50/40 p-4.5 rounded-2xl border border-indigo-100/50 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-indigo-900">{brand.name}</span>
                        <span className="bg-indigo-100 text-indigo-800 text-[9.5px] font-bold px-1.5 py-0.5 rounded">
                          {brand.productCount}টি SKU
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">গড় খুচরা মূল্য: ৳{brand.avgPrice}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wide">মোট ইনভেন্টরি</span>
                      <span className="text-base font-black text-slate-900 font-mono mt-0.5 block">
                        {brand.totalInventory} টি
                      </span>
                    </div>
                  </div>
                ))}

                {brandStats.length === 0 && (
                  <p className="text-xs text-slate-450 italic text-center py-6">কোনো ব্র্যান্ড তথ্য পাওয়া যায়নি।</p>
                )}
              </div>
            </div>

            {/* Category distribution tracker */}
            <div className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-5">
                <BarChart3 className="h-5 w-5 text-teal-600" />
                <h3 className="font-sans text-base font-extrabold text-slate-800">ক্যাটাগরি ক্যাটালগ ট্র্যাক (Category Metrics)</h3>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                আপনার শপের প্রতিটি প্রধান ক্যাটাগরির সামগ্রিক পণ্য ইউনিট এবং মূল্যের বিস্তার।
              </p>

              <div className="space-y-4">
                {categoryStats.map(cat => (
                  <div key={cat.name} className="bg-teal-50/40 p-4.5 rounded-2xl border border-teal-100/50 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-teal-900 uppercase">{cat.name}</span>
                        <span className="bg-teal-100 text-teal-850 text-[9.5px] font-bold px-1.5 py-0.5 rounded">
                          {cat.productCount}টি মেলা
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">গড় রেঞ্জ: ৳{cat.avgPrice}</p>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wide">ইনভেন্টরি সাইজ</span>
                      <span className="text-base font-black text-slate-900 font-mono mt-0.5 block">
                        {cat.totalInventory} টি
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Quick guide on adding elements */}
          <div className="bg-slate-900 text-slate-300 rounded-3xl p-6 border border-slate-800 flex items-center gap-5 justify-between flex-wrap">
            <div className="max-w-2xl">
              <h4 className="text-sm font-extrabold text-white">কিভাবে ব্র্যান্ড ও ক্যাটাগরি তৈরি করবেন?</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                আপনার ক্যাটাগরি এবং ব্র্যান্ড আলাদা ডেক্লারেশন সিকোয়েন্স বা টেবিল ছাড়া সরাসরি প্রথম ট্যাবের ফর্ম হতে পণ্য ইনপুট করার সময় ব্র্যান্ডের বিবরণ এবং ক্যাটাগরি সিলেক্ট করলেই ডাটাবেজ সিস্টেম সেটিকে রেজিস্টার এবং সিঙ্ক করে নেবে।
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('products')} 
              className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-black px-4.5 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-teal-500/10"
            >
              এখনই যুক্ত করুন <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMER ORDERS LIST */}
      {activeTab === 'orders' && (
        <div id="tab-orders-management" className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-teal-600" />
              <h3 className="font-sans text-base font-bold text-slate-800">
                গ্রাহকদের রিয়েল-টাইম অর্ডার তালিকা ({orders.length}টি ইনভয়েস)
              </h3>
            </div>
            <button
              onClick={fetchOrders}
              className="text-xs text-teal-600 hover:text-teal-700 flex items-center gap-1 font-bold cursor-pointer"
              id="btn-refresh-orders"
            >
              <RefreshCw className={`h-3 w-3 ${isLoadingOrders ? 'animate-spin' : ''}`} /> ডেটা রিফ্রেশ (Refresh)
            </button>
          </div>

          {isLoadingOrders ? (
            <div className="flex flex-col items-center justify-center py-20">
              <RefreshCw className="h-8 w-8 text-slate-400 animate-spin mb-2" />
              <p className="text-slate-500 text-xs">নতুন অর্ডার তথ্য ডাটাবেজ থেকে ম্যাচ করা হচ্ছে...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <ShoppingBag className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">কোনো কাস্টমার অর্ডার পাওয়া যায়নি।</p>
              <p className="text-slate-400 text-xs mt-1">শপে গিয়ে অর্ডার দিলে তা সরাসরি এই প্যানেলে চলে আসবে।</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left">
                <thead>
                  <tr className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                    <th className="py-3 px-4">অর্ডার আইডি</th>
                    <th className="py-3 px-4">তারিখ</th>
                    <th className="py-3 px-4">গ্রাহক বিবরণ</th>
                    <th className="py-3 px-4">পণ্যসমূহসমূহ</th>
                    <th className="py-3 px-4">পেমেন্ট পদ্ধতি</th>
                    <th className="py-3 px-4 text-center">ইনভয়েস মূল্য</th>
                    <th className="py-3 px-4 text-center">পেমেন্ট অবস্থা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {orders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-4 font-mono font-bold text-teal-705">
                        {order.orderId}
                      </td>
                      <td className="py-4 px-4 text-slate-500">
                        {order.date}
                      </td>
                      <td className="py-4 px-4">
                        <p className="font-bold text-slate-800">{order.billingDetails.name}</p>
                        <p className="text-slate-500 font-mono text-[11px] mt-0.5">{order.billingDetails.phone}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[170px]" title={order.billingDetails.address}>
                          {order.billingDetails.address}, {order.billingDetails.city}
                        </p>
                      </td>
                      <td className="py-4 px-4">
                        <div className="space-y-1 max-w-[200px]">
                          {order.items.map((item, idx) => (
                            <p key={idx} className="text-slate-650 leading-tight">
                              • <span className="font-semibold text-slate-800">{item.product.name}</span> x {item.quantity}
                              {item.product.brand && <span className="text-[9px] text-indigo-500 ml-1">({item.product.brand})</span>}
                            </p>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 uppercase">
                          {order.paymentMethod}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center font-bold text-slate-800">
                        ৳{order.totalAmount.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => togglePaymentStatus(order.orderId, order.paymentStatus)}
                          className={`cursor-pointer inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10.5px] font-extrabold border transition-all ${
                            order.paymentStatus === 'Paid'
                              ? 'bg-emerald-50 text-emerald-850 border-emerald-200'
                              : 'bg-amber-50 text-amber-850 border-amber-200'
                          }`}
                          title="ক্লিক করে পেমেন্ট অবস্থা পরিবর্তন করুন"
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${order.paymentStatus === 'Paid' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                          {order.paymentStatus === 'Paid' ? 'পরিশোধিত (Paid)' : 'বাকি (Pending)'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: DATABASE CONTROL GUIDE */}
      {activeTab === 'database' && (
        <div id="tab-database-guide" className="bg-white rounded-2xl border border-slate-150 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Database className="h-5 w-5 text-indigo-650" />
            <h3 className="font-sans text-lg font-bold text-slate-855">
              মঙ্গোডিবি এমব্লেড এবং ক্লাউড এটলাস সংযোগ গাইড (Mongoose Atlas Integration)
            </h3>
          </div>

          <div className="bg-slate-50 border-l-4 border-amber-500 p-4 rounded-r-xl mb-6">
            <div className="flex gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-900 leading-tight">
                  অটোমেটিক লোকাল ডাবল ডাটাবেজ সিস্টেম (Smart Failover active):
                </p>
                <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                  যদি আপনার নিজস্ব মঙ্গোডিবি ইউআরআই (`MONGODB_URI`) সেটআপ করা না থাকে, তাহলে আমাদের Express সার্ভারটি স্বয়ংক্রিয়ভাবে ডাটা লস রোধ করার প্রোটোকল ব্যবহার করে। এটি সম্পূর্ণ লোকাল ডাটা ফাইল ডাটাবেজ (`data-store.json`) তৈরি করে সমস্ত প্রোডাক্ট যোগ, ডিলিট এবং অর্ডার ট্র্যাকিং পরিচালনা করে। আপনার অ্যাপ কখনোই ক্র্যাশ হবে না এবং সব ডেমো ফিচার কাজ করবে!
                </p>
              </div>
            </div>
          </div>

          <h4 className="text-sm font-bold text-slate-700 mb-2">সংযোগ স্থাপন করার সঠিক পদ্ধতি:</h4>
          <div className="space-y-4 text-xs text-slate-600 leading-relaxed max-w-4xl">
            <div className="flex items-start gap-4">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-705">
                1
              </div>
              <div>
                <p className="font-bold text-slate-800">মঙ্গোডিবি ক্লাউড ডাটাবেজ তৈরি করুন:</p>
                <p>MongoDB Atlas (https://www.mongodb.com/atlas) এ একটি বিনামূল্যে অ্যাকাউন্ট খুলে নতুন ক্লাস্টার ডেমো ডেটাবেজ হোস্ট করুন।</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-705">
                2
              </div>
              <div>
                <p className="font-bold text-slate-800">কানেকশন স্ট্রিং লাভ করুন:</p>
                <p>কানেক্ট বাটনে ক্লিক করে 'Drivers' নির্বাচন করুন ও কানেকশন স্ট্রিংটি সংগ্রহ করুন, যেমন: 
                  <code className="block bg-slate-105 font-mono p-2 rounded mt-1 select-all">
                    mongodb+srv://&lt;username&gt;:&lt;password&gt;@cluster0.abcde.mongodb.net/amar-bazar?retryWrites=true&w=majority
                  </code>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-705">
                3
              </div>
              <div>
                <p className="font-bold text-slate-800">গুগল এআই স্টুডিও সিক্রেট প্যানেল ব্যবহার করুন:</p>
                <p>বামের দিকে বা সেটিংসের পাশে "Secrets" প্যানেল ওপেন করুন। একটি নতুন সিক্রেট ভ্যারিয়েবল অ্যাড করুন যার নাম হবে <code className="font-bold font-mono bg-amber-50 px-1 border border-amber-200">MONGODB_URI</code> এবং মান হিসেবে আপনার ওপরে প্রাপ্ত সম্পূর্ণ কানেকশন লিঙ্ক বসিয়ে দিন।</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-bold text-slate-705">
                4
              </div>
              <div>
                <p className="font-bold text-slate-800">রিলোড ও সিঙ্ক করুন:</p>
                <p>আপনার কোড অটো-আপডেট হবে, এবং পরবর্তী রিফ্রেশে উপরের স্ট্যাটাস পরিবর্তন হয়ে <span className="bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded text-[10px]">Mongoose Atlas Mode</span> এ পরিণত হবে। সমস্ত ডেটা আপনার ক্লাউড ডাটাবেজের সাথে কনেক্টেড হয়ে সংরক্ষিত থাকবে!</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
