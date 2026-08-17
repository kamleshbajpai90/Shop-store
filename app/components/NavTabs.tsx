"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLogout, useMe } from "@/hooks/useAuth";

const shopkeeperTabs = [
  { href: "/customers", label: "Customers" },
  { href: "/products", label: "Products" },
  { href: "/purchases", label: "Purchases" },
];

const adminTabs = [{ href: "/admin", label: "Admin" }];

export default function NavTabs() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me, isLoading } = useMe();
  const logout = useLogout();

  async function handleLogout() {
    await logout.mutateAsync();
    router.push("/login");
    router.refresh();
  }

  if (isLoading) {
    return (
      <nav className="flex justify-center border-b border-black/10 bg-white dark:border-white/10 dark:bg-zinc-900">
        <div className="flex w-full max-w-4xl items-center px-6 py-3 sm:px-10" />
      </nav>
    );
  }

  if (!me) {
    return (
      <nav className="flex justify-center border-b border-black/10 bg-white dark:border-white/10 dark:bg-zinc-900">
        <div className="flex w-full max-w-4xl items-center justify-end px-6 py-3 sm:px-10">
          <Link
            href="/login"
            className="text-sm font-medium text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Log In
          </Link>
        </div>
      </nav>
    );
  }

  const tabs = me.role === "ADMIN" ? adminTabs : shopkeeperTabs;

  return (
    <nav className="flex justify-center border-b border-black/10 bg-white dark:border-white/10 dark:bg-zinc-900">
      <div className="flex w-full max-w-4xl items-center gap-1 px-6 sm:px-10">
        {tabs.map((tab) => {
          const active = pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "border-black text-black dark:border-white dark:text-white"
                  : "border-transparent text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
        <div className="ml-auto flex items-center gap-3">
          <span className="text-sm text-zinc-500 dark:text-zinc-400">{me.name}</span>
          <button
            onClick={handleLogout}
            className="text-sm font-medium text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white"
          >
            Log Out
          </button>
        </div>
      </div>
    </nav>
  );
}
