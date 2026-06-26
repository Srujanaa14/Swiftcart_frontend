export interface CheckoutPayload {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  cartItems: { productId: number; quantity: number }[];
  userId?: string;
}

export const submitCheckout = async (payload: CheckoutPayload) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  const res = await fetch(`${baseUrl}/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Checkout failed with status ${res.status}`);
  }
  return res.json();
};
