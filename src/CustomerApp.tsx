import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCatalog from './components/ProductCatalog';
import CheckoutForm from './components/CheckoutForm';
import PaymentDemoGateway from './components/PaymentDemoGateway';
import InvoiceDisplay from './components/InvoiceDisplay';
import OrderHistory from './components/OrderHistory';
import CartSidebar from './components/CartSidebar';

import { Product, CartItem, BillingDetails, PaymentMethod, Invoice, AppView } from './types';

export default function CustomerApp() {
  const [currentView, setCurrentView] = useState<AppView>('shop');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Dynamic store of products
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  // Checkout inputs
  const [billingDetails, setBillingDetails] = useState<BillingDetails | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
  
  // Promotion coupon state
  const [couponCode, setCouponCode] = useState('');
  const [discountRate, setDiscountRate] = useState(0); // e.g. 0.1 for 10%
  
  const [activeInvoice, setActiveInvoice] = useState<Invoice | null>(null);
  const [savedInvoices, setSavedInvoices] = useState<Invoice[]>([]);

  // API Callbacks for catalog management
  const loadProducts = async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error('Error fetching backend products list', e);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (res.ok) {
        const data = await res.json();
        setSavedInvoices(data);
      }
    } catch (e) {
      console.error('Error fetching backend invoices history', e);
    }
  };

  // Sync initial products & orders
  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  // Sync saved invoices helper
  const saveInvoiceToHistory = async (newInvoice: Invoice) => {
    setSavedInvoices((prev) => [newInvoice, ...prev]);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInvoice)
      });
      if (res.ok) {
        loadOrders(); // Sync authoritative backend updates
      }
    } catch (e) {
      console.error('Error reporting order to core server', e);
    }
  };

  // Add Item to Cart
  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  // Update quantity controls
  const handleUpdateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  // Remove Item
  const handleRemoveItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Proceed checkout helper
  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setCurrentView('checkout');
  };

  // Checkout submit handler
  const handleSubmitCheckout = (billing: BillingDetails, method: PaymentMethod) => {
    setBillingDetails(billing);
    setPaymentMethod(method);

    const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
    const discountAmount = Math.round(subtotal * discountRate);
    const deliveryCharge = subtotal > 3000 ? 0 : 80;
    const grandTotal = subtotal + deliveryCharge - discountAmount;

    if (method === 'cod') {
      // Create Direct COD invoice immediately
      const generatedId = 'ORD' + Math.floor(10000000 + Math.random() * 90000000);
      const deliveryDays = subtotal > 3000 ? '৩' : '৫';
      
      const newInvoice: Invoice = {
        orderId: generatedId,
        date: new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' }),
        items: [...cart],
        billingDetails: billing,
        paymentMethod: 'cod',
        paymentStatus: 'Pending',
        subtotal,
        deliveryCharge,
        discount: discountAmount,
        totalAmount: grandTotal,
        estimatedDeliveryDate: `পরবর্তী ${deliveryDays} কার্যদিবসের মধ্যে`
      };

      saveInvoiceToHistory(newInvoice);
      setActiveInvoice(newInvoice);
      setCurrentView('invoice');
      
      // Clear Store state
      setCart([]);
      setCouponCode('');
      setDiscountRate(0);
    } else {
      // Transition to safe payment gateway simulator page
      setCurrentView('payment');
    }
  };

  // Payment simulated success
  const handlePaymentSuccess = (transactionId: string) => {
    if (!billingDetails) return;

    const subtotal = cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
    const discountAmount = Math.round(subtotal * discountRate);
    const deliveryCharge = subtotal > 3000 ? 0 : 80;
    const grandTotal = subtotal + deliveryCharge - discountAmount;

    const generatedId = 'ORD' + Math.floor(10000000 + Math.random() * 90000000);
    const deliveryDays = subtotal > 3000 ? '২' : '৩'; // Faster delivery for online paid customers!

    const newInvoice: Invoice = {
      orderId: generatedId,
      date: new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' }),
      items: [...cart],
      billingDetails,
      paymentMethod,
      paymentStatus: 'Paid',
      subtotal,
      deliveryCharge,
      discount: discountAmount,
      totalAmount: grandTotal,
      estimatedDeliveryDate: `পরবর্তী ${deliveryDays} কার্যদিবসের মধ্যে নিশ্চিত`
    };

    saveInvoiceToHistory(newInvoice);
    setActiveInvoice(newInvoice);
    setCurrentView('invoice');

    // Reset checkout states
    setCart([]);
    setCouponCode('');
    setDiscountRate(0);
    setBillingDetails(null);
  };

  const handleSelectInvoiceFromHistory = (invoice: Invoice) => {
    setActiveInvoice(invoice);
    setCurrentView('invoice');
  };

  const currentPaymentAmount = cart.reduce((total, item) => total + item.product.price * item.quantity, 0)
    + (cart.reduce((total, item) => total + item.product.price * item.quantity, 0) > 3000 ? 0 : 80)
    - Math.round(cart.reduce((total, item) => total + item.product.price * item.quantity, 0) * discountRate);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans select-none antialiased">
      {/* Dynamic Header Navbar navigation */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        cart={cart}
        setIsCartOpen={setIsCartOpen}
        orderCount={savedInvoices.length}
      />

      {/* Main View Area Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {currentView === 'shop' && (
          <ProductCatalog
            products={products}
            onAddToCart={handleAddToCart}
            cart={cart}
            onUpdateCartQty={handleUpdateCartQty}
          />
        )}

        {currentView === 'checkout' && (
          <CheckoutForm
            cart={cart}
            onBackToShop={() => setCurrentView('shop')}
            onSubmitCheckout={handleSubmitCheckout}
            couponCode={couponCode}
            discountRate={discountRate}
          />
        )}

        {currentView === 'payment' && billingDetails && (
          <PaymentDemoGateway
            billingDetails={billingDetails}
            paymentMethod={paymentMethod}
            amount={currentPaymentAmount}
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentCancel={() => setCurrentView('checkout')}
          />
        )}

        {currentView === 'invoice' && activeInvoice && (
          <InvoiceDisplay
            invoice={activeInvoice}
            onContinueShopping={() => {
              setActiveInvoice(null);
              setCurrentView('shop');
            }}
          />
        )}

        {currentView === 'history' && (
          <OrderHistory
            invoices={savedInvoices}
            onSelectInvoice={handleSelectInvoiceFromHistory}
            onGoToShop={() => setCurrentView('shop')}
          />
        )}
      </main>

      {/* Slide-over custom interactive cart sidebar drawer */}
      <CartSidebar
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateCartQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={handleProceedToCheckout}
        couponCode={couponCode}
        setCouponCode={setCouponCode}
        discountRate={discountRate}
        setDiscountRate={setDiscountRate}
      />

      {/* Client footer bar */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-sm text-slate-400 print:hidden mt-12 px-4">
        <div>
          <p>© 2026 আমার বাজার (Amar Bazar E-Shop) | সম্পূর্ণ বাংলা কাস্টমাইজড ই-কমার্স ডেমো।</p>
          <p className="mt-1 font-mono text-[10px]">PCI SECURE | SSL ENCRYPTION | SERVER NODEJS EXPRESS MONGOOSE DUAL ENGINE</p>
        </div>
        <div className="mt-4 border-t border-slate-100/50 pt-3 flex justify-center items-center gap-2 text-xs">
          <span>ই-কমার্স কন্ট্রোল:</span>
          <button 
            onClick={() => window.location.href = '/admin'}
            className="text-teal-650 hover:text-teal-800 hover:underline font-bold flex items-center gap-1 cursor-pointer bg-teal-50 px-2.5 py-1 rounded-md"
            id="footer-admin-link"
          >
            🛡️ এডমিন ড্যাশবোর্ড পোর্টাল ও ডাটাবেজ (Admin Dashboard &rarr;)
          </button>
        </div>
      </footer>
    </div>
  );
}
