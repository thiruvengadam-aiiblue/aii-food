'use client';

import { useCart } from '@/lib/cart-context';
import { CartItem } from '@/components/CartItem';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { items, subtotal, itemCount, clearCart } = useCart();
  const router = useRouter();

  const deliveryFee = subtotal > 0 ? 2.99 : 0;
  const tax = subtotal * 0.08;
  const total = subtotal + deliveryFee + tax;

  const handleCheckout = () => {
    router.push('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="section-container py-16">
        <div className="max-w-md mx-auto text-center">
          <svg className="w-24 h-24 text-gray-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v4m2 0h10m-5 7v4a1 1 0 001 1h5a1 1 0 001-1v-4m-11 0H7m5 0H7" />
          </svg>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h1>
          <p className="text-gray-500 mb-8">Looks like you haven't added any items yet.</p>
          <Link href="/" className="btn-primary inline-block">
            Start Ordering
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-container py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">{itemCount} {itemCount === 1 ? 'Item' : 'Items'}</h2>
              {items.length > 1 && (
                <button
                  onClick={clearCart}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Clear cart
                </button>
              )}
            </div>
            <div className="divide-y divide-gray-100">
              {items.map(({ food, quantity }) => (
                <CartItem key={food.id} food={food} quantity={quantity} />
              ))}
            </div>
          </div>
          
          {/* Continue Shopping */}
          <div className="mt-6 text-center">
            <Link href="/" className="btn-secondary inline-flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-100 p-6 sticky top-24">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
            
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-600">Subtotal ({itemCount} items)</dt>
                <dd className="font-medium text-gray-900">${subtotal.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Delivery Fee</dt>
                <dd className="font-medium text-gray-900">${deliveryFee.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-600">Estimated Tax (8%)</dt>
                <dd className="font-medium text-gray-900">${tax.toFixed(2)}</dd>
              </div>
            </dl>

            <div className="border-t border-gray-100 pt-4 mt-4">
              <div className="flex justify-between text-base font-semibold text-gray-900">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="btn-primary w-full mt-6 py-3 text-lg"
              disabled={items.length === 0}
            >
              Proceed to Checkout
            </button>

            <p className="text-xs text-gray-500 text-center mt-4">
              Secure checkout. No payment required for demo.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}