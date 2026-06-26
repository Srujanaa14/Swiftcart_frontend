// app/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import ProductCard from "@/components/utils/cards";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useQuery } from "@tanstack/react-query";
import { fetchProducts } from "@/lib/Api/products";

// Cart entry format that supports quantity
interface CartEntry {
  id: number;
  quantity: number;
}

export default function Home() {
  const { isLoaded, userId } = useAuth();
  const [activeCategory, setActiveCategory] = useState("All");
  const [wishlistIds, setWishlistIds] = useLocalStorage<number[]>("swiftcart-wishlist", []);
  const [cartEntries, setCartEntries] = useLocalStorage<CartEntry[]>("swiftcart-cart", []);
  const [searchQuery, setSearchQuery] = useState("");

  // ── Fetch products using TanStack Query ─────────────────────────────────
  const { data: products = [], isLoading: loading, error } = useQuery({
    queryKey: ["products"],
    queryFn: fetchProducts,
  });

  const fetchError = error
    ? "Could not load products. Please make sure the backend server is running."
    : null;

  // Derive cart badge count
  const cartTotalItems = cartEntries.reduce((sum, e) => sum + e.quantity, 0);

  // Unique category names from the API data
  const categories = [
    "All",
    ...Array.from(
      new Set(
        products.map((p) => p.category?.name || "").filter(Boolean) as string[]
      )
    ),
  ];


  const toggleWishlist = (productId: number) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const addToCart = (productId: number) => {
    setCartEntries((prev) => {
      const existing = prev.find((e) => e.id === productId);
      if (existing) {
        return prev.map((e) => (e.id === productId ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { id: productId, quantity: 1 }];
    });
  };

  // Filter products by category and search bar
  const filteredProducts = products.filter((product) => {
    const categoryName = product.category?.name || "";
    const matchesCategory = activeCategory === "All" || categoryName === activeCategory;
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.description ?? "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white px-8 py-4 flex items-center justify-between shadow-sm sticky top-0 z-50">

        {/* Left: SwiftCart Logo */}
        <div className="flex items-center gap-2 text-black cursor-pointer">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
          </svg>
          <span className="text-2xl font-black tracking-tighter">SwiftCart</span>
        </div>

        {/* Center: Links */}
        <div className="hidden md:flex gap-8 text-sm font-bold text-gray-600">
          <a href="#" className="text-black transition-colors">Home</a>
          <a href="#" className="hover:text-black transition-colors">Products</a>
        </div>

        {/* Right: Icons */}
        <div className="flex items-center gap-5">
          {/* Heart / Wishlist Icon */}
          <Link href="/wishlist" className="relative p-2 text-gray-600 hover:text-red-500 transition-colors" aria-label="Wishlist">
            <svg
              width="24" height="24" viewBox="0 0 24 24"
              fill={wishlistIds.length > 0 ? "#ef4444" : "none"}
              stroke={wishlistIds.length > 0 ? "#ef4444" : "currentColor"}
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              className="transition-all duration-200"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l8.84-8.84 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {wishlistIds.length > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Cart Icon */}
          <Link href="/cart" className="relative p-2 text-gray-600 hover:text-black transition-colors">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {cartTotalItems > 0 && (
              <span className="absolute top-0 right-0 bg-black text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {cartTotalItems}
              </span>
            )}
          </Link>

          {/* Clerk Auth */}
          {isLoaded && !userId && (
            <>
              <SignInButton mode="modal">
                <span className="text-sm font-bold text-gray-600 hover:text-black transition-colors cursor-pointer px-2">Sign In</span>
              </SignInButton>
              <SignUpButton mode="modal">
                <span className="bg-black text-white rounded-full font-medium text-sm px-5 py-2 hover:bg-gray-800 transition-colors cursor-pointer inline-block">Sign Up</span>
              </SignUpButton>
            </>
          )}
          {isLoaded && userId && <UserButton />}
        </div>
      </nav>

      <main className="p-8">
        <div className="max-w-[1600px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
            {/* Spacer to center heading */}
            <div className="hidden md:block md:w-96"></div>

            <h1 className="text-3xl font-bold text-gray-900 text-center mb-4 md:mb-0">Welcome to Our Store</h1>

            {/* Search Bar */}
            <div className="relative w-full md:w-96">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors text-gray-800"
              />
              <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </div>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-col mb-8 gap-4">
            <h2 className="text-2xl font-bold text-gray-900">Our Products</h2>
            <div className="flex flex-wrap justify-start gap-2 w-full">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === category
                      ? "bg-black text-white border border-black"
                      : "bg-white text-gray-600 border border-gray-200 hover:border-black hover:text-black"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6 justify-items-center">

            {/* Loading skeleton */}
            {loading && Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="w-full max-w-[340px] bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden animate-pulse">
                <div className="w-full h-64 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-10 bg-gray-200 rounded-lg mt-4" />
                </div>
              </div>
            ))}

            {/* Error state */}
            {!loading && fetchError && (
              <div className="col-span-full flex flex-col items-center py-20 text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <p className="text-red-500 font-semibold text-lg mb-1">Failed to load products</p>
                <p className="text-gray-400 text-sm">{fetchError}</p>
              </div>
            )}

            {/* Empty state */}
            {!loading && !fetchError && filteredProducts.length === 0 && (
              <div className="col-span-full text-center py-20">
                <p className="text-gray-400 text-lg">No products found.</p>
              </div>
            )}

            {/* Product cards — data from backend via TanStack Query */}
            {!loading && !fetchError && filteredProducts.map((product) => (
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
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={() => toggleWishlist(product.id)}
                onAddToCart={() => addToCart(product.id)}
              />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}


