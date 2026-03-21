import { useMemo, useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { FileDown, FileSpreadsheet, BarChart3, DollarSign, AlertTriangle, TrendingUp } from "lucide-react";
import { useLang } from "@/contexts/LangContext";
import type { ClothSale, CartonSale } from "@/lib/dummyData";

interface ReportsProps {
  clothSales: ClothSale[];
  cartonSales: CartonSale[];
}

type ViewMode = "monthly" | "yearly";

interface ReportRow {
  period: string;
  clothTotal: number;
  clothPayment: number;
  cartonTotal: number;
  cartonPayment: number;
  grandTotal: number;
  grandPayment: number;
  pending: number;
}

function getMonth(date: string) { return date.slice(0, 7); }
function getYear(date: string) { return date.slice(0, 4); }

function buildReport(cloth: ClothSale[], carton: CartonSale[], mode: ViewMode): ReportRow[] {
  const map: Record<string, ReportRow> = {};
  const key = mode === "monthly" ? getMonth : getYear;
  cloth.forEach((s) => {
    const p = key(s.date);
    if (!map[p]) map[p] = { period: p, clothTotal: 0, clothPayment: 0, cartonTotal: 0, cartonPayment: 0, grandTotal: 0, grandPayment: 0, pending: 0 };
    map[p].clothTotal += s.total; map[p].clothPayment += s.payment;
  });
  carton.forEach((s) => {
    const p = key(s.date);
    if (!map[p]) map[p] = { period: p, clothTotal: 0, clothPayment: 0, cartonTotal: 0, cartonPayment: 0, grandTotal: 0, grandPayment: 0, pending: 0 };
    map[p].cartonTotal += s.total; map[p].cartonPayment += s.payment;
  });
  return Object.values(map).map((r) => ({ ...r, grandTotal: r.clothTotal + r.cartonTotal, grandPayment: r.clothPayment + r.cartonPayment, pending: r.clothTotal + r.cartonTotal - r.clothPayment - r.cartonPayment })).sort((a, b) => a.period.localeCompare(b.period));
}

function exportToCSV(rows: ReportRow[], mode: ViewMode) {
  const header = "Period,Cloth Total,Cloth Payment,Carton Total,Carton Payment,Grand Total,Total Payment,Pending\n";
  const csv = header + rows.map((r) => `${r.period},${r.clothTotal},${r.clothPayment},${r.cartonTotal},${r.cartonPayment},${r.grandTotal},${r.grandPayment},${r.pending}`).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `sales-report-${mode}.csv`; a.click();
  URL.revokeObjectURL(url);
}

function exportToPDF(tableRef: React.RefObject<HTMLDivElement>, mode: ViewMode) {
  const printWindow = window.open("", "_blank");
  if (!printWindow || !tableRef.current) return;
  printWindow.document.write(`<html><head><title>Sales Report - ${mode}</title><style>body{font-family:Arial,sans-serif;padding:20px}h1{font-size:20px;margin-bottom:16px}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #ddd;padding:8px 12px;text-align:left}th{background:#f5f5f5;font-weight:600}@media print{body{padding:0}}</style></head><body><h1>Sales Report — ${mode}</h1>${tableRef.current.innerHTML}<script>window.print();window.close();<\/script></body></html>`);
  printWindow.document.close();
}

export default function Reports({ clothSales, cartonSales }: ReportsProps) {
  const { t } = useLang();
  const [mode, setMode] = useState<ViewMode>("monthly");
  const tableRef = useRef<HTMLDivElement>(null);
  const report = useMemo(() => buildReport(clothSales, cartonSales, mode), [clothSales, cartonSales, mode]);

  const chartData = report.map((r) => ({ period: r.period, [t.cloth]: r.clothTotal, [t.carton]: r.cartonTotal }));

  const totals = useMemo(() => report.reduce(
    (acc, r) => ({ clothTotal: acc.clothTotal + r.clothTotal, clothPayment: acc.clothPayment + r.clothPayment, cartonTotal: acc.cartonTotal + r.cartonTotal, cartonPayment: acc.cartonPayment + r.cartonPayment, grandTotal: acc.grandTotal + r.grandTotal, grandPayment: acc.grandPayment + r.grandPayment, pending: acc.pending + r.pending }),
    { clothTotal: 0, clothPayment: 0, cartonTotal: 0, cartonPayment: 0, grandTotal: 0, grandPayment: 0, pending: 0 }
  ), [report]);

  const collectionRate = totals.grandTotal > 0 ? Math.round((totals.grandPayment / totals.grandTotal) * 100) : 0;

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-foreground">{t.salesReports}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{report.length} {t.results}</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={mode} onValueChange={(v) => setMode(v as ViewMode)}>
              <SelectTrigger className="w-[120px] h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">{t.monthly}</SelectItem>
                <SelectItem value="yearly">{t.yearly}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => exportToCSV(report, mode)}>
              <FileSpreadsheet className="me-1.5 h-3.5 w-3.5" /> CSV
            </Button>
            <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => exportToPDF(tableRef, mode)}>
              <FileDown className="me-1.5 h-3.5 w-3.5" /> PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <BarChart3 className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs text-muted-foreground">{t.grandTotal}</span>
            </div>
            <p className="text-lg md:text-xl font-bold">Rs {totals.grandTotal.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-success/5 to-success/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="h-3.5 w-3.5 text-success" />
              <span className="text-xs text-muted-foreground">{t.totalPayment}</span>
            </div>
            <p className="text-lg md:text-xl font-bold text-success">Rs {totals.grandPayment.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-destructive/5 to-destructive/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              <span className="text-xs text-muted-foreground">{t.pending}</span>
            </div>
            <p className="text-lg md:text-xl font-bold text-destructive">Rs {totals.pending.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-warning/5 to-warning/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-3.5 w-3.5 text-warning" />
              <span className="text-xs text-muted-foreground">{t.paid}</span>
            </div>
            <p className="text-lg md:text-xl font-bold">{collectionRate}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="p-4 md:p-5 pb-0">
          <CardTitle className="text-sm md:text-base font-semibold">{mode === "monthly" ? t.monthly : t.yearly} {t.revenueBreakdown}</CardTitle>
        </CardHeader>
        <CardContent className="p-3 md:p-5 pt-2">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="period" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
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
              <Bar dataKey={t.cloth} fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
              <Bar dataKey={t.carton} fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0" ref={tableRef}>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>{t.period}</TableHead>
                  <TableHead className="text-right">{t.clothTotal}</TableHead>
                  <TableHead className="text-right hidden sm:table-cell">{t.clothPayment}</TableHead>
                  <TableHead className="text-right hidden md:table-cell">{t.cartonTotal}</TableHead>
                  <TableHead className="text-right hidden md:table-cell">{t.cartonPayment}</TableHead>
                  <TableHead className="text-right">{t.grandTotal}</TableHead>
                  <TableHead className="text-right hidden sm:table-cell">{t.totalPayment}</TableHead>
                  <TableHead className="text-right">{t.pending}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {report.map((r) => (
                  <TableRow key={r.period}>
                    <TableCell className="font-medium whitespace-nowrap">{r.period}</TableCell>
                    <TableCell className="text-right whitespace-nowrap">Rs {r.clothTotal.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden sm:table-cell whitespace-nowrap text-success">Rs {r.clothPayment.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden md:table-cell whitespace-nowrap">Rs {r.cartonTotal.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden md:table-cell whitespace-nowrap text-success">Rs {r.cartonPayment.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-semibold whitespace-nowrap">Rs {r.grandTotal.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden sm:table-cell whitespace-nowrap text-success">Rs {r.grandPayment.toLocaleString()}</TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Badge variant="destructive" className="text-xs">Rs {r.pending.toLocaleString()}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {report.length === 0 && (
                  <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">{t.noData}</TableCell></TableRow>
                )}
                {report.length > 0 && (
                  <TableRow className="bg-muted/50 font-semibold border-t-2">
                    <TableCell>{t.total}</TableCell>
                    <TableCell className="text-right whitespace-nowrap">Rs {totals.clothTotal.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden sm:table-cell whitespace-nowrap">Rs {totals.clothPayment.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden md:table-cell whitespace-nowrap">Rs {totals.cartonTotal.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden md:table-cell whitespace-nowrap">Rs {totals.cartonPayment.toLocaleString()}</TableCell>
                    <TableCell className="text-right whitespace-nowrap">Rs {totals.grandTotal.toLocaleString()}</TableCell>
                    <TableCell className="text-right hidden sm:table-cell whitespace-nowrap">Rs {totals.grandPayment.toLocaleString()}</TableCell>
                    <TableCell className="text-right whitespace-nowrap text-destructive">Rs {totals.pending.toLocaleString()}</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
