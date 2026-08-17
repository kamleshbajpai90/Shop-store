"use client";

import { useState } from "react";
import { useShopkeepers, useUpdateShopkeeperStatus } from "@/hooks/useAdmin";
import type { Shopkeeper } from "@/lib/api/admin";

type Filter = "PENDING" | "APPROVED" | "REJECTED" | "ALL";

export default function AdminManager() {
  const { data: shopkeepers = [], isLoading, isError } = useShopkeepers();
  const updateStatus = useUpdateShopkeeperStatus();
  const [filter, setFilter] = useState<Filter>("PENDING");
  const [message, setMessage] = useState<string | null>(null);

  const filtered =
    filter === "ALL" ? shopkeepers : shopkeepers.filter((s) => s.status === filter);

  const filters: { key: Filter; label: string }[] = [
    { key: "PENDING", label: "Pending" },
    { key: "APPROVED", label: "Approved" },
    { key: "REJECTED", label: "Rejected" },
    { key: "ALL", label: "All" },
  ];

  async function handleDecision(shopkeeper: Shopkeeper, status: "APPROVED" | "REJECTED") {
    setMessage(null);
    try {
      await updateStatus.mutateAsync({ id: shopkeeper.id, status });
      setMessage(`${shopkeeper.name} ${status === "APPROVED" ? "approved" : "rejected"}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-black dark:text-zinc-50">
          Shopkeeper Requests
        </h2>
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

      {message && <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-zinc-500 dark:border-white/10 dark:text-zinc-400">
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Email</th>
              <th className="py-2 pr-4 font-medium">Status</th>
              <th className="py-2 pr-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                  Loading...
                </td>
              </tr>
            )}
            {isError && !isLoading && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-red-600 dark:text-red-400">
                  Failed to load shopkeepers.
                </td>
              </tr>
            )}
            {!isLoading &&
              !isError &&
              filtered.map((s) => (
                <tr key={s.id} className="border-b border-black/5 dark:border-white/5">
                  <td className="py-2 pr-4 text-black dark:text-zinc-50">{s.name}</td>
                  <td className="py-2 pr-4 text-zinc-600 dark:text-zinc-400">{s.email}</td>
                  <td className="py-2 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        s.status === "APPROVED"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                          : s.status === "REJECTED"
                            ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400"
                            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="py-2 pr-4">
                    {s.status === "PENDING" ? (
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleDecision(s, "APPROVED")}
                          disabled={updateStatus.isPending}
                          className="text-xs font-medium text-green-600 hover:underline disabled:opacity-50 dark:text-green-400"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleDecision(s, "REJECTED")}
                          disabled={updateStatus.isPending}
                          className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50 dark:text-red-400"
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">—</span>
                    )}
                  </td>
                </tr>
              ))}
            {!isLoading && !isError && filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-zinc-500 dark:text-zinc-400">
                  No shopkeepers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
