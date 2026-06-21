import { ReceiptText, Eye, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { Invoice } from '../types';

interface OrderHistoryProps {
  invoices: Invoice[];
  onSelectInvoice: (invoice: Invoice) => void;
  onGoToShop: () => void;
}

export default function OrderHistory({
  invoices,
  onSelectInvoice,
  onGoToShop
}: OrderHistoryProps) {

  const totalSpent = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

  return (
    <div className="space-y-6">
      {/* Overview Stat Widgets */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">রশিদ সংখ্যা (Total Invoices)</p>
          <p className="mt-2 text-2xl font-black text-slate-800">{invoices.length.toLocaleString('bn-BD')} টি</p>
        </div>

        <div className="rounded-2xl border border-slate-105 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">মোট পরিশোধ ব্যালেন্স</p>
          <p className="mt-2 text-2xl font-black text-teal-600 font-mono">৳{totalSpent.toLocaleString('bn-BD')}</p>
        </div>

        <div className="rounded-2xl border border-teal-100 bg-teal-50/20 p-5 shadow-sm sm:col-span-1">
          <p className="text-xs font-bold text-teal-600 uppercase tracking-wider">অর্ডার স্ট্যাটাস</p>
          <p className="mt-2 text-xs font-extrabold text-teal-800">সমস্ত লেনদেন সম্পূর্ণ ও এনক্রিপটেড সুরক্ষিত।</p>
        </div>
      </div>

      {/* Main Invoice List Section */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4 mb-5">
          <ReceiptText className="h-5 w-5 text-teal-600" />
          <h3 className="font-sans text-sm font-extrabold text-slate-800">আপনার পূর্ববর্তী ইনভয়েস তালিকা</h3>
        </div>

        {invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
            <AlertCircle className="h-8 w-8 text-slate-400 animate-bounce" />
            <div>
              <h4 className="font-sans text-sm font-bold text-slate-800">কোনো ইনভয়েস খুঁজে পাওয়া যায়নি!</h4>
              <p className="text-xs text-slate-500 mt-1">
                আপনি এখনো কোনো কেনাকাটা করেননি। শপে গিয়ে প্রোডাক্ট কিনলে এখানে তার ক্যাশ রশিদ পাবেন।
              </p>
            </div>
            <button
              onClick={onGoToShop}
              className="cursor-pointer inline-flex items-center gap-1 rounded-xl bg-teal-600 hover:bg-teal-700 font-bold px-4 py-2 text-xs text-white transition-all shadow-sm"
            >
              কেনাকাটা শুরু করুন
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs divide-y divide-slate-100">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase">
                <tr>
                  <th scope="col" className="px-4 py-3">অর্ডার আইডি</th>
                  <th scope="col" className="px-4 py-3">তারিখ</th>
                  <th scope="col" className="px-4 py-3">পেমেন্ট মেথড</th>
                  <th scope="col" className="px-4 py-3 text-center">আইটেম সংখ্যা</th>
                  <th scope="col" className="px-4 py-3 text-right">সর্বমোট মূল্য</th>
                  <th scope="col" className="px-4 py-3 text-right">রশিদ দেখুন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {invoices.map((invoice) => {
                  const itemsCount = invoice.items.reduce((sum, item) => sum + item.quantity, 0);
                  
                  return (
                    <tr key={invoice.orderId} className="hover:bg-slate-50/50 transition">
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900">#{invoice.orderId}</td>
                      <td className="px-4 py-3.5 text-slate-505 font-sans">{invoice.date}</td>
                      <td className="px-4 py-3.5 capitalize text-slate-800 font-semibold">{invoice.paymentMethod}</td>
                      <td className="px-4 py-3.5 text-center font-mono font-bold">{itemsCount} টি</td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold text-teal-600">৳{invoice.totalAmount.toLocaleString('bn-BD')}</td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => onSelectInvoice(invoice)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1.5 px-3 hover:bg-teal-50 hover:text-teal-700 transition font-bold"
                          id={`btn-select-inv-${invoice.orderId}`}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          দেখুন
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
    </div>
  );
}
