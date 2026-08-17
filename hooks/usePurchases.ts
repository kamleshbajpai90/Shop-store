import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  type CartItem,
  createPurchase,
  deletePurchase,
  fetchPurchases,
  updatePurchase,
} from "@/lib/api/purchases";
import { customersQueryKey } from "@/hooks/useCustomers";

export const purchasesQueryKey = ["purchases"] as const;

export function usePurchases() {
  return useQuery({ queryKey: purchasesQueryKey, queryFn: fetchPurchases });
}

export function useCreatePurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createPurchase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchasesQueryKey });
      queryClient.invalidateQueries({ queryKey: customersQueryKey });
    },
  });
}

export function useUpdatePurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: { items: CartItem[]; amountPaid: number } }) =>
      updatePurchase(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchasesQueryKey });
      queryClient.invalidateQueries({ queryKey: customersQueryKey });
    },
  });
}

export function useDeletePurchase() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deletePurchase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchasesQueryKey });
      queryClient.invalidateQueries({ queryKey: customersQueryKey });
    },
  });
}
