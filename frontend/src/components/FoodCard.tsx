'use client';

import { Food } from '@/lib/api';
import { useCart } from '@/lib/cart-context';
import Image from 'next/image';

interface FoodCardProps {
  food: Food;
}

export function FoodCard({ food }: FoodCardProps) {
  const { addItem } = useCart();

  return (
    <article className="card group">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-50">
        <Image
          src={food.imageUrl}
          alt={`${food.name} - ${food.description}`}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full p-1.5 shadow-sm">
          <span className="text-sm font-semibold text-gray-900">${food.price.toFixed(2)}</span>
        </div>
      </div>
      <div className="p-4 flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">{food.name}</h3>
        </div>
        <p className="text-sm text-gray-600 line-clamp-2 flex-1">{food.description}</p>
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-sm text-gray-500">{food.category.name}</span>
          <button
            onClick={() => addItem(food)}
            className="btn-primary text-sm px-4 py-1.5"
            aria-label={`Add ${food.name} to cart`}
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}