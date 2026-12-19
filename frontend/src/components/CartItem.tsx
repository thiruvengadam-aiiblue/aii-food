'use client';

import { Food } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import Image from 'next/image';

interface CartItemProps {
  food: Food;
  quantity: number;
}

export function CartItem({ food, quantity }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();
  const itemTotal = food.price * quantity;

  return (
    <div className="flex gap-4 p-4 bg-white rounded-xl border border-gray-100">
      <div className="relative w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-50">
        <Image
          src={food.imageUrl}
          alt={food.name}
          fill
          className="object-cover"
          sizes="80px"
        />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-gray-900 truncate">{food.name}</h4>
        <p className="text-sm text-gray-500 mt-0.5">${food.price.toFixed(2)} each</p>
        <div className="flex items-center gap-3 mt-3">
          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden" role="group" aria-label="Quantity">
            <button
              onClick={() => updateQuantity(food.id, quantity - 1)}
              className="px-3 py-1.5 text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
            <span className="px-3 py-1.5 text-center w-10 font-medium text-gray-900">{quantity}</span>
            <button
              onClick={() => updateQuantity(food.id, quantity + 1)}
              className="px-3 py-1.5 text-gray-700 hover:bg-gray-50 transition-colors"
              aria-label="Increase quantity"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
          <span className="font-semibold text-gray-900 ml-auto">${itemTotal.toFixed(2)}</span>
        </div>
      </div>
      <button
        onClick={() => removeItem(food.id)}
        className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-lg hover:bg-red-50 flex-shrink-0"
        aria-label={`Remove ${food.name} from cart`}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}