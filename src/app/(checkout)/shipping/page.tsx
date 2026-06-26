"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useMutation } from "@tanstack/react-query";
import { submitCheckout, CheckoutPayload } from "@/lib/Api/checkout";

// ── Cart entry shape stored in localStorage ──────────────────────
interface CartEntry {
  id: number;      // this is the productId
  quantity: number;
}

function getCartFromStorage(): CartEntry[] {
  try {
    const raw = localStorage.getItem("swiftcart-cart");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    // Support legacy number[] format
    if (Array.isArray(parsed) && parsed.length > 0 && typeof parsed[0] === "number") {
      const map = new Map<number, number>();
      for (const id of parsed as number[]) map.set(id, (map.get(id) ?? 0) + 1);
      return Array.from(map.entries()).map(([id, quantity]) => ({ id, quantity }));
    }
    return parsed as CartEntry[];
  } catch {
    return [];
  }
}

export default function ShippingPage() {
  const router = useRouter();
  const { userId } = useAuth(); // Clerk user ID (may be null for guests)
  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);

  // Read cart from localStorage on mount
  useEffect(() => {
    setCartEntries(getCartFromStorage());
  }, []);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    postalCode: "",
    country: "France",
  });

  const [shippingMethod, setShippingMethod] = useState<"standard" | "express">("standard");
  const [error, setError] = useState<string | null>(null);

  const shippingCost = shippingMethod === "express" ? 15 : 0;

  const orderMutation = useMutation({
    mutationFn: submitCheckout,
    onSuccess: (data) => {
      // Clear the cart after successful order
      localStorage.removeItem("swiftcart-cart");
      // Redirect to payment page (pass orderId in query for confirmation)
      router.push(`/payment?orderId=${data.orderId}`);
    },
    onError: (err: any) => {
      console.error("Order Error:", err);
      setError(err.message || "Failed to place order. Please try again.");
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    if (!form.firstName || !form.lastName || !form.address || !form.city || !form.postalCode) {
      setError("Please fill in all required fields.");
      return;
    }
    if (cartEntries.length === 0) {
      setError("Your cart is empty. Please add items before checking out.");
      return;
    }

    setError(null);

    // Build the payload — productId + quantity only, NO price from frontend
    const cartItems = cartEntries.map((e) => ({
      productId: e.id,
      quantity: e.quantity,
    }));

    const payload: CheckoutPayload = {
      ...form,
      cartItems,
      userId: userId ?? undefined, // pass Clerk ID if logged in
    };

    orderMutation.mutate(payload);
  };

  // For the order summary display (prices shown here are local estimates only)
  const shippingCostDisplay = shippingCost;

  return (
    <div className="min-h-screen bg-orange-50 flex justify-center py-10 px-4">
      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8 items-start">

        {/* Left Column: Shipping Form */}
        <div className="flex-1 w-full bg-gray-100 p-8 rounded-lg shadow-lg">
          <h2 className="text-lg font-semibold mb-6">Shipping Information</h2>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">First Name</label>
              <input
                type="text"
                name="firstName"
                placeholder="John"
                value={form.firstName}
                onChange={handleChange}
                className="w-full border border-gray-300 bg-white rounded-md px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Last Name</label>
              <input
                type="text"
                name="lastName"
                placeholder="Doe"
                value={form.lastName}
                onChange={handleChange}
                className="w-full border border-gray-300 bg-white rounded-md px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Address</label>
                <input
                  type="text"
                  name="address"
                  placeholder="123 Main St"
                  value={form.address}
                  onChange={handleChange}
                  className="w-full border border-gray-300 bg-white rounded-md px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">City</label>
              <input
                type="text"
                name="city"
                placeholder="Paris"
                value={form.city}
                onChange={handleChange}
                className="w-full border border-gray-300 bg-white rounded-md px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Postal Code</label>
              <input
                type="text"
                name="postalCode"
                placeholder="75000"
                value={form.postalCode}
                onChange={handleChange}
                className="w-full border border-gray-300 bg-white rounded-md px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Country</label>
              <select
                name="country"
                value={form.country}
                onChange={handleChange}
                className="w-full border border-gray-300 bg-white rounded-md px-3 py-2.5 text-sm text-gray-900 shadow-sm focus:outline-none focus:border-black focus:ring-1 focus:ring-black transition-colors"
              >
                <option>France</option>
                <option>USA</option>
                <option>UK</option>
              </select>
            </div>
          </div>

          {/* Shipping Method */}
          <div className="mt-10">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Shipping Method</h3>

            {/* Standard */}
            <div
              onClick={() => setShippingMethod("standard")}
              className={`border rounded-md p-4 flex justify-between items-center mb-3 cursor-pointer transition ${
                shippingMethod === "standard"
                  ? "border-black bg-white"
                  : "border-gray-200"
              }`}
            >
              <div>
                <p className="font-bold text-gray-900">Standard Delivery</p>
                <p className="text-sm text-gray-700">3–5 business days</p>
              </div>
              <p className="text-sm font-bold text-gray-900">Free</p>
            </div>

            {/* Express */}
            <div
              onClick={() => setShippingMethod("express")}
              className={`border rounded-md p-4 flex justify-between items-center cursor-pointer transition ${
                shippingMethod === "express"
                  ? "border-black bg-white"
                  : "border-gray-200"
              }`}
            >
              <div>
                <p className="font-bold text-gray-900">Express Priority</p>
                <p className="text-sm text-gray-700">Next business day</p>
              </div>
              <p className="text-sm font-bold text-gray-900">€15.00</p>
            </div>
          </div>

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={orderMutation.isPending}
            className="mt-8 w-full bg-black text-white py-3 rounded-md hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {orderMutation.isPending ? "Placing Order..." : "Place Order"}
          </button>
        </div>

        {/* Right Column: Order Summary */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Order Summary</h3>

            {/* Cart Items from localStorage */}
            <div className="flex flex-col gap-3 mb-4">
              {cartEntries.length === 0 ? (
                <p className="text-sm text-gray-400 italic">No items in cart</p>
              ) : (
                cartEntries.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">Product #{item.id} × {item.quantity}</span>
                    <span className="text-xs text-gray-400 italic">(price from server)</span>
                  </div>
                ))
              )}
            </div>

            <div className="border-t pt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span>{shippingCostDisplay === 0 ? "Free" : `€${shippingCostDisplay.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between font-semibold text-base border-t pt-3 mt-1">
                <span>Total</span>
                <span className="text-xs text-gray-400 italic">Calculated by server</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}