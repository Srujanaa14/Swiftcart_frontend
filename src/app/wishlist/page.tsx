"use client";

import { useState } from "react";
import { useAuth, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/Api/products";
import { useLocalStorage } from "@/app/hooks/useLocalStorage";
import ProductCard from "@/components/utils/cards";

// --- Cart Entry type ---
interface CartEntry {
  id: number;
  quantity: number;
}

// --- Component ---
export default function WishlistPage() {
  const { isLoaded, userId } = useAuth();
  const [addedIds, setAddedIds] = useState<Set<number>>(new Set());

  // ── Shared localStorage state ──────────────────────────────────────────────
  const [wishlistIds, setWishlistIds] = useLocalStorage<number[]>("swiftcart-wishlist", []);
  const [cart, setCart] = useLocalStorage<CartEntry[]>("swiftcart-cart", []);

  // ── Fetch all products from backend via TanStack Query ────────────────────
  const { data: allProducts = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  // Filter down to only wishlisted products
  const wishlistProducts = allProducts.filter((p) => wishlistIds.includes(p.id));

  // ── Handlers ──────────────────────────────────────────────────────────────
  const removeFromWishlist = (id: number) => {
    setWishlistIds((prev) => prev.filter((wid) => wid !== id));
  };

  const addToCart = (productId: number) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.id === productId);
      if (existing) {
        return prev.map((e) => (e.id === productId ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { id: productId, quantity: 1 }];
    });
    // Flash "Added" feedback
    setAddedIds((prev) => new Set(prev).add(productId));
    setTimeout(() => {
      setAddedIds((prev) => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }, 1800);
  };

  const addAllToCart = () => {
    wishlistIds.forEach((id) => addToCart(id));
  };

  const clearWishlist = () => setWishlistIds([]);

  // ── Derived values ─────────────────────────────────────────────────────────
  const cartItemCount = cart.reduce((s, e) => s + e.quantity, 0);

  const wishlistTotal = wishlistProducts.reduce((sum, p) => sum + Number(p.price), 0);

  const cartTotal = cart.reduce((sum, e) => {
    const p = allProducts.find((prod) => prod.id === e.id);
    return sum + Number(p?.price ?? 0) * e.quantity;
  }, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Navbar ── */}
      <nav className="bg-white px-8 py-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2 text-black cursor-pointer">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
          <span className="text-2xl font-black tracking-tighter">SwiftCart</span>
        </Link>

        <div className="hidden md:flex gap-8 text-sm font-bold text-gray-600">
          <Link href="/" className="hover:text-black transition-colors">Home</Link>
          <Link href="/" className="hover:text-black transition-colors">Products</Link>
        </div>

        <div className="flex items-center gap-5">
          {/* Wishlist icon — active on this page */}
          <Link href="/wishlist" className="relative p-2 text-red-500 transition-colors" aria-label="Wishlist">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#ef4444" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishlistIds.length > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Cart icon */}
          <Link href="/cart" className="relative p-2 text-gray-600 hover:text-black transition-colors" aria-label="Cart">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartItemCount > 0 && (
              <span className="absolute top-0 right-0 bg-black text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cartItemCount}
              </span>
            )}
          </Link>

          {isLoaded && !userId && (
            <SignInButton mode="modal">
              <span className="text-sm font-bold text-gray-600 hover:text-black transition-colors cursor-pointer px-2">Sign In</span>
            </SignInButton>
          )}
          {isLoaded && userId && <UserButton />}
        </div>
      </nav>

      {/* ── Page Content ── */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-8">
          <Link href="/" className="hover:text-black transition-colors">Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
          <span className="text-black font-semibold">Wishlist</span>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-black text-gray-900 mb-1">My Wishlist</h1>
            <p className="text-gray-500">
              {isLoading
                ? "Loading..."
                : `${wishlistIds.length} saved item${wishlistIds.length !== 1 ? "s" : ""}`}
            </p>
          </div>

          {!isLoading && wishlistIds.length > 0 && (
            <div className="flex flex-wrap gap-3">
              <button
                onClick={addAllToCart}
                id="add-all-to-cart-btn"
                className="flex items-center gap-2 bg-black text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-gray-800 transition-all active:scale-95"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                Add All to Cart
              </button>
              <button
                onClick={clearWishlist}
                id="clear-wishlist-btn"
                className="flex items-center gap-2 border border-gray-200 text-gray-500 hover:text-red-500 hover:border-red-300 px-5 py-2.5 rounded-full text-sm font-medium transition-all"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
                </svg>
                Clear All
              </button>
            </div>
          )}
        </div>

        {/* ── Loading Skeleton ── */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
                <div className="w-full h-52 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-6 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Empty State ── */}
        {!isLoading && wishlistIds.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mb-6">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-8 max-w-sm">
              Save your favourite items by clicking the heart icon on any product card.
            </p>
            <Link
              href="/"
              id="empty-wishlist-shop-btn"
              className="bg-black text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition-colors"
            >
              Start Shopping
            </Link>
          </div>
        )}

        {/* ── Wishlist Content ── */}
        {!isLoading && wishlistIds.length > 0 && (
          <div className="flex flex-col xl:flex-row gap-8">
            {/* Left: Product Grid */}
            <div className="flex-1 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {wishlistProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    image={product.imageUrl}
                    title={product.title}
                    description={product.description ?? ""}
                    rating={4.5}
                    reviews={0}
                    price={Number(product.price)}
                    badgeText={product.category?.name ?? ""}
                    isWishlisted={true}
                    onToggleWishlist={() => removeFromWishlist(product.id)}
                    onAddToCart={() => addToCart(product.id)}
                  />
                ))}
              </div>

              {/* Continue Shopping */}
              <div className="mt-8">
                <Link
                  href="/"
                  id="continue-shopping-btn"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-black transition-colors border border-gray-200 hover:border-black px-5 py-2.5 rounded-full"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* Right: Summary Panel */}
            <div className="xl:w-96 flex-shrink-0">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
                <h2 className="text-xl font-black text-gray-900 mb-6">Wishlist Summary</h2>

                {/* Item breakdown */}
                <div className="space-y-3 mb-6 max-h-64 overflow-y-auto pr-1">
                  {wishlistProducts.map((p) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                        <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" />
                      </div>
                      <span className="flex-1 text-sm text-gray-700 truncate">{p.title}</span>
                      <span className="text-sm font-bold text-gray-900 flex-shrink-0">${Number(p.price).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <hr className="border-gray-100 mb-5" />

                {/* Totals */}
                <div className="space-y-3 text-sm mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Wishlist items</span>
                    <span className="font-semibold text-gray-900">{wishlistIds.length}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Wishlist value</span>
                    <span className="font-semibold text-gray-900">${wishlistTotal.toFixed(2)}</span>
                  </div>
                  {cartItemCount > 0 && (
                    <div className="flex justify-between text-gray-600">
                      <span>Cart total</span>
                      <span className="font-semibold text-gray-900">${cartTotal.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {/* Grand total */}
                <div className="flex justify-between items-center mb-6 pt-2 border-t border-gray-100">
                  <span className="text-lg font-black text-gray-900">Total</span>
                  <span className="text-2xl font-black text-gray-900">${wishlistTotal.toFixed(2)}</span>
                </div>

                {/* Proceed to Checkout */}
                <Link
                  href="/shipping"
                  id="proceed-checkout-btn"
                  className="w-full bg-black text-white py-4 rounded-xl font-bold text-base hover:bg-gray-800 transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                  Proceed to Checkout
                </Link>

                <Link
                  href="/"
                  className="w-full mt-3 border border-gray-200 text-gray-700 py-3 rounded-xl font-semibold text-sm hover:border-black hover:text-black transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  Continue Shopping
                </Link>

                {/* Trust badges */}
                <div className="mt-5 flex items-center justify-center gap-4 text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Secure Checkout
                  </div>
                  <div className="flex items-center gap-1">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                    Easy Returns
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
