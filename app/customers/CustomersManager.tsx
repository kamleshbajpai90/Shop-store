"use client";

import { useMemo, useState } from "react";
import {
  useCreateCustomer,
  useCustomers,
  useDeleteCustomer,
  usePayCustomerDue,
  useUpdateCustomer,
} from "@/hooks/useCustomers";
import type { CustomerBalance } from "@/lib/api/customers";

type Filter = "all" | "paid" | "unpaid";

export default function CustomersManager() {
  const { data: customers = [], isLoading, isError } = useCustomers();
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();
  const payCustomerDue = usePayCustomerDue();

  const [filter, setFilter] = useState<Filter>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");

  const isPending =
    createCustomer.isPending ||
    updateCustomer.isPending ||
    deleteCustomer.isPending ||
    payCustomerDue.isPending;

  const filtered = useMemo(() => {
    if (filter === "all") return customers;
    return customers.filter((c) => c.status === filter);
  }, [customers, filter]);

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "paid", label: "Paid" },
    { key: "unpaid", label: "Not Fully Paid" },
  ];

  function startEdit(customer: CustomerBalance) {
    setEditingId(customer.id);
    setName(customer.name);
    setPhone(customer.phone ?? "");
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setPhone("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    try {
      if (editingId) {
        await updateCustomer.mutateAsync({ id: editingId, input: { name, phone } });
        setMessage("Customer updated.");
      } else {
        await createCustomer.mutateAsync({ name, phone });
        setMessage("Customer added.");
      }
      resetForm();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  function startPay(customer: CustomerBalance) {
    setPayingId(customer.id);
    setPayAmount(customer.amountDue.toFixed(2));
    setMessage(null);
  }

  function cancelPay() {
    setPayingId(null);
    setPayAmount("");
  }

  async function handlePaySubmit(e: React.FormEvent, customer: CustomerBalance) {
    e.preventDefault();
    setMessage(null);
    const amount = Number(payAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setMessage("Enter a valid payment amount.");
      return;
    }

    try {
      await payCustomerDue.mutateAsync({ id: customer.id, amount });
      setMessage("Payment recorded.");
      cancelPay();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  async function handleDelete(customer: CustomerBalance) {
    if (!window.confirm(`Delete "${customer.name}"?`)) return;
    setMessage(null);
    try {
      await deleteCustomer.mutateAsync(customer.id);
      if (editingId === customer.id) resetForm();
      setMessage("Customer deleted.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-semibold text-black dark:text-zinc-50">
          {editingId ? "Edit Customer" : "New Customer"}
        </h2>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Customer name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 rounded-md border border-black/10 bg-transparent px-3 py-2 text-sm text-black outline-none focus:border-black/30 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
          />
          <input
            type="text"
            placeholder="Phone (optional)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="flex-1 rounded-md border border-black/10 bg-transparent px-3 py-2 text-sm text-black outline-none focus:border-black/30 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
          />
        </div>

        {message && <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:opacity-50 dark:hover:bg-[#ccc]"
          >
            {isPending ? "Saving..." : editingId ? "Save Changes" : "Add Customer"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-black/10 px-5 py-2 text-sm font-medium text-zinc-600 hover:bg-black/5 dark:border-white/15 dark:text-zinc-400 dark:hover:bg-white/5"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="flex flex-col gap-4 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-black dark:text-zinc-50">Customer List</h2>
          <div className="flex gap-2">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  filter === f.key
                    ? "bg-foreground text-background"
                    : "border border-black/10 text-zinc-600 hover:bg-black/5 dark:border-white/15 dark:text-zinc-400 dark:hover:bg-white/5"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                <th className="py-2 pr-4 font-medium">Customer</th>
                <th className="py-2 pr-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={2} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                    Loading customers...
                  </td>
                </tr>
              )}
              {isError && !isLoading && (
                <tr>
                  <td colSpan={2} className="py-6 text-center text-red-600 dark:text-red-400">
                    Failed to load customers.
                  </td>
                </tr>
              )}
              {!isLoading &&
                !isError &&
                filtered.map((c) => (
                  <tr key={c.id} className="border-b border-black/5 dark:border-white/5">
                    <td className="py-2 pr-4">
                      <div className="flex flex-col">
                        <span className="text-black dark:text-zinc-50">{c.name}</span>
                        {c.phone && (
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            {c.phone}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2 pr-4">
                      {payingId === c.id ? (
                        <form
                          onSubmit={(e) => handlePaySubmit(e, c)}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            max={c.amountDue}
                            value={payAmount}
                            onChange={(e) => setPayAmount(e.target.value)}
                            autoFocus
                            className="w-24 rounded-md border border-black/10 bg-transparent px-2 py-1 text-xs text-black outline-none focus:border-black/30 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
                          />
                          <button
                            type="submit"
                            disabled={isPending}
                            className="text-xs font-medium text-green-600 hover:underline disabled:opacity-50 dark:text-green-400"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={cancelPay}
                            className="text-xs font-medium text-zinc-600 hover:underline dark:text-zinc-400"
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <div className="flex gap-3">
                          {c.amountDue > 0 && (
                            <button
                              onClick={() => startPay(c)}
                              className="text-xs font-medium text-green-600 hover:underline dark:text-green-400"
                            >
                              Pay Due
                            </button>
                          )}
                          <button
                            onClick={() => startEdit(c)}
                            className="text-xs font-medium text-zinc-600 hover:underline dark:text-zinc-400"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(c)}
                            className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              {!isLoading && !isError && filtered.length === 0 && (
                <tr>
                  <td colSpan={2} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                    No customers found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
