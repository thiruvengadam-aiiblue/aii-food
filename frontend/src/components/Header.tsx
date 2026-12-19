'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart-context';
import { useState } from 'react';

export function Header() {
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-50">
      <nav className="section-container" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-primary-600 hover:opacity-80 transition-opacity" aria-label="QuickBite Home">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9H15V22H18V14H15V9H9V22H12V14H9V9H3V7H21V9Z"/>
            </svg>
            <span className="text-xl font-bold">QuickBite</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">Menu</Link>
            <Link href="/#categories" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">Categories</Link>
            <Link href="/orders" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">My Orders</Link>
            <Link href="/admin" className="text-gray-700 hover:text-primary-600 font-medium transition-colors">Admin</Link>
          </div>

          {/* Cart Link */}
          <Link href="/cart" className="relative p-2 text-gray-700 hover:text-primary-600 transition-colors" aria-label={`Shopping cart, ${itemCount} items`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v4m2 0h10m-5 7v4a1 1 0 001 1h5a1 1 0 001-1v-4m-11 0H7m5 0H7" />
            </svg>
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            )}
          </Link>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-gray-700 hover:text-primary-600 transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div id="mobile-menu" className="md:hidden py-4 border-t border-gray-100">
            <div className="flex flex-col gap-4">
              <Link href="/" className="text-gray-700 hover:text-primary-600 font-medium transition-colors py-2">Menu</Link>
              <Link href="/#categories" className="text-gray-700 hover:text-primary-600 font-medium transition-colors py-2">Categories</Link>
              <Link href="/orders" className="text-gray-700 hover:text-primary-600 font-medium transition-colors py-2">My Orders</Link>
              <Link href="/admin" className="text-gray-700 hover:text-primary-600 font-medium transition-colors py-2">Admin</Link>
              <Link href="/cart" className="text-primary-600 font-medium py-2 flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a2 2 0 00-2-2H5a2 2 0 00-2 2v4m2 0h10m-5 7v4a1 1 0 001 1h5a1 1 0 001-1v-4m-11 0H7m5 0H7" />
                </svg>
                Cart ({itemCount})
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}