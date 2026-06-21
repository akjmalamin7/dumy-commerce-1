import { CheckCircle2, Printer, ArrowRight, Calendar, Landmark, MapPin, Phone, Mail } from 'lucide-react';
import { Invoice } from '../types';

interface InvoiceDisplayProps {
  invoice: Invoice;
  onContinueShopping: () => void;
}

export default function InvoiceDisplay({
  invoice,
  onContinueShopping
}: InvoiceDisplayProps) {

  // Function to print current block
  const handlePrint = () => {
    window.print();
  };

  const getFriendlyPaymentMethod = (method: string) => {
    switch (method) {
      case 'bkash': return 'বিকাশ (bKash Mobile Banking)';
      case 'nagad': return 'নগদ (Nagad Mobile Banking)';
      case 'rocket': return 'রকেট (Rocket Mobile Banking)';
      case 'card': return 'ডেবিট/ক্রেডিট কার্ড (Card Payment)';
      default: return 'ক্যাশ অন ডেলিভারি (Cash on Delivery)';
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:p-0">
      {/* Header Banner - success feedback */}
      <div className="flex flex-col items-center justify-center text-center p-6 bg-teal-50 border border-teal-100 rounded-2xl print:hidden">
        <CheckCircle2 className="h-12 w-12 text-teal-600 mb-3" />
        <h2 className="font-sans text-lg font-bold text-teal-800">অর্ডার সফলভাবে সম্পন্ন হয়েছে!</h2>
        <p className="text-xs text-teal-600 mt-1">
          আপনার অর্ডারটি আমাদের সিস্টেমে গৃহীত হয়েছে। নিচে আপনার ডিজিটাল ক্যাশ রশিদ (Invoice) দেওয়া হলো।
        </p>
      </div>

      {/* Actual Printable Invoice Card */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 print:border-0 print:shadow-none print:p-4" id="section-to-print">
        {/* Invoice Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 font-extrabold text-white text-sm">
                আ
              </div>
              <h1 className="font-sans text-base font-extrabold text-slate-800">আমার বাজার (Amar Bazar)</h1>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">https://amar-bazar.com | Srimangal, Bangladesh</p>
          </div>

          <div className="text-left sm:text-right">
            <span className="inline-block rounded-full bg-slate-105 border border-slate-200 px-3 py-1 text-[10px] font-mono font-bold text-slate-600 mb-1.5 uppercase tracking-wider">
              {invoice.paymentStatus === 'Paid' ? 'Paid / পরিশোধিত' : 'Unpaid / বকেয়া'}
            </span>
            <p className="text-xs font-bold text-slate-700">ডিজিটাল রশিদ নং #<span className="font-mono">{invoice.orderId}</span></p>
            <p className="text-[10px] text-slate-400 mt-0.5 flex sm:justify-end items-center gap-1">
              <Calendar className="h-3 w-3" />
              তারিখ: {invoice.date}
            </p>
          </div>
        </div>

        {/* Customer Address Card block */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 bg-slate-50/50 rounded-2xl p-4 border border-slate-100/70">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ক্রেতার তথ্য (Bill To):</h3>
            <div className="space-y-1.5 text-xs text-slate-700 font-medium">
              <p className="text-sm font-extrabold text-slate-800">{invoice.billingDetails.name}</p>
              <p className="flex items-center gap-1.5 font-mono text-slate-600">
                <Phone className="h-3 w-3 text-slate-400" />
                +88 {invoice.billingDetails.phone}
              </p>
              <p className="flex items-center gap-1.5 text-slate-600">
                <Mail className="h-3 w-3 text-slate-400" />
                {invoice.billingDetails.email}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">ডেলিভারি ঠিকানা (Shipping):</h3>
            <div className="space-y-1.5 text-xs text-slate-705">
              <p className="flex items-start gap-1.5 font-medium">
                <MapPin className="h-3.5 w-3.5 text-slate-400 mt-0.5 shrink-0" />
                <span>
                  {invoice.billingDetails.address}, {invoice.billingDetails.area}, <span className="font-semibold text-slate-800">{invoice.billingDetails.city}</span>
                </span>
              </p>
              <p className="flex items-center gap-1.5 text-slate-620 pt-1.5 border-t border-slate-200/50">
                <Landmark className="h-3.5 w-3.5 text-slate-400" />
                <span>পেমেন্ট: <b className="text-slate-800">{getFriendlyPaymentMethod(invoice.paymentMethod)}</b></span>
              </p>
            </div>
          </div>
        </div>

        {/* Ordered products table list */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-800">অর্ডারকৃত পণ্যসমূহ (Order Items)</h3>
          
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs divide-y divide-slate-100 font-medium">
              <thead className="bg-slate-50 text-slate-500 font-bold">
                <tr>
                  <th scope="col" className="px-4 py-3">পণ্যের বিবরণ</th>
                  <th scope="col" className="px-4 py-3 text-center">মূল্য</th>
                  <th scope="col" className="px-4 py-3 text-center">পরিমাণ</th>
                  <th scope="col" className="px-4 py-3 text-right">মোট দাম</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-790">
                {invoice.items.map((item) => (
                  <tr key={item.product.id} className="hover:bg-slate-50/20">
                    <td className="px-4 py-3.5">
                      <p className="font-extrabold text-slate-800">{item.product.banglaName || item.product.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{item.product.name}</p>
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono">৳{item.product.price.toLocaleString('bn-BD')}</td>
                    <td className="px-4 py-3.5 text-center font-mono font-bold">{item.quantity}</td>
                    <td className="px-4 py-3.5 text-right font-mono font-bold">৳{(item.product.price * item.quantity).toLocaleString('bn-BD')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Aggregate Breakdowns */}
        <div className="flex flex-col sm:flex-row sm:justify-between gap-6 border-t border-slate-100 pt-5">
          <div className="max-w-xs space-y-2">
            <h4 className="text-xs font-extrabold text-slate-800 mb-1">গুরুত্বপূর্ণ তথ্য:</h4>
            <ul className="text-[10px] text-slate-500 space-y-1 leading-relaxed list-disc list-inside">
              <li>আমরা পণ্যটি ৩-৫ কার্যদিবসের মধ্যে ডেলিভারি করব।</li>
              <li>সম্ভাব্য ডেলিভারি ডেট: <span className="font-bold text-slate-700">{invoice.estimatedDeliveryDate}</span></li>
              <li>পণ্য গ্রহনের সময় যাচাই করুন। কোনো ফাটল বা ক্ষতি হলে ২৪ ঘণ্টার মধ্যে আমাদের সাপোর্ট সেন্টারে যোগাযোগ করুন।</li>
            </ul>
          </div>

          <div className="sm:w-64 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500 font-medium">
              <span>উপ-মোট (Subtotal)</span>
              <span className="font-mono">৳{invoice.subtotal.toLocaleString('bn-BD')}</span>
            </div>

            {invoice.discount > 0 && (
              <div className="flex justify-between text-teal-600 font-semibold">
                <span>ছাড় (Discount Benefit)</span>
                <span className="font-mono">- ৳{invoice.discount.toLocaleString('bn-BD')}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-500">
              <span>ডেলিভারি চার্জ</span>
              <span className="font-mono">
                {invoice.deliveryCharge === 0 ? '৳০ (ফ্রি)' : `৳${invoice.deliveryCharge.toLocaleString('bn-BD')}`}
              </span>
            </div>

            <div className="flex justify-between border-t border-slate-200 pt-3 text-sm font-extrabold text-slate-900">
              <span>সর্বমোট পরিশোধিত</span>
              <span className="font-mono text-teal-600 text-base">৳{invoice.totalAmount.toLocaleString('bn-BD')}</span>
            </div>
          </div>
        </div>

        {/* Signature Box */}
        <div className="pt-6 border-t border-slate-100 flex justify-between items-end text-[10px] text-slate-400">
          <div>
            <p>রশিদটি স্বয়ংক্রিয়ভাবে উৎপন্ন এবং কোনো স্বাক্ষরের প্রয়োজন নেই।</p>
            <p className="mt-0.5">সবুজ পেমেন্ট গেটওয়ে নোড আইডি: <span className="font-mono">PG_COMP_2026_OK</span></p>
          </div>
          <div className="text-right font-bold text-slate-500">
            <p className="border-t border-slate-200 pt-1 w-24">স্বীকৃত কর্মকর্তা</p>
          </div>
        </div>
      </div>

      {/* Bottom Button Action Triggers (Hidden on Print layout) */}
      <div className="flex flex-wrap gap-3 items-center justify-between pt-2 print:hidden" id="action-buttons-invoice">
        <button
          onClick={handlePrint}
          className="cursor-pointer flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold px-4 py-2.5 text-xs text-slate-700 transition"
          id="btn-print-invoice"
        >
          <Printer className="h-4 w-4" />
          রশিদ প্রিন্ট করুন (Print Invoice)
        </button>

        <button
          onClick={onContinueShopping}
          className="cursor-pointer flex items-center gap-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 font-extrabold px-5 py-2.5 text-xs text-white shadow-md transition-all"
          id="btn-continue-shop"
        >
          শপিং চালিয়ে যান
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
