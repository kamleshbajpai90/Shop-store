import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchShopkeepers, updateShopkeeperStatus } from "@/lib/api/admin";

export const shopkeepersQueryKey = ["admin", "shopkeepers"] as const;

export function useShopkeepers() {
  return useQuery({ queryKey: shopkeepersQueryKey, queryFn: fetchShopkeepers });
}

export function useUpdateShopkeeperStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: "APPROVED" | "REJECTED" }) =>
      updateShopkeeperStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: shopkeepersQueryKey }),
  });
}
