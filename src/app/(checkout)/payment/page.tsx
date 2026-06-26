import Link from "next/link";

export default function PaymentPage() {
  // Dummy cart items to keep the identical right-column pattern as the shipping page
  const cartItems = [
    { id: 1, name: "Product One", qty: 2, price: 29.99 },
    { id: 2, name: "Product Two", qty: 1, price: 49.99 },
  ];

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shippingCost = 0; // Assuming standard for this success page dummy display
  const total = subtotal + shippingCost;

  // Using Intl.NumberFormat for robust currency formatting.
  const currencyFormatter = new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
  });

  return (
    <div className="min-h-screen bg-orange-50 flex justify-center py-10 px-4">
      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8 items-start">
        
        {/* Left Column: Payment Success Message */}
        <div className="flex-1 w-full bg-gray-100 p-8 rounded-lg shadow-lg flex flex-col items-center justify-center text-center min-h-[400px]">
          
          {/* Success Checkmark Icon */}
          <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6 shadow-sm">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
          <p className="text-gray-600 mb-8 max-w-md">
            Thank you for your purchase. Your payment has been processed successfully and your order is now being prepared for shipment.
          </p>
          
          {/* Return Button */}
          <Link 
            href="/"
            className="bg-black text-white px-8 py-3 rounded-md hover:bg-gray-800 transition"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Right Column: Order Summary (Keeping the exact same pattern) */}
        <div className="w-full lg:w-1/3 flex flex-col gap-4">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Order Summary</h3>

            {/* Cart Items */}
            <div className="flex flex-col gap-3 mb-4">
              {cartItems.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {item.name} × {item.qty}
                  </span>
                  <span className="font-medium">
                    {currencyFormatter.format(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>
                <span>{currencyFormatter.format(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span>{shippingCost === 0 ? "Free" : currencyFormatter.format(shippingCost)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base border-t pt-3 mt-1">
                <span>Total Paid</span>
                <span>{currencyFormatter.format(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
