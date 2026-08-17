"use client";

import { useState } from "react";
import { useCreateProduct, useDeleteProduct, useProducts, useUpdateProduct } from "@/hooks/useProducts";
import type { Product } from "@/lib/api/products";

export default function ProductsManager() {
  const { data: products = [], isLoading, isError } = useProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  const isPending = createProduct.isPending || updateProduct.isPending || deleteProduct.isPending;

  function startEdit(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setMessage(null);
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setPrice("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    const priceNum = Number(price);
    try {
      if (editingId) {
        await updateProduct.mutateAsync({ id: editingId, input: { name, price: priceNum } });
        setMessage("Product updated.");
      } else {
        await createProduct.mutateAsync({ name, price: priceNum });
        setMessage("Product added.");
      }
      resetForm();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  async function handleDelete(product: Product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    setMessage(null);
    try {
      await deleteProduct.mutateAsync(product.id);
      if (editingId === product.id) resetForm();
      setMessage("Product deleted.");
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
          {editingId ? "Edit Product" : "New Product"}
        </h2>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 rounded-md border border-black/10 bg-transparent px-3 py-2 text-sm text-black outline-none focus:border-black/30 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
          />
          <input
            type="number"
            min={0}
            step="0.01"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full rounded-md border border-black/10 bg-transparent px-3 py-2 text-sm text-black outline-none focus:border-black/30 sm:w-40 dark:border-white/15 dark:text-zinc-50 dark:focus:border-white/30"
          />
        </div>

        {message && <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-full bg-foreground px-5 py-2 text-sm font-medium text-background transition-colors hover:bg-[#383838] disabled:opacity-50 dark:hover:bg-[#ccc]"
          >
            {isPending ? "Saving..." : editingId ? "Save Changes" : "Add Product"}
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
          Product Catalog
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                <th className="py-2 pr-4 font-medium">Name</th>
                <th className="py-2 pr-4 font-medium">Price</th>
                <th className="py-2 pr-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                    Loading products...
                  </td>
                </tr>
              )}
              {isError && !isLoading && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-red-600 dark:text-red-400">
                    Failed to load products.
                  </td>
                </tr>
              )}
              {!isLoading &&
                !isError &&
                products.map((product) => (
                  <tr key={product.id} className="border-b border-black/5 dark:border-white/5">
                    <td className="py-2 pr-4 text-black dark:text-zinc-50">{product.name}</td>
                    <td className="py-2 pr-4 text-black dark:text-zinc-50">
                      ₹{product.price.toFixed(2)}
                    </td>
                    <td className="py-2 pr-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => startEdit(product)}
                          className="text-xs font-medium text-zinc-600 hover:underline dark:text-zinc-400"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!isLoading && !isError && products.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                    No products yet.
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
