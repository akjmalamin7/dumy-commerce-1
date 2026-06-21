import { useState, FormEvent } from 'react';
import { X, Trash2, Tag, Ticket, ArrowRight, ShoppingCart } from 'lucide-react';
import { CartItem } from '../types';

interface CartSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateCartQty: (productId: string, qty: number) => void;
  onRemoveItem: (productId: string) => void;
  onProceedToCheckout: () => void;
  couponCode: string;
  setCouponCode: (coupon: string) => void;
  discountRate: number;
  setDiscountRate: (rate: number) => void;
}

export default function CartSidebar({
  isOpen,
  onClose,
  cart,
  onUpdateCartQty,
  onRemoveItem,
  onProceedToCheckout,
  couponCode,
  setCouponCode,
  discountRate,
  setDiscountRate
}: CartSidebarProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');

  if (!isOpen) return null;

  // Calculators
  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const discountAmount = Math.round(subtotal * discountRate);
  const deliveryCharge = subtotal > 3000 || subtotal === 0 ? 0 : 80;
  const grandTotal = subtotal + deliveryCharge - discountAmount;

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');

    if (promoInput.trim().toUpperCase() === 'MUBARAK20') {
      setDiscountRate(0.20);
      setCouponCode('MUBARAK20');
      setPromoSuccess('সফল! ২০% ছাড় যুক্ত করা হয়েছে।');
    } else if (promoInput.trim().toUpperCase() === 'BESTDEAL') {
      setDiscountRate(0.10);
      setCouponCode('BESTDEAL');
      setPromoSuccess('সফল! ১০% ছাড় যুক্ত করা হয়েছে।');
    } else {
      setPromoError('ভুল কুপন কোড! অনুগ্রহ করে সত্য কোড দিন।');
    }
  };

  const handleRemovePromo = () => {
    setDiscountRate(0);
    setCouponCode('');
    setPromoInput('');
    setPromoSuccess('');
    setPromoError('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        {/* Backdrop overlay */}
        <div
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300"
          aria-hidden="true"
        ></div>

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          {/* Cart Drawer Element */}
          <div className="pointer-events-auto w-screen max-w-md bg-white shadow-2xl flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-teal-600" />
                <h2 className="text-base font-extrabold text-slate-800" id="slide-over-title">
                  শপিং কার্ট (Shopping Cart)
                </h2>
              </div>
              <button
                onClick={onClose}
                className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                id="btn-close-cart"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content List */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-50 text-slate-400">
                    <ShoppingCart className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="font-sans text-sm font-bold text-slate-800">আপনার কার্ট খালি!</h3>
                    <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
                      শপে যান এবং আপনার পছন্দের পণ্যগুলো কার্টে যোগ করুন।
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className="cursor-pointer rounded-xl bg-teal-600 px-5 py-2 text-xs font-bold text-white hover:bg-teal-700 transition-all"
                  >
                    প্রোডাক্ট দেখতে যান
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {cart.map((item) => (
                    <div
                      key={item.product.id}
                      className="flex gap-4 rounded-xl border border-slate-100 p-3 transition-colors hover:bg-slate-50/50"
                      id={`cart-item-${item.product.id}`}
                    >
                      <img
                        referrerPolicy="no-referrer"
                        src={item.product.image}
                        alt={item.product.name}
                        className="h-16 w-16 rounded-lg object-cover bg-slate-100"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between">
                            <h4 className="font-sans text-xs font-bold text-slate-800 line-clamp-1">
                              {item.product.banglaName || item.product.name}
                            </h4>
                            <button
                              onClick={() => onRemoveItem(item.product.id)}
                              className="cursor-pointer ml-2 p-1 text-slate-400 hover:text-red-500 rounded transition-colors"
                              title="Remove"
                              id={`remove-item-${item.product.id}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <span className="font-sans text-xs text-teal-600 font-bold block mt-1">
                            ৳{item.product.price.toLocaleString('bn-BD')}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          {/* Quantity Controls */}
                          <div className="flex items-center rounded bg-slate-100 border border-slate-200">
                            <button
                              onClick={() => onUpdateCartQty(item.product.id, item.quantity - 1)}
                              className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200 rounded-l transition-colors cursor-pointer"
                              id={`cart-dec-${item.product.id}`}
                            >
                              -
                            </button>
                            <span className="px-2 text-xs font-bold font-mono text-slate-800">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => onUpdateCartQty(item.product.id, item.quantity + 1)}
                              className="px-2 py-0.5 text-xs text-slate-600 hover:bg-slate-200 rounded-r transition-colors cursor-pointer"
                              id={`cart-inc-${item.product.id}`}
                            >
                              +
                            </button>
                          </div>
                          <span className="text-xs font-bold text-slate-700 font-mono">
                            ৳{(item.product.price * item.quantity).toLocaleString('bn-BD')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Promo Code & Pricing Summary Pin */}
            {cart.length > 0 && (
              <div className="border-t border-slate-100 bg-slate-50/50 p-5 space-y-4">
                {/* Coupon Input Form */}
                {couponCode ? (
                  <div className="flex items-center justify-between rounded-xl bg-teal-50 border border-teal-200 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 text-teal-600" />
                      <div>
                        <p className="text-xs font-bold text-teal-800 uppercase font-mono">{couponCode}</p>
                        <p className="text-[10px] text-teal-600 font-medium">কুপন সক্রিয় ({(discountRate * 100)}% ছাড়)</p>
                      </div>
                    </div>
                    <button
                      onClick={handleRemovePromo}
                      className="cursor-pointer text-xs font-extrabold text-red-500 hover:text-red-700"
                    >
                      মুছে ফেলুন
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-500">প্রোমো কোড ব্যবহার করুন</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="MUBARAK20 বা BESTDEAL লিখুন"
                        className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider outline-none focus:border-teal-500"
                        id="input-promo"
                      />
                      <button
                        type="submit"
                        className="cursor-pointer rounded-xl bg-teal-600 hover:bg-teal-700 font-bold px-4 py-1.5 text-xs text-white"
                        id="btn-apply-promo"
                      >
                        প্রয়োগ
                      </button>
                    </div>
                    {promoError && <p className="text-[10px] font-bold text-red-500 mt-0.5">{promoError}</p>}
                    {promoSuccess && <p className="text-[10px] font-bold text-teal-600 mt-0.5">{promoSuccess}</p>}
                    <p className="text-[10px] text-slate-400">টিপস: <span className="font-mono text-[10px] font-bold text-slate-500">MUBARAK20</span> দিলে পাবেন ২০% ডিসকাউন্ট!</p>
                  </form>
                )}

                {/* Bill details */}
                <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>সাবটোটাল (Subtotal)</span>
                    <span className="font-mono font-medium">৳{subtotal.toLocaleString('bn-BD')}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-teal-600 font-semibold">
                      <span>কুপন ডিসকাউন্ট</span>
                      <span className="font-mono">- ৳{discountAmount.toLocaleString('bn-BD')}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-500 items-center">
                    <span>ডেলিভারি চার্জ (Delivery)</span>
                    {deliveryCharge === 0 ? (
                      <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-600 uppercase">ফ্রি</span>
                    ) : (
                      <span className="font-mono">৳{deliveryCharge.toLocaleString('bn-BD')}</span>
                    )}
                  </div>
                  {deliveryCharge > 0 && (
                    <p className="text-[10px] text-slate-400 text-right font-medium">
                      ৳৩,০০০ বা তার বেশি অর্ডারে ফ্রী ডেলিভারি!
                    </p>
                  )}
                  <div className="flex justify-between border-t border-slate-100 pt-3 text-sm font-extrabold text-slate-800">
                    <span>সর্বমোট (Total)</span>
                    <span className="font-mono text-teal-600 text-base">
                      ৳{grandTotal.toLocaleString('bn-BD')}
                    </span>
                  </div>
                </div>

                {/* Checkout Trigger */}
                <button
                  onClick={onProceedToCheckout}
                  className="cursor-pointer w-full flex items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-bold text-white shadow-md hover:bg-teal-700 transition-all"
                  id="btn-sidebar-checkout"
                >
                  চেকআউট করুন (Checkout)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
