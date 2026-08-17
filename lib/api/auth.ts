import { apiClient } from "@/lib/api/client";

export type Role = "ADMIN" | "SHOPKEEPER";
export type ShopkeeperStatus = "PENDING" | "APPROVED" | "REJECTED";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: ShopkeeperStatus;
};

export async function fetchMe() {
  const { data } = await apiClient.get<SessionUser>("/auth/me");
  return data;
}

export async function login(input: { email: string; password: string }) {
  const { data } = await apiClient.post<SessionUser>("/auth/login", input);
  return data;
}

export async function signup(input: { name: string; email: string; password: string }) {
  const { data } = await apiClient.post<{
    id: string;
    name: string;
    email: string;
    status: ShopkeeperStatus;
  }>("/auth/signup", input);
  return data;
}

export async function logout() {
  await apiClient.post("/auth/logout");
}
