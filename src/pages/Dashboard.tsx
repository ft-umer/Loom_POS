import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useNavigate } from "react-router-dom";
import { useLang } from "@/contexts/LangContext";
import { Scissors, Package, DollarSign, AlertTriangle } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import type { ClothSale, CartonSale, Customer } from "@/lib/dummyData";

interface DashboardProps {
  clothSales: ClothSale[];
  cartonSales: CartonSale[];
  customers: Customer[];
}

export default function Dashboard({ clothSales, cartonSales, customers }: DashboardProps) {
  const navigate = useNavigate();
  const { t } = useLang();

  const stats = useMemo(() => {
    const clothTotal = clothSales.reduce((s, c) => s + c.total, 0);
    const clothPayment = clothSales.reduce((s, c) => s + c.payment, 0);
    const cartonTotal = cartonSales.reduce((s, c) => s + c.total, 0);
    const cartonPayment = cartonSales.reduce((s, c) => s + c.payment, 0);
    return {
      clothTotal,
      cartonTotal,
      totalPayments: clothPayment + cartonPayment,
      pending: clothTotal + cartonTotal - clothPayment - cartonPayment,
    };
  }, [clothSales, cartonSales]);

  const pendingCustomers = useMemo(() => {
    return customers.map((cust) => {
      const clothTotal = clothSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.total, 0);
      const clothPaid = clothSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.payment, 0);
      const cartonTotal = cartonSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.total, 0);
      const cartonPaid = cartonSales.filter(s => s.customerId === cust.id).reduce((s, c) => s + c.payment, 0);
      const total = clothTotal + cartonTotal;
      const paid = clothPaid + cartonPaid;
      return { ...cust, total, paid, pending: total - paid };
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
    return Object.values(dateMap).sort((a, b) => a.date.localeCompare(b.date));
  }, [clothSales, cartonSales]);

  const barData = [
    { name: t.cloth, revenue: stats.clothTotal },
    { name: t.carton, revenue: stats.cartonTotal },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.clothSales}</CardTitle>
            <Scissors className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">Rs {stats.clothTotal.toLocaleString()}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.cartonSales}</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">Rs {stats.cartonTotal.toLocaleString()}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.totalPayments}</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold">Rs {stats.totalPayments.toLocaleString()}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{t.pendingAmount}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><p className="text-2xl font-bold text-destructive">Rs {stats.pending.toLocaleString()}</p></CardContent>
        </Card>
      </div>

      <div className="flex gap-3">
        <Button onClick={() => navigate("/cloth-sales")}>
          <Scissors className="me-2 h-4 w-4" /> {t.addClothSale}
        </Button>
        <Button variant="outline" onClick={() => navigate("/carton-sales")}>
          <Package className="me-2 h-4 w-4" /> {t.addCartonSale}
        </Button>
      </div>

      {/* Pending Balances Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            {t.pendingBalances}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pendingCustomers.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t.noPendingBalances}</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t.customer}</TableHead>
                  <TableHead>{t.phone}</TableHead>
                  <TableHead className="text-right">{t.total}</TableHead>
                  <TableHead className="text-right">{t.paid}</TableHead>
                  <TableHead className="text-right">{t.pending}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingCustomers.map((c) => (
                  <TableRow
                    key={c.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/customers?detail=${c.id}`)}
                  >
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell>{c.phone}</TableCell>
                    <TableCell className="text-right">Rs {c.total.toLocaleString()}</TableCell>
                    <TableCell className="text-right">Rs {c.paid.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant="destructive">Rs {c.pending.toLocaleString()}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="text-base">{t.salesTrend}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="cloth" stroke="hsl(222.2, 47.4%, 11.2%)" name={t.cloth} strokeWidth={2} />
                <Line type="monotone" dataKey="carton" stroke="hsl(0, 84.2%, 60.2%)" name={t.carton} strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{t.revenueComparison}</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="hsl(222.2, 47.4%, 11.2%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}