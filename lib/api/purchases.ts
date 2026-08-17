import { apiClient } from "@/lib/api/client";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type Purchase = {
  id: string;
  customerId: string;
  customerName: string;
  items: CartItem[];
  totalAmount: number;
  amountPaid: number;
  amountDue: number;
  createdAt: string;
};

export async function fetchPurchases() {
  const { data } = await apiClient.get<Purchase[]>("/purchases");
  return data;
}

export async function createPurchase(input: {
  customerId: string;
  items: CartItem[];
  amountPaid: number;
}) {
  const { data } = await apiClient.post<Purchase>("/purchases", input);
  return data;
}

export async function updatePurchase(id: string, input: { items: CartItem[]; amountPaid: number }) {
  const { data } = await apiClient.patch<Purchase>(`/purchases/${id}`, input);
  return data;
}

export async function deletePurchase(id: string) {
  await apiClient.delete(`/purchases/${id}`);
}
