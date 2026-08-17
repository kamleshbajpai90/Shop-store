import { apiClient } from "@/lib/api/client";

export type CustomerBalance = {
  id: string;
  name: string;
  phone: string | null;
  totalAmount: number;
  totalPaid: number;
  amountDue: number;
  status: "paid" | "unpaid";
  purchaseCount: number;
};

export type Customer = {
  id: string;
  name: string;
  phone: string | null;
};

export async function fetchCustomers() {
  const { data } = await apiClient.get<CustomerBalance[]>("/customers");
  return data;
}

export async function createCustomer(input: { name: string; phone?: string }) {
  const { data } = await apiClient.post<Customer>("/customers", input);
  return data;
}

export async function updateCustomer(id: string, input: { name: string; phone?: string }) {
  const { data } = await apiClient.patch<Customer>(`/customers/${id}`, input);
  return data;
}

export async function deleteCustomer(id: string) {
  await apiClient.delete(`/customers/${id}`);
}

export async function payCustomerDue(id: string, amount: number) {
  await apiClient.post(`/customers/${id}/pay`, { amount });
}
