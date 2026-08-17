import CustomersManager from "@/app/customers/CustomersManager";

export default function CustomersPage() {
  return (
    <div className="flex flex-1 flex-col items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-12 sm:px-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold text-black dark:text-zinc-50">Customers</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Manage customers and track outstanding balances.
          </p>
        </div>

        <CustomersManager />
      </main>
    </div>
  );
}
