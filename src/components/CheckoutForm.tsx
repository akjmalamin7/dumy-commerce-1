import React, { useState } from 'react';
import { ShoppingBag, ArrowLeft, ShieldCheck, Truck, CreditCard, ChevronRight } from 'lucide-react';
import { CartItem, BillingDetails, PaymentMethod } from '../types';

interface CheckoutFormProps {
  cart: CartItem[];
  onBackToShop: () => void;
  onSubmitCheckout: (billing: BillingDetails, method: PaymentMethod) => void;
  couponCode: string;
  discountRate: number;
}

const CITIES = [
  'ঢাকা (Dhaka)',
  'চট্টগ্রাম (Chittagong)',
  'সিলেট (Sylhet)',
  'খুলনা (Khulna)',
  'রাজশাহী (Rajshahi)',
  'বরিশাল (Barisal)',
  'রংপুর (Rangpur)',
  'ময়মনসিংহ (Mymensingh)'
];

export default function CheckoutForm({
  cart,
  onBackToShop,
  onSubmitCheckout,
  couponCode,
  discountRate
}: CheckoutFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState(CITIES[0]);
  const [area, setArea] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  const discountAmount = Math.round(subtotal * discountRate);
  const deliveryCharge = subtotal > 3000 ? 0 : 80;
  const grandTotal = subtotal + deliveryCharge - discountAmount;

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!name.trim()) errors.name = 'আপনার নাম দিন (Name is required)';
    if (!phone.trim()) {
      errors.phone = 'মোবাইল নম্বর দিন (Phone is required)';
    } else if (!/^01[3-9]\d{8}$/.test(phone.trim())) {
      errors.phone = 'সঠিক বাংলাদেশী মোবাইল নম্বর দিন (e.g. 01712345678)';
    }
    if (!address.trim()) errors.address = 'ডেলিভারি ঠিকানা দিন (Address is required)';
    if (!area.trim()) errors.area = 'থানা বা এলাকা দিন (Area is required)';
    if (email && !/\S+@\S+\.\S+/.test(email)) {
      errors.email = 'সঠিক ইমেইল এড্রেস দিন (Invalid email)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const billing: BillingDetails = {
      name,
      phone,
      email: email || `${phone}@amar-bazar.com`,
      address,
      city,
      area
    };

    onSubmitCheckout(billing, paymentMethod);
  };

  return (
    <div className="space-y-6">
      {/* Small navigation anchor */}
      <div>
        <button
          onClick={onBackToShop}
          className="cursor-pointer group inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
          id="btn-checkout-back"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          শপে ফিরে যান (Back to Shop)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Side: Delivery Details Form (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
          <h2 className="font-sans text-lg font-extrabold text-slate-800 border-b border-slate-100 pb-4 mb-6">
            ডেলিভারি এবং পেমেন্ট ডিটেইলস
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Customer Name */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                আপনার পুরো নাম <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="যেমন: আল-আমিন রনি"
                className={`w-full rounded-xl border px-4 py-2.5 text-xs font-semibold outline-none transition-all ${
                  formErrors.name ? 'border-red-400 bg-red-50/10 focus:border-red-500' : 'border-slate-200 focus:border-teal-500'
                }`}
                id="input-billing-name"
              />
              {formErrors.name && <p className="text-[10px] font-bold text-red-500 mt-1">{formErrors.name}</p>}
            </div>

            {/* Mobile Phone Number */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                ১১ ডিজিটের সচল মোবাইল নম্বর <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute top-2.5 left-4 text-xs font-mono font-bold text-slate-400">BD (+88)</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="যেমন: 017XXXXXXXX"
                  className={`w-full rounded-xl border pr-4 pl-20 py-2.5 text-xs font-mono font-semibold outline-none transition-all ${
                    formErrors.phone ? 'border-red-400 bg-red-50/10 focus:border-red-500' : 'border-slate-200 focus:border-teal-500'
                  }`}
                  id="input-billing-phone"
                />
              </div>
              {formErrors.phone && <p className="text-[10px] font-bold text-red-500 mt-1">{formErrors.phone}</p>}
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                ইমেইল এড্রেস (ঐচ্ছিক)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="जैसे: info@example.com"
                className={`w-full rounded-xl border px-4 py-2.5 text-xs font-semibold outline-none transition-all ${
                  formErrors.email ? 'border-red-400 bg-red-50/10 focus:border-red-500' : 'border-slate-200 focus:border-teal-500'
                }`}
                id="input-billing-email"
              />
              {formErrors.email && <p className="text-[10px] font-bold text-red-500 mt-1">{formErrors.email}</p>}
            </div>

            {/* Address */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                সম্পূর্ণ ঠিকানা (বাসা নং / রোড / গ্রাম) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="যেমন: বাসা নং-১২, ফ্ল্যাট-বি ৪, রোড-৩, ধানমন্ডি"
                className={`w-full rounded-xl border px-4 py-2.5 text-xs font-semibold outline-none transition-all ${
                  formErrors.address ? 'border-red-400 bg-red-50/10 focus:border-red-500' : 'border-slate-200 focus:border-teal-500'
                }`}
                id="input-billing-address"
              />
              {formErrors.address && <p className="text-[10px] font-bold text-red-500 mt-1">{formErrors.address}</p>}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* City selector */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">জেলা/শহর</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold outline-none focus:border-teal-500 bg-white"
                  id="select-billing-city"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Area / Thana */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">
                  থানা / এলাকা <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="যেমন: মোহাম্মদপুর"
                  className={`w-full rounded-xl border px-4 py-2.5 text-xs font-semibold outline-none transition-all ${
                    formErrors.area ? 'border-red-400 bg-red-50/10 focus:border-red-500' : 'border-slate-200 focus:border-teal-500'
                  }`}
                  id="input-billing-area"
                />
                {formErrors.area && <p className="text-[10px] font-bold text-red-500 mt-1">{formErrors.area}</p>}
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800 mb-3">
                পেমেন্ট পদ্ধতি পছন্দ করুন (Select Payment Method)
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* bKash card logic */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('bkash')}
                  className={`cursor-pointer flex items-center justify-between border rounded-xl p-3 text-left transition-all ${
                    paymentMethod === 'bkash'
                      ? 'border-pink-500 bg-pink-50/30 ring-1 ring-pink-500'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/40'
                  }`}
                  id="pay-method-bkash"
                >
                  <div className="flex items-center gap-3">
                    <img src="https://images.unsplash.com/photo-1616077168079-5e09c6793a41?auto=format&fit=crop&q=80&w=100" alt="bKash" className="h-7 w-7 rounded bg-white border border-slate-100 object-contain p-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">বিকাশ (bKash)</p>
                      <p className="text-[10px] text-pink-600 font-medium">ইনস্ট্যান্ট পেমেন্ট</p>
                    </div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${paymentMethod === 'bkash' ? 'border-pink-500 bg-pink-500' : 'border-slate-300'}`}>
                    {paymentMethod === 'bkash' && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                  </div>
                </button>

                {/* Nagad card logic */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('nagad')}
                  className={`cursor-pointer flex items-center justify-between border rounded-xl p-3 text-left transition-all ${
                    paymentMethod === 'nagad'
                      ? 'border-orange-500 bg-orange-50/30 ring-1 ring-orange-500'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/40'
                  }`}
                  id="pay-method-nagad"
                >
                  <div className="flex items-center gap-3">
                    <img src="https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=100" alt="Nagad" className="h-7 w-7 rounded bg-white border border-slate-100 object-contain p-0.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">নগদ (Nagad)</p>
                      <p className="text-[10px] text-orange-600 font-medium">ইনস্ট্যান্ট পেমেন্ট</p>
                    </div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${paymentMethod === 'nagad' ? 'border-orange-500 bg-orange-500' : 'border-slate-300'}`}>
                    {paymentMethod === 'nagad' && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                  </div>
                </button>

                {/* Rocket card logic */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('rocket')}
                  className={`cursor-pointer flex items-center justify-between border rounded-xl p-3 text-left transition-all ${
                    paymentMethod === 'rocket'
                      ? 'border-purple-600 bg-purple-50/30 ring-1 ring-purple-600'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/40'
                  }`}
                  id="pay-method-rocket"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded bg-purple-800 flex items-center justify-center font-black text-white text-[10px]">R</div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">রকেট (Rocket)</p>
                      <p className="text-[10px] text-purple-700 font-medium font-sans">Rocket Wallet</p>
                    </div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${paymentMethod === 'rocket' ? 'border-purple-600 bg-purple-600' : 'border-slate-300'}`}>
                    {paymentMethod === 'rocket' && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                  </div>
                </button>

                {/* Visa/Mastercard card logic */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`cursor-pointer flex items-center justify-between border rounded-xl p-3 text-left transition-all ${
                    paymentMethod === 'card'
                      ? 'border-teal-600 bg-teal-50/30 ring-1 ring-teal-600'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/40'
                  }`}
                  id="pay-method-card"
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-7 w-7 text-teal-600 stroke-1.5" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">কার্ড (Card Payment)</p>
                      <p className="text-[10px] text-teal-600 font-medium">ভিসা / মাস্টারকার্ড</p>
                    </div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${paymentMethod === 'card' ? 'border-teal-600 bg-teal-600' : 'border-slate-300'}`}>
                    {paymentMethod === 'card' && <div className="h-1.5 w-1.5 rounded-full bg-white"></div>}
                  </div>
                </button>

                {/* Cash on Delivery logic */}
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cod')}
                  className={`cursor-pointer flex items-center justify-between border rounded-xl p-3 text-left transition-all sm:col-span-2 ${
                    paymentMethod === 'cod'
                      ? 'border-blue-600 bg-blue-50/20 ring-1 ring-blue-600'
                      : 'border-slate-100 hover:border-slate-200 bg-slate-50/40'
                  }`}
                  id="pay-method-cod"
                >
                  <div className="flex items-center gap-3">
                    <Truck className="h-7 w-7 text-blue-600" />
                    <div>
                      <p className="text-xs font-bold text-slate-800">ক্যাশ অন ডেলিভারি (Cash on Delivery)</p>
                      <p className="text-[10px] text-blue-600 font-medium">পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন</p>
                    </div>
                  </div>
                  <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${paymentMethod === 'cod' ? 'border-blue-500 bg-blue-550' : 'border-slate-300'}`}>
                    {paymentMethod === 'cod' && <div className="h-1.5 w-1.5 rounded-full bg-blue-600"></div>}
                  </div>
                </button>
              </div>
            </div>

            {/* Secure Check out submit button */}
            <div className="pt-4 border-t border-slate-100">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 font-bold py-3 text-sm text-white shadow-md shadow-teal-100 transition-all cursor-pointer"
                id="btn-submit-order"
              >
                {paymentMethod === 'cod'
                  ? 'অর্ডার নিশ্চিত করুন (Confirm Order)'
                  : 'পেমেন্ট গেটওয়েতে যান (Proceed to Pay)'}
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Simple Order Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 shadow-inner">
            <h3 className="font-sans text-sm font-extrabold text-slate-800 mb-4 flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-teal-600" />
              কার্ট সামারি (Order Summary)
            </h3>

            {/* List */}
            <div className="divide-y divide-slate-100 max-h-[280px] overflow-y-auto pr-1 space-y-3">
              {cart.map((item) => (
                <div key={item.product.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                  <img
                    referrerPolicy="no-referrer"
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-12 w-12 rounded bg-white object-cover border border-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-800 line-clamp-1">
                      {item.product.banglaName || item.product.name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-mono">
                      ৳{item.product.price.toLocaleString('bn-BD')} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-slate-700 font-mono">
                    ৳{(item.product.price * item.quantity).toLocaleString('bn-BD')}
                  </span>
                </div>
              ))}
            </div>

            {/* Breakdowns */}
            <div className="border-t border-slate-100 pt-4 mt-4 space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>উপ-মোট (Subtotal)</span>
                <span className="font-mono">৳{subtotal.toLocaleString('bn-BD')}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-teal-600 font-bold">
                  <span>২০% কুপন ডিসকাউন্ট ({couponCode})</span>
                  <span className="font-mono">- ৳{discountAmount.toLocaleString('bn-BD')}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span>হাতে পাওয়ার ডেলিভারি চার্জ</span>
                {deliveryCharge === 0 ? (
                  <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[9px] font-bold text-teal-600 uppercase">ফ্রি</span>
                ) : (
                  <span className="font-mono">৳{deliveryCharge.toLocaleString('bn-BD')}</span>
                )}
              </div>

              <div className="flex justify-between border-t border-slate-100 pt-3.5 text-sm font-extrabold text-slate-800">
                <span>সর্বমোট বিল (Payable Total)</span>
                <span className="font-mono text-base text-teal-600">৳{grandTotal.toLocaleString('bn-BD')}</span>
              </div>
            </div>
          </div>

          {/* Secure Badge */}
          <div className="rounded-xl border border-dashed border-teal-200 bg-teal-50/30 p-4 text-center space-y-1">
            <div className="flex items-center justify-center gap-1.5 text-teal-700 font-extrabold text-xs">
              <ShieldCheck className="h-4 w-4" />
              ১০০% নিরাপদ এবং সুরক্ষিত পেমেন্ট
            </div>
            <p className="text-[10px] text-teal-600">
              আপনার সমস্ত তথ্য বিশ্বস্ত এনক্রিপশন প্রোটোকল দ্বারা সম্পূর্ণ সুরক্ষিত।
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
