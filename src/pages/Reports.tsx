import { useMemo, useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { FileDown, FileSpreadsheet } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-foreground">{t.salesReports}</h2>
        <div className="flex items-center gap-2">
          <Select value={mode} onValueChange={(v) => setMode(v as ViewMode)}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="monthly">{t.monthly}</SelectItem>
              <SelectItem value="yearly">{t.yearly}</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => exportToCSV(report, mode)}>
            <FileSpreadsheet className="me-2 h-4 w-4" /> Excel/CSV
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportToPDF(tableRef, mode)}>
            <FileDown className="me-2 h-4 w-4" /> PDF
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">{mode === "monthly" ? t.monthly : t.yearly} {t.revenueBreakdown}</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey={t.cloth} fill="hsl(222.2, 47.4%, 11.2%)" radius={[4, 4, 0, 0]} />
              <Bar dataKey={t.carton} fill="hsl(210, 40%, 60%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0" ref={tableRef}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.period}</TableHead>
                <TableHead className="text-right">{t.clothTotal}</TableHead>
                <TableHead className="text-right">{t.clothPayment}</TableHead>
                <TableHead className="text-right">{t.cartonTotal}</TableHead>
                <TableHead className="text-right">{t.cartonPayment}</TableHead>
                <TableHead className="text-right">{t.grandTotal}</TableHead>
                <TableHead className="text-right">{t.totalPayment}</TableHead>
                <TableHead className="text-right">{t.pending}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.map((r) => (
                <TableRow key={r.period}>
                  <TableCell className="font-medium">{r.period}</TableCell>
                  <TableCell className="text-right">Rs {r.clothTotal.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {r.clothPayment.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {r.cartonTotal.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {r.cartonPayment.toLocaleString()}</TableCell>
                  <TableCell className="text-right font-medium">Rs {r.grandTotal.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {r.grandPayment.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-destructive font-medium">Rs {r.pending.toLocaleString()}</TableCell>
                </TableRow>
              ))}
              {report.length === 0 && (
                <TableRow><TableCell colSpan={8} className="text-center text-muted-foreground py-8">{t.noData}</TableCell></TableRow>
              )}
              {report.length > 0 && (
                <TableRow className="bg-muted/50 font-semibold">
                  <TableCell>{t.total}</TableCell>
                  <TableCell className="text-right">Rs {totals.clothTotal.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {totals.clothPayment.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {totals.cartonTotal.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {totals.cartonPayment.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {totals.grandTotal.toLocaleString()}</TableCell>
                  <TableCell className="text-right">Rs {totals.grandPayment.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-destructive">Rs {totals.pending.toLocaleString()}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
