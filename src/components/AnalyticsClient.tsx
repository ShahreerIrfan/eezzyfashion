"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { AppShell, NavUser } from "@/components/AppShell";
import { formatBDT } from "@/lib/calculations";

interface SheetOption {
  id: string;
  name: string;
}

interface AnalyticsSummary {
  totalOrders: number;
  confirmedOrders: number;
  pendingOrders: number;
  confirmedValue: number;
  totalQuantity: number;
  confirmationRate: number;
}

interface ProductMixRow {
  productId: string;
  name: string;
  sku: string;
  quantity: number;
  revenue: number;
  orders: number;
}

interface DailyTrendRow {
  date: string;
  orders: number;
  confirmed: number;
  revenue: number;
}

export function AnalyticsClient({
  user,
  sheets,
}: {
  user: NavUser;
  sheets: SheetOption[];
}) {
  const [selectedSheetId, setSelectedSheetId] = useState<string>(
    user.role === "ADMIN" ? "ALL" : sheets[0]?.id || ""
  );
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [productMix, setProductMix] = useState<ProductMixRow[]>([]);
  const [dailyTrends, setDailyTrends] = useState<DailyTrendRow[]>([]);
  const [sheetBreakdown, setSheetBreakdown] = useState<
    Array<{
      sheetId: string;
      name: string;
      totalOrders: number;
      confirmedOrders: number;
      confirmedValue: number;
      confirmationRate: number;
    }>
  >([]);

  const fetchAnalytics = useCallback(async () => {
    if (!selectedSheetId) return;
    if (selectedSheetId === "ALL" && user.role === "ADMIN") {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const data = await res.json();
        setSummary(data.summary);
        setSheetBreakdown(data.sheetBreakdown || []);
        setProductMix([]);
        setDailyTrends([]);
      }
      return;
    }

    const params = new URLSearchParams();
    if (dateFrom) params.set("dateFrom", dateFrom);
    if (dateTo) params.set("dateTo", dateTo);
    const res = await fetch(`/api/sheets/${selectedSheetId}/analytics?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setSummary(data.summary);
      setProductMix(data.productMix || []);
      setDailyTrends(data.dailyTrends || []);
      setSheetBreakdown([]);
    }
  }, [selectedSheetId, dateFrom, dateTo, user.role]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return (
    <AppShell
      user={user}
      title="Product Mix & Analytics"
      headerRight={
        <select
          value={selectedSheetId}
          onChange={(e) => setSelectedSheetId(e.target.value)}
          className="rounded-lg border border-[#E5E9E7] bg-white px-3 py-1.5 text-sm font-medium text-[#142C25]"
        >
          {user.role === "ADMIN" && <option value="ALL">All Sheets (Combined)</option>}
          {sheets.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      }
    >
      <div className="space-y-6">
        {selectedSheetId !== "ALL" && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E9E7] bg-white p-4">
            <span className="text-xs font-medium text-[#64748B]">Date Range:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="rounded-lg border border-[#E5E9E7] px-2.5 py-1.5 text-xs"
            />
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="rounded-lg border border-[#E5E9E7] px-2.5 py-1.5 text-xs"
            />
          </div>
        )}

        {summary && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
            <StatCard label="Total Orders" value={String(summary.totalOrders)} />
            <StatCard label="Confirmed" value={String(summary.confirmedOrders)} accent />
            <StatCard label="Pending" value={String(summary.pendingOrders)} />
            <StatCard label="Confirmation Rate" value={`${summary.confirmationRate}%`} />
            <StatCard label="Total Qty" value={String(summary.totalQuantity)} />
            <StatCard label="Confirmed Value" value={formatBDT(summary.confirmedValue)} accent />
          </div>
        )}

        {dailyTrends.length > 0 && (
          <div className="rounded-xl border border-[#E5E9E7] bg-white p-5">
            <h2 className="mb-4 text-sm font-semibold text-[#142C25]">Daily Order Trends</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E9E7" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748B" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
                  <Tooltip />
                  <Bar dataKey="orders" name="Total Orders" fill="#1F6B50" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="confirmed" name="Confirmed" fill="#86EFAC" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {productMix.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
            <div className="border-b border-[#E5E9E7] px-5 py-3.5">
              <h2 className="text-sm font-semibold text-[#142C25]">Product Mix Breakdown</h2>
            </div>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-xs font-semibold uppercase text-[#64748B]">
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3 text-right">Orders</th>
                  <th className="px-4 py-3 text-right">Qty Ordered</th>
                  <th className="px-4 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9E7]">
                {productMix.map((row) => (
                  <tr key={row.productId} className="hover:bg-[#F5F7F6]/60">
                    <td className="px-4 py-3 font-medium text-[#142C25]">{row.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#64748B]">{row.sku}</td>
                    <td className="px-4 py-3 text-right">{row.orders}</td>
                    <td className="px-4 py-3 text-right font-semibold">{row.quantity}</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#1F6B50]">
                      {formatBDT(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {sheetBreakdown.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-[#E5E9E7] bg-white">
            <div className="border-b border-[#E5E9E7] px-5 py-3.5">
              <h2 className="text-sm font-semibold text-[#142C25]">Sheet-wise Performance</h2>
            </div>
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5E9E7] bg-[#F5F7F6] text-xs font-semibold uppercase text-[#64748B]">
                  <th className="px-4 py-3">Sheet</th>
                  <th className="px-4 py-3 text-right">Total Orders</th>
                  <th className="px-4 py-3 text-right">Confirmed</th>
                  <th className="px-4 py-3 text-right">Rate</th>
                  <th className="px-4 py-3 text-right">Confirmed Value</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9E7]">
                {sheetBreakdown.map((s) => (
                  <tr key={s.sheetId} className="hover:bg-[#F5F7F6]/60">
                    <td className="px-4 py-3 font-medium text-[#142C25]">{s.name}</td>
                    <td className="px-4 py-3 text-right">{s.totalOrders}</td>
                    <td className="px-4 py-3 text-right">{s.confirmedOrders}</td>
                    <td className="px-4 py-3 text-right">{s.confirmationRate}%</td>
                    <td className="px-4 py-3 text-right font-semibold text-[#1F6B50]">
                      {formatBDT(s.confirmedValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-xl border border-[#E5E9E7] bg-white p-4">
      <p className="text-xs font-medium text-[#64748B]">{label}</p>
      <p
        className={`mt-1 text-lg font-bold ${
          accent ? "text-[#1F6B50]" : "text-[#142C25]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
