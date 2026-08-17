"use client";

import { useRouter } from "next/navigation";
import { useLogout } from "@/hooks/useAuth";

export default function PendingApprovalPage() {
  const router = useRouter();
  const logout = useLogout();

  async function handleLogout() {
    await logout.mutateAsync();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <div className="flex w-full max-w-sm flex-col gap-4 rounded-xl border border-black/10 bg-white p-6 text-center dark:border-white/10 dark:bg-zinc-900">
        <h1 className="text-lg font-semibold text-black dark:text-zinc-50">
          Pending Approval
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Your account is pending admin approval. Please check back later.
        </p>
        <button
          onClick={handleLogout}
          className="rounded-full border border-black/10 px-5 py-2 text-sm font-medium text-zinc-600 hover:bg-black/5 dark:border-white/15 dark:text-zinc-400 dark:hover:bg-white/5"
        >
          Log Out
        </button>
      </div>
    </div>
  );
}
