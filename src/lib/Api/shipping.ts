// ─── Shipping form payload (existing /shipping endpoint) ──────────────────────
export interface ShippingPayload {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  shippingMethod: 'standard' | 'express';
  cartItems: any[];
  total: number;
}

export const shippingdata = async (payload: ShippingPayload) => {
  const res = await fetch('http://localhost:3001/shipping', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error('Invalid server error');
  }

  const data = await res.json();
  if (!res.ok) {
    const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(msg);
  }
  return data;
};

// ─── Order creation payload (new POST /orders endpoint) ───────────────────────
// Each cart item sends ONLY productId + quantity.
// The backend fetches the real price from the DB — frontend price is IGNORED.
export interface OrderCartItem {
  productId: number; // must match a real product ID in the DB
  quantity: number;
}

export interface CreateOrderPayload {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  shippingMethod?: 'standard' | 'express';
  cartItems: OrderCartItem[];
  userId?: string; // Clerk user ID (optional — guest orders allowed)
}

export const createOrder = async (payload: CreateOrderPayload) => {
  const res = await fetch('http://localhost:3002/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const contentType = res.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    throw new Error('Server returned an unexpected response. Please try again.');
  }

  const data = await res.json();
  if (!res.ok) {
    const msg = Array.isArray(data.message) ? data.message.join(', ') : data.message;
    throw new Error(msg);
  }
  return data;
};
