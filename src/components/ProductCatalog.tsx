import { useState, useMemo } from 'react';
import { Search, Star, Plus, Minus, AlertCircle, ShoppingCart } from 'lucide-react';
import { Product, CartItem } from '../types';
import { CATEGORIES } from '../data';

interface ProductCatalogProps {
  products: Product[];
  onAddToCart: (product: Product) => void;
  cart: CartItem[];
  onUpdateCartQty: (productId: string, qty: number) => void;
}

export default function ProductCatalog({
  products,
  onAddToCart,
  cart,
  onUpdateCartQty
}: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Find product occurrences in existing cart
  const cartQuants = useMemo(() => {
    const map: Record<string, number> = {};
    cart.forEach((item) => {
      map[item.product.id] = item.quantity;
    });
    return map;
  }, [cart]);

  // Filter products by category and search query
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        product.name.toLowerCase().includes(query) ||
        (product.banglaName && product.banglaName.includes(query)) ||
        product.description.toLowerCase().includes(query) ||
        (product.banglaDescription && product.banglaDescription.includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Banner / Intro */}
      <div className="relative overflow-hidden rounded-3xl bg-neutral-900 px-6 py-10 text-white shadow-xl sm:px-12 md:py-14">
        <div className="relative z-10 max-w-xl space-y-4">
          <span className="inline-flex items-center rounded-full bg-teal-500/20 px-3 py-1 text-xs font-bold text-teal-300">
            ৳ প্রিমিয়াম কালেকশন
          </span>
          <h2 className="font-sans text-3xl font-extrabold tracking-tight sm:text-4xl">
            সেরা পণ্য, সেরা অফার নিয়ে আপনার দোড়গোড়ায়
          </h2>
          <p className="text-sm text-neutral-300 leading-relaxed max-w-md">
            বিকাশ, রকেট, নগদ বা ডিরেক্ট কার্ড পেমেন্টে পাচ্ছেন তাৎক্ষণিক ক্যাশব্যাক এবং ডেলিভারি চার্জ ফ্রি! কুপন কোড <span className="font-mono text-yellow-300 font-bold">"MUBARAK20"</span> ব্যবহার করে ২০% ছাড় পান।
          </p>
        </div>
        {/* Background shapes */}
        <div className="absolute right-0 top-0 -mr-20 -mt-20 h-80 w-80 rounded-full bg-teal-600/10 blur-3xl"></div>
        <div className="absolute left-1/3 bottom-0 h-40 w-40 rounded-full bg-yellow-500/5 blur-2xl"></div>
      </div>

      {/* Control Bar: Categories & Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Category Pill Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                selectedCategory === category.id
                  ? 'bg-teal-600 text-white shadow-md shadow-teal-100'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-800'
              }`}
              id={`cat-tab-${category.id}`}
            >
              {category.name}
              <span className="ml-1 opacity-75 font-normal text-[10px] hidden md:inline">
                ({category.englishName})
              </span>
            </button>
          ))}
        </div>

        {/* Search Input Box */}
        <div className="relative min-w-[240px] sm:w-64">
          <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="প্রোডাক্ট খুঁজুন (Search)..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-4 pl-9 text-xs font-medium text-slate-800 shadow-sm outline-none placeholder:text-slate-400 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all"
            id="input-product-search"
          />
        </div>
      </div>

      {/* Product Grid Area */}
      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-16 px-4 text-center">
          <AlertCircle className="h-10 w-10 text-slate-400 mb-3" />
          <h3 className="font-sans text-sm font-bold text-slate-800">কোনো প্রোডাক্ট পাওয়া যায়নি!</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-xs">
            অনুগ্রহ করে অন্য শব্দ দিয়ে খুঁজুন বা অন্য ক্যাটাগরি বেছে নিন।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => {
            const currentQty = cartQuants[product.id] || 0;

            return (
              <div
                key={product.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all duration-300"
                id={`product-card-${product.id}`}
              >
                {/* Product Image Stage */}
                <div className="relative aspect-square w-full overflow-hidden bg-slate-50">
                  <img
                    referrerPolicy="no-referrer"
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                  />
                  {!product.isStock && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
                      <span className="rounded-full bg-red-600 px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                        আউট অফ স্টক
                      </span>
                    </div>
                  )}

                  {product.isStock && product.price > 3000 && (
                    <div className="absolute top-3 left-3">
                      <span className="rounded-full bg-teal-500 px-2 py-0.5 text-[9px] font-extrabold text-white uppercase tracking-wider">
                        ফ্রি শিপিং
                      </span>
                    </div>
                  )}
                </div>

                {/* Product Info Block */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="mb-2 flex items-center justify-between text-xs font-mono text-slate-400">
                    <span className="capitalize">{product.category}</span>
                    <div className="flex items-center gap-1 bg-yellow-50 px-1.5 py-0.5 rounded text-yellow-600 font-bold">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span>{product.rating}</span>
                    </div>
                  </div>

                  <h3 className="font-sans text-sm font-extrabold text-slate-800 line-clamp-1">
                    {product.banglaName || product.name}
                  </h3>
                  <p className="mt-1 text-slate-400 text-[10px] uppercase font-mono block tracking-tight line-clamp-1">
                    {product.name}
                  </p>

                  <p className="mt-2 text-xs text-slate-500 line-clamp-2 leading-relaxed flex-1">
                    {product.banglaDescription || product.description}
                  </p>

                  {/* Price and Cart controls */}
                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-50">
                    <div className="flex flex-col">
                      <span className="font-sans text-xs text-slate-400">মূল্য (Price)</span>
                      <span className="font-sans text-base font-extrabold text-teal-600">
                        ৳{product.price.toLocaleString('bn-BD')}
                      </span>
                    </div>

                    {product.isStock ? (
                      currentQty > 0 ? (
                        <div className="flex items-center rounded-lg bg-teal-50 border border-teal-200">
                          <button
                            onClick={() => onUpdateCartQty(product.id, currentQty - 1)}
                            className="p-1 px-2.5 text-teal-700 hover:bg-teal-100 rounded-l-lg transition-colors cursor-pointer"
                            id={`btn-dec-${product.id}`}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-teal-800 font-mono">
                            {currentQty}
                          </span>
                          <button
                            onClick={() => onUpdateCartQty(product.id, currentQty + 1)}
                            className="p-1 px-2.5 text-teal-700 hover:bg-teal-100 rounded-r-lg transition-colors cursor-pointer"
                            id={`btn-inc-${product.id}`}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => onAddToCart(product)}
                          className="flex items-center gap-1 cursor-pointer rounded-xl bg-teal-600 text-white hover:bg-teal-700 transition-all text-xs font-bold px-3 py-2 text-center"
                          id={`btn-add-cart-${product.id}`}
                        >
                          <ShoppingCart className="h-3 w-3" />
                          কার্টে নিন
                        </button>
                      )
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">অপ্রাপ্য</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
