'use client';

import { useState, useEffect } from 'react';
import { getFoods, getCategories, Food, Category } from '@/lib/api';
import { FoodCard } from '@/components/FoodCard';
import { CategoryCard } from '@/components/CategoryCard';
import Link from 'next/link';
import Image from 'next/image';

export default function HomePage() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filteredFoods, setFilteredFoods] = useState<Food[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [foodsData, categoriesData] = await Promise.all([
          getFoods(),
          getCategories(),
        ]);
        setFoods(foodsData);
        setCategories(categoriesData);
        setFilteredFoods(foodsData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  useEffect(() => {
    let result = foods;
    if (selectedCategory) {
      result = result.filter(food => food.categoryId === selectedCategory);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(food =>
        food.name.toLowerCase().includes(query) ||
        food.description.toLowerCase().includes(query)
      );
    }
    setFilteredFoods(result);
  }, [foods, selectedCategory, searchQuery]);

  if (loading) {
    return (
      <div className="section-container py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="aspect-[4/3] bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-full" />
                <div className="h-3 bg-gray-200 rounded w-5/6" />
                <div className="h-8 bg-gray-200 rounded mt-4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="section-container py-8">
      {/* Hero Section */}
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-primary-600 to-primary-700 text-white mb-12">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative p-8 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-xl text-center md:text-left">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">
              Fresh Food Delivered <span className="text-primary-100">Fast</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-100 mb-8 max-w-md mx-auto md:mx-0">
              Order from your favorite local restaurants. Quality ingredients, exceptional taste, delivered to your door.
            </p>
            <Link
              href="#menu"
              className="inline-flex items-center gap-2 bg-white text-primary-600 font-semibold px-8 py-3 rounded-lg hover:bg-primary-50 transition-colors"
            >
              Explore Menu
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
          <div className="relative w-full md:w-1/2">
            <Image
              src="https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&h=400&fit=crop"
              alt="Delicious food delivery"
              width={600}
              height={400}
              className="rounded-xl shadow-2xl"
              priority
            />
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <section className="mb-10" id="search">
        <div className="max-w-3xl mx-auto">
          <div className="relative">
            <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              placeholder="Search for food, restaurants, cuisines..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-12 py-4 text-lg"
              aria-label="Search food"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mb-12" aria-labelledby="categories-heading">
        <h2 id="categories-heading" className="text-2xl font-bold text-gray-900 mb-6">Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map(category => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* Food Menu */}
      <section id="menu" aria-labelledby="menu-heading">
        <div className="flex items-center justify-between mb-6">
          <h2 id="menu-heading" className="text-2xl font-bold text-gray-900">
            {selectedCategory
              ? categories.find(c => c.id === selectedCategory)?.name || 'Menu'
              : 'All Menu Items'}
          </h2>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-primary-600 hover:text-primary-700 font-medium text-sm flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear filter
            </button>
          )}
        </div>

        {filteredFoods.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
            <p className="text-gray-500">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredFoods.map(food => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}