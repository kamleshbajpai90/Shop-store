import { apiClient } from "@/lib/api/client";

export type Product = {
  id: string;
  name: string;
  price: number;
};

export async function fetchProducts() {
  const { data } = await apiClient.get<Product[]>("/products");
  return data;
}

export async function createProduct(input: { name: string; price: number }) {
  const { data } = await apiClient.post<Product>("/products", input);
  return data;
}

export async function updateProduct(id: string, input: { name: string; price: number }) {
  const { data } = await apiClient.patch<Product>(`/products/${id}`, input);
  return data;
}

export async function deleteProduct(id: string) {
  await apiClient.delete(`/products/${id}`);
}
