"use client";

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { formatNumber, formatRupiah } from "@/lib/utils";

const COLORS = ["#a8895b", "#1f1c18", "#6d7159", "#c9b48f", "#857d72", "#a3423a"];

function shortDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short" }).format(date);
}

export function RevenueChart({ data }: { data: { date: string; revenue: number; orders: number }[] }) {
  if (!data.length) {
    return <p className="flex h-64 items-center justify-center text-sm text-muted">Belum ada data pendapatan pada periode ini.</p>;
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a8895b" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#a8895b" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e2d5c3" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fontSize: 10, fill: "#857d72" }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis tickFormatter={(v) => `${Math.round(Number(v) / 1000)}k`} tick={{ fontSize: 10, fill: "#857d72" }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            formatter={(value) => [formatRupiah(Number(value)), "Pendapatan"]}
            labelFormatter={(value) => shortDate(String(value))}
            contentStyle={{ border: "1px solid #e2d5c3", borderRadius: 0, fontSize: 12 }}
          />
          <Area type="monotone" dataKey="revenue" stroke="#8b6f45" strokeWidth={2} fill="url(#revenueFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OrdersChart({ data }: { data: { date: string; orders: number }[] }) {
  if (!data.length) {
    return <p className="flex h-56 items-center justify-center text-sm text-muted">Belum ada data pesanan.</p>;
  }
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e2d5c3" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="date" tickFormatter={shortDate} tick={{ fontSize: 10, fill: "#857d72" }} axisLine={false} tickLine={false} minTickGap={24} />
          <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#857d72" }} axisLine={false} tickLine={false} width={28} />
          <Tooltip formatter={(value) => [formatNumber(Number(value)), "Pesanan"]} labelFormatter={(value) => shortDate(String(value))} contentStyle={{ border: "1px solid #e2d5c3", borderRadius: 0, fontSize: 12 }} />
          <Bar dataKey="orders" fill="#1f1c18" maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryChart({ data }: { data: { name: string; revenue: number; qty: number }[] }) {
  if (!data.length) {
    return <p className="flex h-56 items-center justify-center text-sm text-muted">Belum ada penjualan per kategori.</p>;
  }
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="revenue" nameKey="name" innerRadius={45} outerRadius={80} paddingAngle={2}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => formatRupiah(Number(value))} contentStyle={{ border: "1px solid #e2d5c3", borderRadius: 0, fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
