
"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Wallet, LayoutDashboard, RefreshCw,
  Plus, Search, Pencil, Trash2,
  Check, X, Database
} from "lucide-react";

type Expense = {
  id: number;
  name: string;
  amount: number;
  category: string;
  status: string;
  source: string;
};

const categories = [
  "Software", "Office", "Travel",
  "Food", "Marketing", "Other"
];

export default function Home() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Software");
  const [editing, setEditing] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [connected, setConnected] = useState(false);

  const money = (n: number) =>
    "₹" + n.toLocaleString("en-IN");

  const loadExpenses = useCallback(async () => {
    try {
      const res = await fetch("/api/expenses", {
        cache: "no-store"
      });
      if (!res.ok) throw new Error("Database unavailable");
      const data = await res.json();
      setExpenses(data);
      setConnected(true);
    } catch {
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadExpenses();
    const timer = setInterval(loadExpenses, 5000);
    return () => clearInterval(timer);
  }, [loadExpenses]);

  async function request(
    method: string,
    body?: object,
    url = "/api/expenses"
  ) {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Request failed");
    }
    return data;
  }

  function resetForm() {
    setName("");
    setAmount("");
    setCategory("Software");
    setEditing(null);
  }

  async function saveExpense() {
    if (
      !name.trim() ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      setMessage("Enter a valid name and amount.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        name,
        amount: Number(amount),
        category
      };

      if (editing !== null) {
        await request("PUT", {
          id: editing,
          ...payload
        });
        setMessage("Expense updated successfully.");
      } else {
        await request("POST", payload);
        setMessage("Expense added successfully.");
      }

      resetForm();
      await loadExpenses();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Failed to save"
      );
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(id: number, status: string) {
    setBusy(true);
    try {
      await request("PUT", { id, status });
      await loadExpenses();
      setMessage("Expense " + status.toLowerCase() + ".");
    } catch {
      setMessage("Unable to update expense.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteExpense(id: number) {
    if (!confirm("Delete this expense?")) return;

    setBusy(true);
    try {
      await request(
        "DELETE",
        undefined,
        "/api/expenses?id=" + id
      );
      if (editing === id) resetForm();
      await loadExpenses();
      setMessage("Expense deleted.");
    } catch {
      setMessage("Unable to delete expense.");
    } finally {
      setBusy(false);
    }
  }

  const activeExpenses = expenses.filter(
    e => e.status !== "Rejected"
  );

  const total = activeExpenses.reduce(
    (sum, e) => sum + Number(e.amount), 0
  );

  const pending = expenses.filter(
    e => e.status === "Pending"
  ).length;

  const claudeCount = expenses.filter(
    e => e.source.toLowerCase() === "claude"
  ).length;

  const budget = 75000;

  const filtered = expenses.filter(e =>
    (e.name + " " + e.category + " " + e.source)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex">

      <aside className="hidden md:flex w-60 bg-slate-950 text-white p-6 flex-col">
        <div className="flex items-center gap-3">
          <Wallet className="text-emerald-400" />
          <h1 className="text-2xl font-bold">
            SpendPilot
          </h1>
        </div>

        <p className="text-xs text-slate-400 mt-3">
          Business Expense Management
        </p>

        <div className="mt-10 bg-emerald-600 rounded-lg p-3 flex gap-3">
          <LayoutDashboard size={20} />
          Dashboard
        </div>

        <div className="mt-auto pt-10 text-xs text-slate-400">
          <Database size={18} />
          <p className="mt-2">
            {connected ? "Database connected" : "Database offline"}
          </p>
          <p className="mt-2">SpendPilot v1.0</p>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 md:p-8">

        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <p className="text-emerald-600 text-sm font-bold">
              FINANCIAL WORKSPACE
            </p>
            <h2 className="text-3xl font-bold mt-2">
              Expense Dashboard
            </h2>
            <p className="text-slate-500 mt-2">
              Track, manage and approve business expenses.
            </p>
          </div>

          <button
            onClick={loadExpenses}
            className="bg-white border rounded-lg px-4 py-3 flex gap-2 items-center"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mt-8">
          {[
            ["Total Expenses", money(total)],
            ["Monthly Budget", money(budget)],
            ["Remaining Budget", money(budget - total)],
            ["Pending Approvals", pending]
          ].map(([label, value]) => (
            <div key={label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                {label}
              </p>
              <h3 className="text-2xl font-bold mt-3">
                {value}
              </h3>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-5 mt-6">

          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-bold text-lg">
              Spending by Category
            </h3>

            <div className="space-y-4 mt-5">
              {categories.map(c => {
                const value = activeExpenses
                  .filter(e => e.category === c)
                  .reduce((s, e) => s + Number(e.amount), 0);

                return (
                  <div key={c}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{c}</span>
                      <span>{money(value)}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full">
                      <div
                        className="h-2 bg-emerald-500 rounded-full"
                        style={{
                          width: `${total ? value / total * 100 : 0}%`
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="bg-white rounded-xl border border-slate-200 p-6">
            <h3 className="font-bold text-lg">
              Integration Overview
            </h3>

            <div className="mt-5 bg-emerald-50 rounded-xl p-5">
              <p className="text-emerald-700 text-sm">
                Claude-created expenses
              </p>
              <h2 className="text-4xl font-bold text-emerald-800 mt-2">
                {claudeCount}
              </h2>
            </div>

            <p className="mt-4 text-sm text-slate-500">
              {connected
                ? "Live database connected. Refreshes every 5 seconds."
                : "Unable to connect to database."}
            </p>

            <p className="mt-3 text-sm text-slate-500">
              No AI models or AI API keys inside SpendPilot.
            </p>
          </section>

        </div>

        <section className="bg-white rounded-xl border border-slate-200 p-6 mt-6">
          <h3 className="text-lg font-bold">
            {editing !== null ? "Edit Expense" : "Add New Expense"}
          </h3>

          <div className="flex flex-wrap gap-3 mt-4">
            <input
              className="border border-slate-300 rounded-lg p-3 flex-1 min-w-40"
              placeholder="Expense name"
              value={name}
              onChange={e => setName(e.target.value)}
            />

            <input
              className="border border-slate-300 rounded-lg p-3 w-36"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Amount (INR)"
              value={amount}
              onChange={e => setAmount(e.target.value)}
            />

            <select
              className="border border-slate-300 rounded-lg p-3"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {categories.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <button
              disabled={busy}
              onClick={saveExpense}
              className="bg-emerald-600 text-white px-5 py-3 rounded-lg flex items-center gap-2 disabled:opacity-50"
            >
              <Plus size={18} />
              {editing !== null ? "Save Changes" : "Add Expense"}
            </button>

            {editing !== null && (
              <button onClick={resetForm}
                className="border rounded-lg px-4">
                Cancel
              </button>
            )}
          </div>

          {message && (
            <p className="mt-3 text-sm text-slate-600">
              {message}
            </p>
          )}
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 mt-6 overflow-x-auto">
          <div className="flex justify-between flex-wrap gap-3 mb-5">
            <h3 className="text-lg font-bold">
              All Expenses
            </h3>

            <div className="flex items-center border rounded-lg px-3">
              <Search size={16} />
              <input
                className="p-2 outline-none"
                placeholder="Search expenses..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <p>Loading expenses...</p>
          ) : (
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-100 text-slate-500 text-sm">
                <tr>
                  {["Expense", "Category", "Amount", "Source", "Status", "Actions"].map(h => (
                    <th key={h} className="p-3">{h}</th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filtered.map(e => (
                  <tr key={e.id} className="border-b border-slate-100">
                    <td className="p-3 font-medium">{e.name}</td>
                    <td className="p-3">{e.category}</td>
                    <td className="p-3">{money(Number(e.amount))}</td>

                    <td className="p-3">
                      <span className={
                        e.source.toLowerCase() === "claude"
                          ? "bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-xs"
                          : "bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs"
                      }>
                        {e.source}
                      </span>
                    </td>

                    <td className="p-3">
                      <span className={`px-3 py-1 rounded-full text-xs ${e.status === "Approved"
                          ? "bg-green-100 text-green-700"
                          : e.status === "Rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-700"
                        }`}>
                        {e.status}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex gap-4">
                        <button
                          disabled={busy}
                          title="Edit"
                          className="text-blue-600"
                          onClick={() => {
                            setEditing(e.id);
                            setName(e.name);
                            setAmount(String(e.amount));
                            setCategory(e.category);
                          }}
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          disabled={busy}
                          title="Approve"
                          className="text-green-600"
                          onClick={() => changeStatus(e.id, "Approved")}
                        >
                          <Check size={19} />
                        </button>

                        <button
                          disabled={busy}
                          title="Reject"
                          className="text-orange-600"
                          onClick={() => changeStatus(e.id, "Rejected")}
                        >
                          <X size={19} />
                        </button>

                        <button
                          disabled={busy}
                          title="Delete"
                          className="text-red-600"
                          onClick={() => deleteExpense(e.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {!loading && filtered.length === 0 && (
            <p className="text-center text-slate-500 py-8">
              No expenses found.
            </p>
          )}
        </section>

      </main>
    </div>
  );
}
