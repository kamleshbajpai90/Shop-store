import { apiClient } from "@/lib/api/client";
import type { ShopkeeperStatus } from "@/lib/api/auth";

export type Shopkeeper = {
  id: string;
  name: string;
  email: string;
  status: ShopkeeperStatus;
  createdAt: string;
};

export async function fetchShopkeepers() {
  const { data } = await apiClient.get<Shopkeeper[]>("/admin/shopkeepers");
  return data;
}

export async function updateShopkeeperStatus(id: string, status: "APPROVED" | "REJECTED") {
  const { data } = await apiClient.patch<Shopkeeper>(`/admin/shopkeepers/${id}`, { status });
  return data;
}
