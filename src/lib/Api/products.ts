export interface ApiProduct {
  id: number;
  title: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  isAvailable: boolean;
  category: { id: number; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export const fetchProducts = async (): Promise<ApiProduct[]> => {
  const baseUrl =process.env.NEXT_PUBLIC_API_BASE_URL;
  const res = await fetch(`${baseUrl}/products`);

  if (!res.ok) throw new Error(`Server responded with status ${res.status}`);
  return res.json();
};


// implemented for the product details page and url incude product id
export const fetchProductById = async (id: number): Promise<ApiProduct> => {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3002";
  
  const res = await fetch(`${baseUrl}/products/${id}`);

  if (!res.ok) throw new Error(`Product not found or server error`);
  return res.json();
};
