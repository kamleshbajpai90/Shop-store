import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createCustomer,
  deleteCustomer,
  fetchCustomers,
  payCustomerDue,
  updateCustomer,
} from "@/lib/api/customers";

export const customersQueryKey = ["customers"] as const;

export function useCustomers() {
  return useQuery({ queryKey: customersQueryKey, queryFn: fetchCustomers });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKey }),
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: { name: string; phone?: string } }) =>
      updateCustomer(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKey }),
  });
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customersQueryKey }),
  });
}

export function usePayCustomerDue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => payCustomerDue(id, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customersQueryKey });
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
    },
  });
}
