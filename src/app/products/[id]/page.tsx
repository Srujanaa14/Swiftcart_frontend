"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth, SignInButton, UserButton } from "@clerk/nextjs";
import { useQuery } from "@tanstack/react-query";
import { fetchProductById } from "@/lib/Api/products";
import { useLocalStorage } from "@/app/hooks/useLocalStorage";

interface CartEntry {
  id: number;
  quantity: number;
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isLoaded, userId } = useAuth();

  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [wishlistIds, setWishlistIds] = useLocalStorage<number[]>("swiftcart-wishlist", []);
  const [cartEntries, setCartEntries] = useLocalStorage<CartEntry[]>("swiftcart-cart", []);

  // ── Fetch single product using TanStack Query ─────────────────
  const {
    data: product = null, //
    isLoading: loading, 
    error,
  } = useQuery({   
    queryKey: ["product", id],
    queryFn: () => fetchProductById(Number(id)),
    enabled: !!id,
  });

  const fetchError = error ? "Product not found or the server is unreachable." : null;
  const cartTotalItems = cartEntries.reduce((sum, e) => sum + e.quantity, 0);
  const isWishlisted = product ? wishlistIds.includes(product.id) : false;

  const toggleWishlist = () => {
    if (!product) return; 
    setWishlistIds((prev) =>
      prev.includes(product.id) ? prev.filter((i) => i !== product.id) : [...prev, product.id]
    );
  };

  const handleAddToCart = () => {
    if (!product) return;
    setCartEntries((prev) => {
      const existing = prev.find((e) => e.id === product.id);
      if (existing) {
        return prev.map((e) =>
          e.id === product.id ? { ...e, quantity: e.quantity + quantity } : e
        );
      }
      return [...prev, { id: product.id, quantity }];
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  // Use imageUrl as the single image; in the future you could expand to a gallery
  const images = product ? [product.imageUrl] : [];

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
          {/* Wishlist */}
          <Link href="/wishlist" className="relative p-2 text-gray-600 hover:text-red-500 transition-colors" aria-label="Wishlist">
            <svg width="24" height="24" viewBox="0 0 24 24"
              fill={wishlistIds.length > 0 ? "#ef4444" : "none"}
              stroke={wishlistIds.length > 0 ? "#ef4444" : "currentColor"}
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className="transition-all duration-200">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishlistIds.length > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link href="/cart" className="relative p-2 text-gray-600 hover:text-black transition-colors" aria-label="Cart">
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

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-8">
          <Link href="/" className="hover:text-black transition-colors">Home</Link>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
          <Link href="/" className="hover:text-black transition-colors">Products</Link>
          {product && (
            <>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6" /></svg>
              <span className="text-black font-semibold truncate max-w-[200px]">{product.title}</span>
            </>
          )}
        </div>

        {/* ── Loading State ── */}
        {loading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse">
            <div className="space-y-4">
              <div className="w-full h-[480px] bg-gray-200 rounded-2xl" />
              <div className="flex gap-3">
                {[1, 2, 3].map((i) => <div key={i} className="w-20 h-20 bg-gray-200 rounded-xl" />)}
              </div>
            </div>
            <div className="space-y-5 pt-4">
              <div className="h-6 bg-gray-200 rounded w-1/4" />
              <div className="h-10 bg-gray-200 rounded w-3/4" />
              <div className="h-5 bg-gray-200 rounded w-1/3" />
              <div className="h-8 bg-gray-200 rounded w-1/4" />
              <div className="h-24 bg-gray-200 rounded w-full" />
              <div className="h-14 bg-gray-200 rounded-xl w-full" />
            </div>
          </div>
        )}

        {/* ── Error State ── */}
        {!loading && fetchError && (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Product Not Found</h2>
            <p className="text-gray-500 mb-8 max-w-sm">{fetchError}</p>
            <button
              onClick={() => router.back()}
              className="bg-black text-white px-8 py-3 rounded-full font-semibold hover:bg-gray-800 transition-colors"
            >
              ← Go Back
            </button>
          </div>
        )}
        

        {/* ── Product Detail ── */}
        {!loading && !fetchError && product && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

            {/* Left: Image Gallery */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="relative w-full h-[480px] bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 group">
                <img
                  src={images[activeImage]}
                  alt={product.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Wishlist button on image */}
                <button
                  onClick={toggleWishlist}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-xl shadow-md hover:bg-white transition-all duration-200 hover:scale-110"
                  aria-label="Toggle Wishlist"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24"
                    fill={isWishlisted ? "#ef4444" : "none"}
                    stroke={isWishlisted ? "#ef4444" : "#6b7280"}
                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    className="transition-all duration-200">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>

                {/* Category Badge */}
                {product.category?.name && (
                  <div className="absolute top-4 left-4">
                    <span className="bg-[#0b0f19] text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm">
                      {product.category.name}
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnail strip — only shown if we ever expand to multiple images */}
              {images.length > 1 && (
                <div className="flex gap-3">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all duration-200 ${
                        activeImage === idx ? "border-black shadow-md scale-105" : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <img src={img} alt={`${product.title} view ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Product Info */}
            <div className="flex flex-col pt-2">

              {/* Category + Stock */}
              <div className="flex items-center gap-3 mb-3">
                {product.category?.name && (
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                    {product.category.name}
                  </span>
                )}
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  product.isAvailable && product.stock > 0
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-600"
                }`}>
                  {product.isAvailable && product.stock > 0 ? `✓ In Stock (${product.stock})` : "✕ Out of Stock"}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-4xl font-black text-gray-900 leading-tight mb-4">
                {product.title}
              </h1>
              <p className="text-gray-600 mb-6">{product.id}</p>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-5">
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <svg key={star} width="18" height="18" viewBox="0 0 20 20"
                      fill={star <= 4 ? "#FFC107" : "#e5e7eb"}>
                      <path d="M10 1l2.6 6.1 6.8.6-5.1 4.5 1.5 6.7-5.8-3.4-5.8 3.4 1.5-6.7-5.1-4.5 6.8-.6L10 1z" />
                    </svg>
                  ))}
                </div>
                <span className="text-sm text-gray-500">4.0 · No reviews yet</span>
              </div>

              {/* Price */}
              <div className="mb-6">
                <span className="text-4xl font-black text-gray-900">
                  ${Number(product.price).toFixed(2)}
                </span>
              </div>

              {/* Divider */}
              <hr className="border-gray-100 mb-6" />

              {/* Description */}
              <div className="mb-8">
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">Description</h2>
                <p className="text-gray-700 leading-relaxed text-base">
                  {product.description || "No description available."}
                </p>
              </div>

              {/* Quantity Selector */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-500 uppercase tracking-widest mb-3">
                  Quantity
                </label>
                <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden w-fit">
                  <button
                    id="qty-decrease"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    className="w-11 h-11 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-xl"
                  >
                    −
                  </button>
                  <span className="w-14 text-center text-base font-bold text-gray-900 select-none">
                    {quantity}
                  </span>
                  <button
                    id="qty-increase"
                    onClick={() => setQuantity((q) => Math.min(product.stock || 99, q + 1))}
                    disabled={quantity >= (product.stock || 99)}
                    className="w-11 h-11 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-xl"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <button
                  id="add-to-cart-btn"
                  onClick={handleAddToCart}
                  disabled={!product.isAvailable || product.stock === 0}
                  className={`flex-1 py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-300 active:scale-[0.98] ${
                    addedToCart
                      ? "bg-green-600 text-white"
                      : "bg-[#0b0f19] text-white hover:bg-gray-800"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {addedToCart ? (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      Added to Cart!
                    </>
                  ) : (
                    <>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                      </svg>
                      Add to Cart
                    </>
                  )}
                </button>

                <button
                  id="wishlist-btn"
                  onClick={toggleWishlist}
                  className={`sm:w-14 h-14 flex items-center justify-center rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                    isWishlisted
                      ? "border-red-400 bg-red-50 text-red-500"
                      : "border-gray-200 text-gray-500 hover:border-red-300 hover:text-red-400"
                  }`}
                  aria-label="Toggle Wishlist"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24"
                    fill={isWishlisted ? "#ef4444" : "none"}
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    className="transition-all duration-200">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
              </div>

              {/* Product Meta */}
              <div className="bg-gray-50 rounded-2xl p-5 space-y-3 text-sm">
                <div className="flex items-center gap-3 text-gray-600">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                  <span><strong className="text-gray-900">Secure</strong> payments & data protection</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="1" y="3" width="15" height="13" rx="2"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                  <span>Free shipping on orders <strong className="text-gray-900">over $500</strong></span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  <span>Easy <strong className="text-gray-900">30-day</strong> returns</span>
                </div>
              </div>

              {/* Back button */}
              <button
                onClick={() => router.back()}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-black transition-colors"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
                Back to Products
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
