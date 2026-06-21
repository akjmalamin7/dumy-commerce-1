import { useState, useEffect, FormEvent } from 'react';
import { CreditCard, ShieldCheck, Lock, Smartphone, RefreshCw, Key, HelpCircle } from 'lucide-react';
import { BillingDetails, PaymentMethod } from '../types';

interface PaymentDemoGatewayProps {
  billingDetails: BillingDetails;
  paymentMethod: PaymentMethod;
  amount: number;
  onPaymentSuccess: (transactionId: string) => void;
  onPaymentCancel: () => void;
}

export default function PaymentDemoGateway({
  billingDetails,
  paymentMethod,
  amount,
  onPaymentSuccess,
  onPaymentCancel
}: PaymentDemoGatewayProps) {
  // Simulator states
  const [step, setStep] = useState<'info' | 'otp' | 'pin' | 'processing'>('info');
  const [walletPhone, setWalletPhone] = useState(billingDetails.phone || '');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [enteredPin, setEnteredPin] = useState('');
  
  // Card states
  const [cardName, setCardName] = useState(billingDetails.name || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Processing text states
  const [processingText, setProcessingText] = useState('পেমেন্ট গেটওয়েতে সংযোগ করা হচ্ছে...');
  const [errors, setErrors] = useState<string>('');

  // Auto fill suggestions for test
  const testOtp = '123456';
  const testPin = '99990';

  useEffect(() => {
    // If it's a mobile banking flow, pre-populate shipping phone
    if (paymentMethod !== 'card' && paymentMethod !== 'cod') {
      setWalletPhone(billingDetails.phone);
    }
  }, [paymentMethod, billingDetails]);

  const handleInfoSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrors('');

    if (paymentMethod === 'card') {
      if (!cardNumber.replace(/\s/g, '').match(/^\d{16}$/)) {
        setErrors('অনুগ্রহ করে ১৬ ডিজিটের সঠিক কার্ড নম্বর দিন (e.g., 4000 1234 5678 9010)');
        return;
      }
      if (!cardExpiry.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)) {
        setErrors('ভ্যালিড এক্সপায়ারি ডেট দিন (MM/YY format, e.g. 12/28)');
        return;
      }
      if (cardCvv.length < 3) {
        setErrors('৩ ডিজিটের সিভিসি/সিভিভি নম্বর দিন (e.g. 123)');
        return;
      }
      // Card has no OTP/PIN in this demo, go straight to processing
      triggerProcessing();
    } else {
      if (!walletPhone.match(/^01[3-9]\d{8}$/)) {
        setErrors('অনুগ্রহ করে সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন');
        return;
      }
      setStep('otp');
    }
  };

  const handleOtpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (enteredOtp !== testOtp) {
      setErrors('ভুল ওটিপি প্রবেশ করেছেন! অনুগ্রহ করে ' + testOtp + ' দিন।');
      return;
    }
    setErrors('');
    setStep('pin');
  };

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (enteredPin.length < 4) {
      setErrors('পিন অবশ্যই অন্তত ৪ সংখ্যা হতে হবে।');
      return;
    }
    setErrors('');
    triggerProcessing();
  };

  const triggerProcessing = () => {
    setStep('processing');
    setProcessingText('বাংলাদেশ ব্যাংকের নিরাপদ পেমেন্ট নোড চালু হচ্ছে...');
    
    setTimeout(() => {
      setProcessingText('আপনার হিসাব যাচাই করা হচ্ছে এবং তহবিল স্থানান্তর শুরু হচ্ছে...');
    }, 1200);

    setTimeout(() => {
      setProcessingText('তহবিল কেটে নেওয়া সফল হয়েছে। রশিদ ও ইনভয়েস তৈরি করা হচ্ছে...');
    }, 2400);

    setTimeout(() => {
      const generatedTxID = 'TXN' + Math.floor(100000000 + Math.random() * 900000000);
      onPaymentSuccess(generatedTxID);
    }, 3650);
  };

  // Render correct color/identity classes for mobile banking channels
  const getThemeConfig = () => {
    switch (paymentMethod) {
      case 'bkash':
        return {
          bg: 'bg-pink-700',
          hoverBg: 'bg-pink-800',
          logoUrl: 'bKash Merchant Pay',
          bannerColor: 'bg-pink-600',
          primaryText: 'text-pink-600',
          bdColor: 'border-pink-500'
        };
      case 'nagad':
        return {
          bg: 'bg-orange-600',
          hoverBg: 'bg-orange-700',
          logoUrl: 'Nagad Merchant Gate',
          bannerColor: 'bg-orange-500',
          primaryText: 'text-orange-600',
          bdColor: 'border-orange-500'
        };
      case 'rocket':
        return {
          bg: 'bg-purple-850',
          hoverBg: 'bg-purple-900',
          logoUrl: 'Rocket Core Payment',
          bannerColor: 'bg-purple-800',
          primaryText: 'text-purple-700',
          bdColor: 'border-purple-600'
        };
      default:
        return {
          bg: 'bg-teal-750',
          hoverBg: 'bg-teal-800',
          logoUrl: 'Safe Card Terminal',
          bannerColor: 'bg-slate-800',
          primaryText: 'text-teal-600',
          bdColor: 'border-teal-500'
        };
    }
  };

  const theme = getThemeConfig();

  // Processing state View
  if (step === 'processing') {
    return (
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center border border-slate-100 shadow-xl space-y-6">
        <div className="flex justify-center">
          <div className="relative">
            <div className="h-16 w-16 animate-spin rounded-full border-4 border-slate-100 border-t-teal-600"></div>
            <Lock className="absolute top-5 left-5 h-6 w-6 text-teal-600" />
          </div>
        </div>
        <div className="space-y-2">
          <h3 className="font-sans text-sm font-extrabold text-slate-800">পেমেন্ট প্রসেসিং হচ্ছে...</h3>
          <p className="text-xs text-slate-500 font-mono select-none pulse-subtle">{processingText}</p>
        </div>
        <div className="text-[10px] text-slate-400 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
          অনুগ্রহ করে ব্রাউজারের রিফ্রেশ বা ব্যাক বাটন চাপবেন না।
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xl">
      {/* Header Banner representing Merchant Pay Terminal */}
      <div className={`p-5 text-white ${theme.bannerColor}`}>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black uppercase tracking-widest text-white/70 block">
              MERCHANT BILLING
            </span>
            <h2 className="font-sans text-base font-extrabold">আমার বাজার (Amar Bazar)</h2>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-white/80 block">মোট প্রদেয় বিল</span>
            <span className="font-mono text-base font-black">৳{amount.toLocaleString('bn-BD')}</span>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Step progress visualization */}
        {paymentMethod !== 'card' && (
          <div className="flex items-center justify-center gap-2">
            <div className={`h-2 w-2 rounded-full ${step === 'info' ? theme.bannerColor : 'bg-slate-200'}`}></div>
            <div className="h-0.5 w-8 bg-slate-100"></div>
            <div className={`h-2 w-2 rounded-full ${step === 'otp' ? theme.bannerColor : 'bg-slate-200'}`}></div>
            <div className="h-0.5 w-8 bg-slate-100"></div>
            <div className={`h-2 w-2 rounded-full ${step === 'pin' ? theme.bannerColor : 'bg-slate-200'}`}></div>
          </div>
        )}

        {/* Dynamic State Form */}
        {step === 'info' && (
          <form onSubmit={handleInfoSubmit} className="space-y-4">
            {paymentMethod === 'card' ? (
              // CARD FORM VIEW
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <CreditCard className="h-5 w-5 text-teal-600" />
                  <span className="text-xs font-bold">কার্ড তথ্য প্রবেশ করুন</span>
                </div>

                {/* Card Interactive Preview */}
                <div className="rounded-xl bg-gradient-to-br from-neutral-800 to-neutral-700 p-5 text-white shadow-md space-y-4 font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-white/60">PAYMENT CARD</span>
                    <CreditCard className="h-6 w-6 text-white/80" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-bold tracking-widest text-center py-1">
                      {cardNumber ? cardNumber.replace(/(\d{4})/g, '$1 ').trim() : '•••• •••• •••• ••••'}
                    </p>
                    <div className="flex justify-between text-[10px] text-white/70">
                      <div>
                        <span className="block text-[8px] text-white/50">CARD HOLDER</span>
                        <span className="uppercase">{cardName || 'YOUR FULL NAME'}</span>
                      </div>
                      <div>
                        <span className="block text-[8px] text-white/50">EXPIRY</span>
                        <span>{cardExpiry || 'MM/YY'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Holder Name */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">CARDHOLDER NAME</label>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="হুবহু কার্ডে থাকা নাম লিখুন"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold uppercase outline-none focus:border-teal-500"
                  />
                </div>

                {/* Card Number */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 mb-1">CARD NUMBER</label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="১৬ সংখ্যার কার্ড নম্বর দিন"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono font-semibold tracking-wider outline-none focus:border-teal-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Card Expiry */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">EXPIRY DATE (MM/YY)</label>
                    <input
                      type="text"
                      required
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => {
                        let text = e.target.value.replace(/\D/g, '');
                        if (text.length > 2) text = text.slice(0, 2) + '/' + text.slice(2, 4);
                        setCardExpiry(text);
                      }}
                      placeholder="যেমন: 12/28"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono font-semibold outline-none focus:border-teal-500 text-center"
                    />
                  </div>

                  {/* Card CVV */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">CVV / CVC (৩ সংখ্যা)</label>
                    <input
                      type="password"
                      required
                      maxLength={3}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                      placeholder="•••"
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono font-bold tracking-widest outline-none focus:border-teal-500 text-center"
                    />
                  </div>
                </div>
              </div>
            ) : (
              // MOBILE BANKING WALLET FLOW
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-700">
                  <Smartphone className={`h-5 w-5 ${theme.primaryText}`} />
                  <span className="text-xs font-bold leading-none">আপনার ওয়ালেট নম্বর দিন</span>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 text-slate-600 text-xs">
                  আপনার সচল <span className="capitalize font-bold">{paymentMethod}</span> একাউন্ট নাম্বারটি দিন যেখান থেকে টাকা কেটে নেওয়া হবে।
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">মোবাইল ব্যাংকিং অ্যাকাউন্ট নম্বর</label>
                  <div className="relative">
                    <span className="absolute top-2 left-3 text-xs font-bold font-mono text-slate-400">BD (+88)</span>
                    <input
                      type="tel"
                      maxLength={11}
                      value={walletPhone}
                      onChange={(e) => setWalletPhone(e.target.value.replace(/\D/g, ''))}
                      className="w-full rounded-xl border border-slate-200 pr-3 pl-20 py-2 text-xs font-mono font-bold tracking-widest outline-none focus:border-teal-500"
                      placeholder="01XXXXXXXXX"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Error banner */}
            {errors && (
              <div className="rounded-lg bg-red-50 p-2.5 text-[11px] font-bold text-red-500 border border-red-100">
                {errors}
              </div>
            )}

            {/* Submit Trigger */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onPaymentCancel}
                className="cursor-pointer flex-1 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold px-4 py-2.5 text-xs transition-colors text-center"
              >
                বাতিল করুন
              </button>
              <button
                type="submit"
                className={`cursor-pointer flex-1 rounded-xl text-white font-extrabold px-4 py-2.5 text-xs transition-colors text-center ${
                  paymentMethod === 'bkash' ? 'bg-pink-600 hover:bg-pink-700' :
                  paymentMethod === 'nagad' ? 'bg-orange-500 hover:bg-orange-600' :
                  paymentMethod === 'rocket' ? 'bg-purple-800 hover:bg-purple-900' :
                  'bg-teal-600 hover:bg-teal-750'
                }`}
                id="btn-info-submit"
              >
                পরবর্তী ধাপ
              </button>
            </div>
          </form>
        )}

        {/* Step: OTP */}
        {step === 'otp' && (
          <form onSubmit={handleOtpSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-slate-700">
              <Key className={`h-5 w-5 ${theme.primaryText}`} />
              <span className="text-xs font-bold leading-none">৬ সংখ্যার ওটিপি কোড (OTP)</span>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 text-slate-600 text-xs">
              আপনার <span className="font-mono font-bold text-slate-700">{walletPhone}</span> এই নম্বরে একটি অস্থায়ী ভেরিফিকেশন কোড পাঠানো হয়েছে। কোডটি নিচে দিন।
            </div>

            <div>
              <input
                type="text"
                required
                maxLength={6}
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full text-center rounded-xl border border-slate-200 py-3 text-lg font-mono font-extrabold tracking-[1em] pl-4 outline-none focus:border-teal-500"
                placeholder="000000"
                id="input-otp"
              />
            </div>

            {/* Suggestion shortcut badge */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setEnteredOtp(testOtp)}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-full bg-yellow-50 hover:bg-yellow-105 border border-yellow-200 px-3 py-1 text-[10px] font-bold text-yellow-700 transition"
              >
                <RefreshCw className="h-3 w-3 animate-spin duration-3000" />
                ওটিপি অটো-ফিল করুন (Auto-fill Code: {testOtp})
              </button>
            </div>

            {errors && (
              <div className="rounded-lg bg-red-50 p-2.5 text-[11px] font-bold text-red-500 border border-red-100">
                {errors}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('info')}
                className="cursor-pointer flex-1 rounded-xl bg-slate-100 text-slate-600 font-bold px-4 py-2.5 text-xs text-center"
              >
                পিছনে যান
              </button>
              <button
                type="submit"
                className={`cursor-pointer flex-1 rounded-xl text-white font-extrabold px-4 py-2.5 text-xs transition-colors text-center ${
                  paymentMethod === 'bkash' ? 'bg-pink-600 hover:bg-pink-700' :
                  paymentMethod === 'nagad' ? 'bg-orange-500 hover:bg-orange-600' :
                  paymentMethod === 'rocket' ? 'bg-purple-800 hover:bg-purple-900' :
                  'bg-teal-600 hover:bg-teal-750'
                }`}
                id="btn-otp-submit"
              >
                ওটিপি যাচাই করুন
              </button>
            </div>
          </form>
        )}

        {/* Step: PIN */}
        {step === 'pin' && (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-slate-700">
              <Lock className={`h-5 w-5 ${theme.primaryText}`} />
              <span className="text-xs font-bold leading-none">নিরাপত্তা পিন (Wallet PIN)</span>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100 text-slate-600 text-xs">
              লেনদেন সুসম্পন্ন করতে আপনার ৫-ডিজিটের নিরাপদ <span className="capitalize font-bold">{paymentMethod}</span> পিন দিন। এই পিন আমাদের সার্ভারে কখনোই জমা হবে না।
            </div>

            <div>
              <input
                type="password"
                required
                maxLength={5}
                value={enteredPin}
                onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
                className="w-full text-center rounded-xl border border-slate-200 py-3 text-lg font-mono font-extrabold tracking-[1em] pl-4 outline-none focus:border-teal-500"
                placeholder="•••••"
                id="input-pin"
              />
            </div>

            {/* Test PIN helper */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setEnteredPin(testPin)}
                className="cursor-pointer inline-flex items-center gap-1 bg-yellow-50 hover:bg-yellow-105 border border-yellow-200 px-3 py-1 rounded-full text-[10px] font-bold text-yellow-700 transition"
              >
                পিন অটো-ফিল (Auto PIN: {testPin})
              </button>
            </div>

            {errors && (
              <div className="rounded-lg bg-red-50 p-2.5 text-[11px] font-bold text-red-500 border border-red-100">
                {errors}
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep('otp')}
                className="cursor-pointer flex-1 rounded-xl bg-slate-100 text-slate-600 font-bold px-4 py-2.5 text-xs text-center"
              >
                পিছনে যান
              </button>
              <button
                type="submit"
                className={`cursor-pointer flex-1 rounded-xl text-white font-extrabold px-4 py-2.5 text-xs transition-colors text-center ${
                  paymentMethod === 'bkash' ? 'bg-pink-600 hover:bg-pink-700' :
                  paymentMethod === 'nagad' ? 'bg-orange-500 hover:bg-orange-600' :
                  paymentMethod === 'rocket' ? 'bg-purple-800 hover:bg-purple-900' :
                  'bg-teal-600 hover:bg-teal-750'
                }`}
                id="btn-pin-submit"
              >
                পেমেন্ট সমাপ্ত করুন
              </button>
            </div>
          </form>
        )}

        {/* Footer Secure Badging */}
        <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono font-medium text-slate-400 pt-3 border-t border-slate-150">
          <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
          <span>PCI-DSS SECURED | END-TO-END ENCRYPTED</span>
        </div>
      </div>
    </div>
  );
}
