export interface Product {
  id: string;
  name: string;
  banglaName?: string;
  description: string;
  banglaDescription?: string;
  category: string;
  brand?: string; // Brand field
  stockCount?: number; // Inventory number field
  price: number; // in BDT (৳)
  image: string;
  isStock: boolean;
  rating: number;
  reviewsCount: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BillingDetails {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  area: string;
}

export type PaymentMethod = 'bkash' | 'nagad' | 'rocket' | 'card' | 'cod';

export interface PaymentDetails {
  method: PaymentMethod;
  phoneNumber?: string; // for bKash, Nagad, Rocket
  otp?: string;
  pin?: string;
  cardHolder?: string;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  transactionId?: string;
}

export interface Invoice {
  orderId: string;
  date: string;
  items: CartItem[];
  billingDetails: BillingDetails;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  totalAmount: number;
  estimatedDeliveryDate: string;
}

export type AppView = 'shop' | 'checkout' | 'payment' | 'invoice' | 'history' | 'admin';
