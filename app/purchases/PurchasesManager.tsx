"use client";

import { useMemo, useState } from "react";
import { useCustomers } from "@/hooks/useCustomers";
import { useProducts } from "@/hooks/useProducts";
import { useCreatePurchase, useDeletePurchase, usePurchases, useUpdatePurchase } from "@/hooks/usePurchases";
import type { CartItem, Purchase } from "@/lib/api/purchases";
import type { Product } from "@/lib/api/products";
import type { CustomerBalance } from "@/lib/api/customers";

export default function PurchasesManager() {
  const { data: purchases = [], isLoading: purchasesLoading, isError: purchasesError } =
    usePurchases();
  const { data: customers = [] } = useCustomers();
  const { data: products = [], isLoading: productsLoading } = useProducts();
  const createPurchase = useCreatePurchase();
  const updatePurchase = useUpdatePurchase();
  const deletePurchase = useDeletePurchase();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [customerId, setCustomerId] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [showCustomerOptions, setShowCustomerOptions] = useState(false);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [amountPaid, setAmountPaid] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const isPending = createPurchase.isPending || updatePurchase.isPending || deletePurchase.isPending;

  const filteredCustomers = useMemo(() => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) || (c.phone ?? "").toLowerCase().includes(query)
    );
  }, [customers, customerSearch]);

  const cart: CartItem[] = useMemo(
    () =>
      products
        .filter((p) => (quantities[p.id] ?? 0) > 0)
        .map((p) => ({
          productId: p.id,
          name: p.name,
          price: p.price,
          quantity: quantities[p.id],
        })),
    [products, quantities]
  );

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const paid = Number(amountPaid) || 0;
  const due = Math.max(totalAmount - paid, 0);

  function setQuantity(productId: string, value: number) {
    setQuantities((prev) => ({ ...prev, [productId]: Math.max(0, value) }));
  }

  function resetForm() {
    setEditingId(null);
    setCustomerId("");
    setCustomerSearch("");
    setShowCustomerOptions(false);
    setQuantities({});
    setAmountPaid("");
  }

  function startEdit(purchase: Purchase) {
    setEditingId(purchase.id);
    setCustomerId(purchase.customerId);
    setCustomerSearch(purchase.customerName);
    setShowCustomerOptions(false);
    const nextQuantities: Record<string, number> = {};
    for (const item of purchase.items) {
      nextQuantities[item.productId] = item.quantity;
    }
    setQuantities(nextQuantities);
    setAmountPaid(String(purchase.amountPaid));
    setMessage(null);
  }

  function selectCustomer(customer: CustomerBalance) {
    setCustomerId(customer.id);
    setCustomerSearch(customer.name);
    setShowCustomerOptions(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!editingId && !customerId) {
      setMessage("Please select a customer.");
      return;
    }
    if (cart.length === 0) {
      setMessage("Please select at least one product.");
      return;
    }

    try {
      if (editingId) {
        await updatePurchase.mutateAsync({ id: editingId, input: { items: cart, amountPaid: paid } });
        setMessage("Purchase updated.");
      } else {
        await createPurchase.mutateAsync({ customerId, items: cart, amountPaid: paid });
        setMessage("Purchase recorded.");
      }
      resetForm();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  async function handleDelete(purchase: Purchase) {
    if (!window.confirm(`Delete this purchase for "${purchase.customerName}"?`)) return;
    setMessage(null);
    try {
      await deletePurchase.mutateAsync(purchase.id);
      if (editingId === purchase.id) resetForm();
      setMessage("Purchase deleted.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-zinc-900"
      >
        <h2 className="text-lg font-semibold text-black dark:text-zinc-50">
          {editingId ? "Edit Purchase" : "New Purchase"}
        </h2>

        <div className="relative flex flex-col gap-2">
          <label className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Customer
          </label>
          <input
            type="text"
            value={customerSearch}
            disabled={!!editingId}
            onChange={(e) => {
              setCustomerSearch(e.target.value);
              setCustomerId("");
              setShowCustomerOptions(true);
            }}
            onFocus={() => setShowCustomerOptions(true)}
            onBlur={() => setTimeout(() => setShowCustomerOptions(false), 150)}
            placeholder="Search customer by name or phone"
            className="rounded-md border border-black/10 bg-transparent px-3 py-2 text-sm text-black outline-none focus:border-black/30 disabled:opacity-60 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
          />
          {showCustomerOptions && !editingId && (
            <div className="absolute top-full z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-md border border-black/10 bg-white shadow-lg dark:border-white/15 dark:bg-zinc-800">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => (
                  <button
                    key={customer.id}
                    type="button"
                    onMouseDown={() => selectCustomer(customer)}
                    className={`flex w-full flex-col px-3 py-2 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10 ${
                      customer.id === customerId ? "bg-black/5 dark:bg-white/10" : ""
                    }`}
                  >
                    <span className="text-black dark:text-zinc-50">{customer.name}</span>
                    {customer.phone && (
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {customer.phone}
                      </span>
                    )}
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400">
                  No matching customers.
                </p>
              )}
            </div>
          )}
          {customers.length === 0 && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              No customers yet. Add one in the Customers tab first.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Products</span>
          <div className="flex flex-col divide-y divide-black/5 rounded-md border border-black/10 dark:divide-white/5 dark:border-white/10">
            {products.map((product: Product) => (
              <div key={product.id} className="flex items-center justify-between gap-4 px-3 py-2">
                <div className="flex flex-col">
                  <span className="text-sm text-black dark:text-zinc-50">{product.name}</span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    ₹{product.price.toFixed(2)}
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  value={quantities[product.id] ?? ""}
                  onChange={(e) => setQuantity(product.id, Number(e.target.value))}
                  placeholder="0"
                  className="w-20 rounded-md border border-black/10 bg-transparent px-2 py-1 text-right text-sm text-black outline-none focus:border-black/30 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
                />
              </div>
            ))}
            {!productsLoading && products.length === 0 && (
              <p className="px-3 py-4 text-sm text-zinc-500 dark:text-zinc-400">
                No products yet. Add one in the Products tab first.
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2 rounded-md bg-zinc-50 p-4 dark:bg-black/40">
          <div className="flex justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Total Amount</span>
            <span className="font-medium text-black dark:text-zinc-50">
              ₹{totalAmount.toFixed(2)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 text-sm">
            <label htmlFor="amountPaid" className="text-zinc-600 dark:text-zinc-400">
              Amount Paid
            </label>
            <input
              id="amountPaid"
              type="number"
              min={0}
              step="0.01"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              placeholder="0.00"
              className="w-32 rounded-md border border-black/10 bg-transparent px-2 py-1 text-right text-sm text-black outline-none focus:border-black/30 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
            />
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Amount Due</span>
            <span
              className={`font-medium ${due > 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}`}
            >
              ₹{due.toFixed(2)}
            </span>
          </div>
        </div>

        {message && <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:opacity-50 dark:hover:bg-[#ccc]"
          >
            {isPending ? "Saving..." : editingId ? "Save Changes" : "Record Purchase"}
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

      <div className="rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold text-black dark:text-zinc-50">
          Purchase History
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                <th className="py-2 pr-4 font-medium">Customer</th>
                <th className="py-2 pr-4 font-medium">Items</th>
                <th className="py-2 pr-4 font-medium">Total</th>
                <th className="py-2 pr-4 font-medium">Paid</th>
                <th className="py-2 pr-4 font-medium">Due</th>
                <th className="py-2 pr-4 font-medium">Date</th>
                <th className="py-2 pr-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {purchasesLoading && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                    Loading purchases...
                  </td>
                </tr>
              )}
              {purchasesError && !purchasesLoading && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-red-600 dark:text-red-400">
                    Failed to load purchases.
                  </td>
                </tr>
              )}
              {!purchasesLoading &&
                !purchasesError &&
                purchases.map((purchase) => (
                  <tr key={purchase.id} className="border-b border-black/5 dark:border-white/5">
                    <td className="py-2 pr-4 text-black dark:text-zinc-50">
                      {purchase.customerName}
                    </td>
                    <td className="py-2 pr-4 text-zinc-600 dark:text-zinc-400">
                      {purchase.items.map((item) => `${item.name} x${item.quantity}`).join(", ")}
                    </td>
                    <td className="py-2 pr-4 text-black dark:text-zinc-50">
                      ₹{purchase.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4 text-black dark:text-zinc-50">
                      ₹{purchase.amountPaid.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4">
                      <span
                        className={
                          purchase.amountDue > 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-zinc-500 dark:text-zinc-400"
                        }
                      >
                        ₹{purchase.amountDue.toFixed(2)}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-zinc-600 dark:text-zinc-400">
                      {new Date(purchase.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => startEdit(purchase)}
                          className="text-xs font-medium text-zinc-600 hover:underline dark:text-zinc-400"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(purchase)}
                          className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!purchasesLoading && !purchasesError && purchases.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                    No purchases yet.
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
