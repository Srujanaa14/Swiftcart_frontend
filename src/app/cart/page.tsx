"use client";

import { useState, useEffect } from "react";
import { useAuth, SignInButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/Api/products";
import { useLocalStorage } from "@/app/hooks/useLocalStorage";

// --- Types ---
interface CartEntry {
  id: number;
  quantity: number;
}

// --- Component ---
export default function CartPage() {
  const { isLoaded, userId } = useAuth();
  const [checkedIds, setCheckedIds] = useState<Set<number>>(new Set());

  // ── Shared localStorage state ────────────────────────────────────────────
  const [wishlistIds] = useLocalStorage<number[]>("swiftcart-wishlist", []);
  const [cart, setCart] = useLocalStorage<CartEntry[]>("swiftcart-cart", []);

  // Default-check all items once cart hydrates from localStorage
  useEffect(() => {
    if (cart.length > 0 && checkedIds.size === 0) {
      setCheckedIds(new Set(cart.map((e) => e.id)));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.length]);

  // ── Fetch products from backend via TanStack Query ────────────────────────
  const { data: allProducts = [], isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const getProductById = (id: number) => allProducts.find((p) => p.id === id);

  // ── Checkbox handlers ────────────────────────────────────────────────────
  const toggleCheck = (id: number) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const allChecked = cart.length > 0 && cart.every((e) => checkedIds.has(e.id));
  const toggleAll = () => {
    if (allChecked) {
      setCheckedIds(new Set());
    } else {
      setCheckedIds(new Set(cart.map((e) => e.id)));
    }
  };

  // ── Quantity handlers ────────────────────────────────────────────────────
  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev.map((e) => (e.id === id ? { ...e, quantity: Math.max(1, e.quantity + delta) } : e))
    );
  };

  const removeItem = (id: number) => {
    setCart((prev) => prev.filter((e) => e.id !== id));
    setCheckedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  };

  const clearCart = () => {
    setCart([]);
    setCheckedIds(new Set());
  };

  // ── Derived totals ───────────────────────────────────────────────────────
  const checkedItems = cart.filter((e) => checkedIds.has(e.id));
  const subtotal = checkedItems.reduce((sum, e) => {
    const product = getProductById(e.id);
    return sum + (Number(product?.price) ?? 0) * e.quantity;
  }, 0);
  const tax = subtotal * 0.08;
  const shipping = subtotal > 0 ? (subtotal >= 500 ? 0 : 9.99) : 0;
  const total = subtotal + tax + shipping;

  // Enrich cart entries with product data
  const cartWithProducts = cart.map((e) => ({
    ...e,
    product: getProductById(e.id),
  }));

  const cartTotalItems = cart.reduce((s, e) => s + e.quantity, 0);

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
          {/* Wishlist icon */}
          <Link href="/wishlist" className="relative p-2 text-gray-600 hover:text-red-500 transition-colors" aria-label="Wishlist">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishlistIds.length > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Cart icon — active on this page */}
          <Link href="/cart" className="relative p-2 text-black transition-colors" aria-label="Cart">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartTotalItems > 0 && (
              <span className="absolute top-0 right-0 bg-black text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cartTotalItems}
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
          <span className="text-black font-semibold">Shopping Cart</span>
        </div>

        <h1 className="text-4xl font-black text-gray-900 mb-2">Shopping Cart</h1>
        <p className="text-gray-500 mb-8">
          {isLoading
            ? "Loading..."
            : `${cartTotalItems} item${cartTotalItems !== 1 ? "s" : ""} in your cart`}
        </p>

        {/* ── Loading Skeleton ── */}
        {isLoading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 shadow-sm animate-pulse flex gap-5">
                <div className="w-28 h-28 bg-gray-200 rounded-xl" />
                <div className="flex-1 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Empty State ── */}
        {!isLoading && cart.length === 0 && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-8 max-w-sm">
              Looks like you haven&apos;t added anything yet. Browse our products and find something you love.
            </p>
            <Link href="/" className="bg-black text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition-colors">
              Continue Shopping
            </Link>
          </div>
        )}

        {/* ── Cart Content ── */}
        {!isLoading && cart.length > 0 && (
          <div className="flex flex-col xl:flex-row gap-8">
            {/* ── Left: Items List ── */}
            <div className="flex-1 min-w-0">
              {/* Select-All header */}
              <div className="bg-white rounded-2xl shadow-sm px-6 py-4 mb-4 flex items-center justify-between border border-gray-100">
                <label className="flex items-center gap-3 cursor-pointer select-none">
                  <div className="relative">
                    <input
                      id="select-all"
                      type="checkbox"
                      checked={allChecked}
                      onChange={toggleAll}
                      className="sr-only"
                    />
                    <div
                      onClick={toggleAll}
                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all duration-200 ${
                        allChecked
                          ? "bg-black border-black"
                          : cart.some((e) => checkedIds.has(e.id))
                          ? "bg-gray-400 border-gray-400"
                          : "bg-white border-gray-300 hover:border-gray-500"
                      }`}
                    >
                      {(allChecked || cart.some((e) => checkedIds.has(e.id))) && (
                        <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                          {allChecked ? (
                            <polyline points="1.5,6 5,9.5 10.5,2.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                          ) : (
                            <line x1="2" y1="6" x2="10" y2="6" stroke="white" strokeWidth="2" strokeLinecap="round" />
                          )}
                        </svg>
                      )}
                    </div>
                  </div>
                  <span className="font-semibold text-gray-800">
                    Select All <span className="text-gray-400 font-normal">({checkedIds.size}/{cart.length} selected)</span>
                  </span>
                </label>

                {cart.length > 0 && (
                  <button
                    onClick={clearCart}
                    className="text-sm text-red-500 hover:text-red-700 font-medium transition-colors flex items-center gap-1.5"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6l-1 14H6L5 6" />
                      <path d="M10 11v6M14 11v6" />
                      <path d="M9 6V4h6v2" />
                    </svg>
                    Clear All
                  </button>
                )}
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                {cartWithProducts.map(({ id, quantity, product }) => {
                  if (!product) return null;
                  const isChecked = checkedIds.has(id);
                  const itemTotal = Number(product.price) * quantity;

                  return (
                    <div
                      key={id}
                      className={`bg-white rounded-2xl shadow-sm border transition-all duration-200 overflow-hidden ${
                        isChecked ? "border-black/20 shadow-md" : "border-gray-100 opacity-70"
                      }`}
                    >
                      <div className="flex items-start gap-4 p-5">
                        {/* Custom Checkbox */}
                        <div className="pt-1">
                          <div
                            onClick={() => toggleCheck(id)}
                            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all duration-200 flex-shrink-0 ${
                              isChecked ? "bg-black border-black" : "bg-white border-gray-300 hover:border-gray-500"
                            }`}
                          >
                            {isChecked && (
                              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                                <polyline points="1.5,6 5,9.5 10.5,2.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </div>
                        </div>

                        {/* Product Image */}
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden flex-shrink-0 bg-gray-100">
                          <img
                            src={product.imageUrl}
                            alt={product.title}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              {product.category?.name && (
                                <span className="inline-block bg-gray-100 text-gray-600 text-xs font-bold px-2.5 py-0.5 rounded-full mb-1">
                                  {product.category.name}
                                </span>
                              )}
                              <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-tight">
                                <Link href={`/products/${product.id}`} className="hover:underline">
                                  {product.title}
                                </Link>
                              </h3>
                              <p className="text-sm text-gray-400 mt-0.5 line-clamp-1">{product.description}</p>

                              {/* Rating */}
                              <div className="flex items-center gap-1 mt-1.5">
                                <svg width="14" height="14" viewBox="0 0 20 20" fill="#FFC107">
                                  <path d="M10 1l2.6 6.1 6.8.6-5.1 4.5 1.5 6.7-5.8-3.4-5.8 3.4 1.5-6.7-5.1-4.5 6.8-.6L10 1z" />
                                </svg>
                                <span className="text-xs font-semibold text-gray-700">4.5</span>
                                <span className="text-xs text-gray-400">(0)</span>
                              </div>
                            </div>

                            {/* Price */}
                            <div className="text-right">
                              <div className="text-xl font-black text-gray-900">${itemTotal.toFixed(2)}</div>
                              {quantity > 1 && (
                                <div className="text-xs text-gray-400 mt-0.5">${Number(product.price).toFixed(2)} each</div>
                              )}
                            </div>
                          </div>

                          {/* Quantity + Remove */}
                          <div className="flex items-center justify-between mt-4">
                            {/* Quantity Control */}
                            <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                              <button
                                id={`qty-dec-${id}`}
                                onClick={() => updateQty(id, -1)}
                                disabled={quantity <= 1}
                                className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-lg"
                              >
                                −
                              </button>
                              <span className="w-10 text-center text-sm font-bold text-gray-900 select-none">
                                {quantity}
                              </span>
                              <button
                                id={`qty-inc-${id}`}
                                onClick={() => updateQty(id, 1)}
                                className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors font-bold text-lg"
                              >
                                +
                              </button>
                            </div>

                            {/* Remove */}
                            <button
                              id={`remove-${id}`}
                              onClick={() => removeItem(id)}
                              className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition-colors"
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14H6L5 6" />
                                <path d="M10 11v6M14 11v6" />
                                <path d="M9 6V4h6v2" />
                              </svg>
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Bottom accent bar when checked */}
                      {isChecked && (
                        <div className="h-0.5 bg-gradient-to-r from-black via-gray-600 to-transparent mx-5 mb-1 rounded-full opacity-20" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Continue Shopping */}
              <div className="mt-6">
                <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-black transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  Continue Shopping
                </Link>
              </div>
            </div>

            {/* ── Right: Order Summary ── */}
            <div className="xl:w-96 flex-shrink-0">
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
                <h2 className="text-xl font-black text-gray-900 mb-6">Order Summary</h2>

                {/* Selection info */}
                <div className="bg-gray-50 rounded-xl p-4 mb-6 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 11l3 3L22 4" />
                      <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                    </svg>
                    <span>
                      <span className="font-bold text-black">{checkedIds.size}</span> of{" "}
                      <span className="font-bold text-black">{cart.length}</span> items selected for billing
                    </span>
                  </div>
                </div>

                {/* Selected items breakdown */}
                {checkedItems.length > 0 && (
                  <div className="space-y-2 mb-6 max-h-48 overflow-y-auto pr-1">
                    {checkedItems.map((e) => {
                      const p = getProductById(e.id);
                      if (!p) return null;
                      return (
                        <div key={e.id} className="flex justify-between text-sm">
                          <span className="text-gray-600 truncate max-w-[180px]">
                            {p.title} <span className="text-gray-400">×{e.quantity}</span>
                          </span>
                          <span className="font-semibold text-gray-900 ml-2">
                            ${(Number(p.price) * e.quantity).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {checkedItems.length > 0 && <hr className="border-gray-100 mb-6" />}

                {/* Totals */}
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-gray-900">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Tax (8%)</span>
                    <span className="font-semibold text-gray-900">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className={`font-semibold ${shipping === 0 && subtotal > 0 ? "text-green-600" : "text-gray-900"}`}>
                      {subtotal === 0 ? "—" : shipping === 0 ? "Free 🎉" : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>

                  {subtotal > 0 && subtotal < 500 && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                      💡 Add <strong>${(500 - subtotal).toFixed(2)}</strong> more to get free shipping!
                    </div>
                  )}
                </div>

                <hr className="border-gray-100 my-5" />

                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-black text-gray-900">Total</span>
                  <span className="text-2xl font-black text-gray-900">${total.toFixed(2)}</span>
                </div>

                {/* Checkout CTA */}
                <button
                  id="checkout-btn"
                  disabled={checkedItems.length === 0}
                  className="w-full bg-black text-white py-4 rounded-xl font-bold text-base hover:bg-gray-800 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] flex items-center justify-center gap-2"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                    <line x1="1" y1="10" x2="23" y2="10" />
                  </svg>
                  {checkedItems.length === 0
                    ? "Select items to checkout"
                    : `Checkout (${checkedItems.reduce((s, e) => s + e.quantity, 0)} item${checkedItems.reduce((s, e) => s + e.quantity, 0) !== 1 ? "s" : ""})`}
                </button>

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
