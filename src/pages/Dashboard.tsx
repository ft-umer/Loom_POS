import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import { useLang } from "@/contexts/LangContext";
import {
  Scissors, Package, DollarSign, AlertTriangle, TrendingUp, TrendingDown,
  Users, ArrowRight, Receipt, Wallet, BarChart3
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell
} from "recharts";
import type { ClothSale, CartonSale, Customer, Expense } from "@/lib/dummyData";

interface DashboardProps {
  clothSales: ClothSale[];
  cartonSales: CartonSale[];
  customers: Customer[];
  expenses: Expense[];
}

export default function Dashboard({ clothSales, cartonSales, customers, expenses }: DashboardProps) {
  const navigate = useNavigate();
  const { t } = useLang();

  const stats = useMemo(() => {
    const clothTotal = clothSales.reduce((s, c) => s + c.total, 0);
    const clothPayment = clothSales.reduce((s, c) => s + c.payment, 0);
    const cartonTotal = cartonSales.reduce((s, c) => s + c.total, 0);
    const cartonPayment = cartonSales.reduce((s, c) => s + c.payment, 0);
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalRevenue = clothTotal + cartonTotal;
    const totalPayments = clothPayment + cartonPayment;
    const pending = totalRevenue - totalPayments;
    const collectionRate = totalRevenue > 0 ? Math.round((totalPayments / totalRevenue) * 100) : 0;
    return {
      clothTotal, cartonTotal, totalPayments, pending, totalRevenue,
      totalExpenses, collectionRate, netProfit: totalPayments - totalExpenses,
      totalSales: clothSales.length + cartonSales.length,
    };
  }, [clothSales, cartonSales, expenses]);

  const pendingCustomers = useMemo(() => {
    return customers.map((cust) => {
      const clothTotal = clothSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.total, 0);
      const clothPaid = clothSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.payment, 0);
      const cartonTotal = cartonSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.total, 0);
      const cartonPaid = cartonSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.payment, 0);
      const total = clothTotal + cartonTotal;
      const paid = clothPaid + cartonPaid;
      return { ...cust, total, paid, pending: total - paid, paidPercent: total > 0 ? Math.round((paid / total) * 100) : 100 };
    }).filter(c => c.pending > 0).sort((a, b) => b.pending - a.pending);
  }, [customers, clothSales, cartonSales]);

  const trendData = useMemo(() => {
    const dateMap: Record<string, { date: string; cloth: number; carton: number }> = {};
    clothSales.forEach((s) => {
      if (!dateMap[s.date]) dateMap[s.date] = { date: s.date, cloth: 0, carton: 0 };
      dateMap[s.date].cloth += s.total;
    });
    cartonSales.forEach((s) => {
      if (!dateMap[s.date]) dateMap[s.date] = { date: s.date, cloth: 0, carton: 0 };
      dateMap[s.date].carton += s.total;
    });
    return Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date)).map(d => ({
      ...d,
      date: d.date.slice(5), // MM-DD format
    }));
  }, [clothSales, cartonSales]);

  const pieData = useMemo(() => [
    { name: t.cloth, value: stats.clothTotal },
    { name: t.carton, value: stats.cartonTotal },
  ], [stats, t]);

  const PIE_COLORS = [
    "hsl(var(--chart-1))",
    "hsl(var(--chart-2))",
  ];

  const expenseByCat = useMemo(() => {
    const catMap: Record<string, number> = {};
    expenses.forEach(e => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
    return Object.entries(catMap).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [expenses]);

  return (
    <div className="space-y-5 md:space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {/* Total Revenue */}
        <Card className="relative overflow-hidden border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2 p-3 md:p-5">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{t.totalSales}</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-0 md:p-5 md:pt-0">
            <p className="text-xl md:text-2xl font-bold tracking-tight">Rs {stats.totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{stats.totalSales} {t.results}</p>
          </CardContent>
        </Card>

        {/* Total Payments */}
        <Card className="relative overflow-hidden border-0 shadow-sm bg-gradient-to-br from-success/5 to-success/10">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2 p-3 md:p-5">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{t.totalPayments}</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-success/10 flex items-center justify-center">
              <Wallet className="h-4 w-4 text-success" />
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-0 md:p-5 md:pt-0">
            <p className="text-xl md:text-2xl font-bold tracking-tight text-success">Rs {stats.totalPayments.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{stats.collectionRate}% {t.paid}</p>
          </CardContent>
        </Card>

        {/* Pending */}
        <Card className="relative overflow-hidden border-0 shadow-sm bg-gradient-to-br from-destructive/5 to-destructive/10">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2 p-3 md:p-5">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{t.pendingAmount}</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-0 md:p-5 md:pt-0">
            <p className="text-xl md:text-2xl font-bold tracking-tight text-destructive">Rs {stats.pending.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">{pendingCustomers.length} {t.customers}</p>
          </CardContent>
        </Card>

        {/* Expenses */}
        <Card className="relative overflow-hidden border-0 shadow-sm bg-gradient-to-br from-warning/5 to-warning/10">
          <CardHeader className="flex flex-row items-center justify-between pb-1 md:pb-2 p-3 md:p-5">
            <CardTitle className="text-xs md:text-sm font-medium text-muted-foreground">{t.expenses}</CardTitle>
            <div className="h-8 w-8 rounded-lg bg-warning/10 flex items-center justify-center">
              <Receipt className="h-4 w-4 text-warning" />
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-0 md:p-5 md:pt-0">
            <p className="text-xl md:text-2xl font-bold tracking-tight">Rs {stats.totalExpenses.toLocaleString()}</p>
            <div className="flex items-center gap-1 mt-1">
              {stats.netProfit >= 0 ? (
                <><TrendingUp className="h-3 w-3 text-success" /><span className="text-xs text-success font-medium">+Rs {stats.netProfit.toLocaleString()}</span></>
              ) : (
                <><TrendingDown className="h-3 w-3 text-destructive" /><span className="text-xs text-destructive font-medium">-Rs {Math.abs(stats.netProfit).toLocaleString()}</span></>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 md:gap-3">
        <Button variant="outline" className="h-auto py-3 flex flex-col gap-1.5 border-dashed hover:border-primary hover:bg-primary/5" onClick={() => navigate("/cloth-sales")}>
          <Scissors className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium">{t.addClothSale}</span>
        </Button>
        <Button variant="outline" className="h-auto py-3 flex flex-col gap-1.5 border-dashed hover:border-primary hover:bg-primary/5" onClick={() => navigate("/carton-sales")}>
          <Package className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium">{t.addCartonSale}</span>
        </Button>
        <Button variant="outline" className="h-auto py-3 flex flex-col gap-1.5 border-dashed hover:border-primary hover:bg-primary/5" onClick={() => navigate("/customers")}>
          <Users className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium">{t.customers}</span>
        </Button>
        <Button variant="outline" className="h-auto py-3 flex flex-col gap-1.5 border-dashed hover:border-primary hover:bg-primary/5" onClick={() => navigate("/reports")}>
          <BarChart3 className="h-4 w-4 text-primary" />
          <span className="text-xs font-medium">{t.reports}</span>
        </Button>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
        {/* Sales Trend - takes 2 cols */}
        <Card className="lg:col-span-2 border-0 shadow-sm">
          <CardHeader className="p-4 md:p-5 pb-0">
            <CardTitle className="text-sm md:text-base font-semibold">{t.salesTrend}</CardTitle>
          </CardHeader>
          <CardContent className="p-3 md:p-5 pt-2">
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="clothGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="cartonGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} width={50} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="cloth" stroke="hsl(var(--chart-1))" fill="url(#clothGradient)" name={t.cloth} strokeWidth={2.5} />
                <Area type="monotone" dataKey="carton" stroke="hsl(var(--chart-2))" fill="url(#cartonGradient)" name={t.carton} strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue Pie */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="p-4 md:p-5 pb-0">
            <CardTitle className="text-sm md:text-base font-semibold">{t.revenueComparison}</CardTitle>
          </CardHeader>
          <CardContent className="p-3 md:p-5 pt-2 flex flex-col items-center">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {pieData.map((_, index) => (
                    <Cell key={index} fill={PIE_COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => `Rs ${value.toLocaleString()}`}
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
              {pieData.map((entry, i) => (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                  <span className="text-muted-foreground">{entry.name}</span>
                  <span className="font-medium">Rs {entry.value.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row: Pending + Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
        {/* Pending Balances */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="p-4 md:p-5 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm md:text-base font-semibold flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              {t.pendingBalances}
            </CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={() => navigate("/customers")}>
              {t.customers} <ArrowRight className="ms-1 h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent className="p-0 md:px-5 md:pb-5">
            {pendingCustomers.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-muted-foreground">
                <DollarSign className="h-8 w-8 mb-2 opacity-40" />
                <p className="text-sm">{t.noPendingBalances}</p>
              </div>
            ) : (
              <div className="space-y-0">
                {pendingCustomers.slice(0, 5).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center gap-3 px-4 md:px-0 py-3 border-b last:border-0 cursor-pointer hover:bg-accent/50 transition-colors"
                    onClick={() => navigate(`/customers?detail=${c.id}`)}
                  >
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">{c.name.charAt(0)}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{c.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Progress value={c.paidPercent} className="h-1.5 flex-1" />
                        <span className="text-xs text-muted-foreground shrink-0">{c.paidPercent}%</span>
                      </div>
                    </div>
                    <Badge variant="destructive" className="shrink-0 text-xs">
                      Rs {c.pending.toLocaleString()}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Expense Breakdown */}
        <Card className="border-0 shadow-sm">
          <CardHeader className="p-4 md:p-5 pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm md:text-base font-semibold flex items-center gap-2">
              <Receipt className="h-4 w-4 text-warning" />
              {t.expenses}
            </CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={() => navigate("/expenses")}>
              {t.expenses} <ArrowRight className="ms-1 h-3 w-3" />
            </Button>
          </CardHeader>
          <CardContent className="p-3 md:p-5 pt-0">
            {expenseByCat.length === 0 ? (
              <div className="flex flex-col items-center py-8 text-muted-foreground">
                <Receipt className="h-8 w-8 mb-2 opacity-40" />
                <p className="text-sm">{t.noExpenses}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={expenseByCat} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis dataKey="name" type="category" width={85} tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <Tooltip
                    formatter={(value: number) => `Rs ${value.toLocaleString()}`}
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="value" fill="hsl(var(--chart-4))" radius={[0, 4, 4, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
