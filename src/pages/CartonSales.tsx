import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  CreditCard,
  History,
  Package,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { useLang } from "@/contexts/LangContext";
import { useToast } from "@/hooks/use-toast";
import type { CartonSale, Customer, PaymentLog } from "@/lib/dummyData";

interface CartonSalesProps {
  sales: CartonSale[];
  setSales: React.Dispatch<React.SetStateAction<CartonSale[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  paymentLogs: PaymentLog[];
  setPaymentLogs: React.Dispatch<React.SetStateAction<PaymentLog[]>>;
}

const emptyForm = {
  date: "",
  customerId: "",
  quantity: 0,
  quality: "",
  payment: 0,
  rate: 0,
  total: 0,
};

export default function CartonSales({
  sales,
  setSales,
  customers,
  setCustomers,
  paymentLogs,
  setPaymentLogs,
}: CartonSalesProps) {
  const { t } = useLang();
  const { toast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [customCustomer, setCustomCustomer] = useState("");
  const [payAmounts, setPayAmounts] = useState<Record<string, string>>({});
  const [historyDialogSaleId, setHistoryDialogSaleId] = useState<string | null>(
    null,
  );

  const customerMap = useMemo(
    () => Object.fromEntries(customers.map((c) => [c.id, c.name])),
    [customers],
  );

  const filtered = useMemo(() => {
    return sales.filter((s) => {
      const custName = customerMap[s.customerId] || "";
      const matchesSearch =
        !search ||
        custName.toLowerCase().includes(search.toLowerCase()) ||
        s.quality.toLowerCase().includes(search.toLowerCase()) ||
        s.quantity.toString().includes(search) ||
        s.total.toString().includes(search) ||
        s.rate.toString().includes(search);
      const matchesFrom = !dateFrom || s.date >= dateFrom;
      const matchesTo = !dateTo || s.date <= dateTo;
      return matchesSearch && matchesFrom && matchesTo;
    });
  }, [sales, search, dateFrom, dateTo, customerMap]);

  const summaryStats = useMemo(() => {
    const totalRevenue = filtered.reduce((s, c) => s + c.total, 0);
    const totalPaid = filtered.reduce((s, c) => s + c.payment, 0);
    return {
      totalRevenue,
      totalPaid,
      pending: totalRevenue - totalPaid,
      count: filtered.length,
    };
  }, [filtered]);

  const clearFilters = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
  };
  const hasFilters = search || dateFrom || dateTo;

  const handleSave = () => {
    let customerId = form.customerId;

    if (form.customerId === "__custom__" && customCustomer.trim()) {
      const newId = crypto.randomUUID();
      setCustomers((prev) => [
        ...prev,
        {
          id: newId,
          name: customCustomer.trim(),
          phone: "",
          address: "",
          createdAt: new Date().toISOString().slice(0, 10),
        },
      ]);
      customerId = newId;
    }

    const total = form.quantity * form.rate; // <-- calculate total

    if (editId) {
      setSales((prev) =>
        prev.map((s) =>
          s.id === editId ? { ...s, ...form, customerId, total } : s,
        ),
      );
    } else {
      setSales((prev) => [
        ...prev,
        { id: crypto.randomUUID(), ...form, customerId, total },
      ]);
    }

    setForm(emptyForm);
    setEditId(null);
    setOpen(false);
    setCustomCustomer("");
  };

  const handleEdit = (sale: CartonSale) => {
    setForm({
      date: sale.date,
      customerId: sale.customerId,
      quantity: sale.quantity,
      quality: sale.quality,
      payment: sale.payment,
      rate: sale.rate,
      total: sale.total,
    });
    setEditId(sale.id);
    setOpen(true);
  };

  const handleDelete = (id: string) =>
    setSales((prev) => prev.filter((s) => s.id !== id));
  const openNew = () => {
    setForm(emptyForm);
    setEditId(null);
    setOpen(true);
    setCustomCustomer("");
  };

  const handlePaySale = (saleId: string) => {
    const amount = parseFloat(payAmounts[saleId] || "0");
    if (!amount || amount <= 0) return;
    const sale = sales.find((s) => s.id === saleId);
    if (!sale) return;
    const pending = sale.total - sale.payment;
    if (amount > pending) {
      toast({ title: t.paymentExceedsSalePending, variant: "destructive" });
      return;
    }
    setSales((prev) =>
      prev.map((s) =>
        s.id === saleId ? { ...s, payment: s.payment + amount } : s,
      ),
    );
    setPaymentLogs((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        customerId: sale.customerId,
        saleId: saleId,
        saleType: "carton",
        amount,
        date: new Date().toISOString().slice(0, 10),
        time: new Date().toLocaleTimeString(),
      },
    ]);
    setPayAmounts((prev) => ({ ...prev, [saleId]: "" }));
    toast({ title: t.paymentRecorded });
  };

  const pendingAmount = form.quantity * form.rate - form.payment;

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-foreground">
            {t.cartonSales}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {summaryStats.count} {t.results}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={openNew}>
              <Plus className="me-2 h-4 w-4" /> {t.addSale}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base md:text-lg">
                {editId ? t.editSale : t.addSale} — {t.cartonSaleTitle}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-3 md:gap-4 py-3 md:py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div className="grid gap-2">
                  <Label>{t.date}</Label>
                  <Input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t.customer}</Label>
                  <Select
                    value={form.customerId}
                    onValueChange={(v) => setForm({ ...form, customerId: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t.customer} />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                      <SelectItem value="__custom__">
                        {t.addCustomCustomer}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {form.customerId === "__custom__" && (
                    <Input
                      placeholder={t.customCustomerPlaceholder}
                      value={customCustomer}
                      onChange={(e) => setCustomCustomer(e.target.value)}
                    />
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="grid gap-2">
                  <Label>{t.quantity}</Label>
                  <Input
                    type="number"
                    value={form.quantity || ""}
                    onChange={(e) =>
                      setForm({ ...form, quantity: +e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t.quality}</Label>
                  <Input
                    placeholder="A-Grade, B-Grade..."
                    value={form.quality}
                    onChange={(e) =>
                      setForm({ ...form, quality: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 md:gap-4">
                <div className="grid gap-2">
                  <Label>{t.rate}</Label>
                  <Input
                    type="number"
                    value={form.rate || ""}
                    onChange={(e) =>
                      setForm({ ...form, rate: +e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t.payment}</Label>
                  <Input
                    type="number"
                    value={form.payment || ""}
                    onChange={(e) =>
                      setForm({ ...form, payment: +e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-sm bg-muted/50 rounded-lg p-3">
                <span className="text-muted-foreground">
                  {t.total}:{" "}
                  <span className="font-semibold text-foreground">
                    Rs {(form.quantity * form.rate).toLocaleString()}
                  </span>
                </span>
                <span
                  className={
                    pendingAmount > 0
                      ? "text-destructive font-semibold"
                      : "text-muted-foreground"
                  }
                >
                  {t.pending}: Rs {pendingAmount.toLocaleString()}
                </span>
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <DialogClose asChild>
                <Button variant="outline" className="w-full sm:w-auto">
                  {t.cancel}
                </Button>
              </DialogClose>
              <Button onClick={handleSave} className="w-full sm:w-auto">
                {t.save}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <Package className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs text-muted-foreground">
                {t.totalSales}
              </span>
            </div>
            <p className="text-lg md:text-xl font-bold">
              Rs {summaryStats.totalRevenue.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-success/5 to-success/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="h-3.5 w-3.5 text-success" />
              <span className="text-xs text-muted-foreground">{t.paid}</span>
            </div>
            <p className="text-lg md:text-xl font-bold text-success">
              Rs {summaryStats.totalPaid.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-destructive/5 to-destructive/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              <span className="text-xs text-muted-foreground">{t.pending}</span>
            </div>
            <p className="text-lg md:text-xl font-bold text-destructive">
              Rs {summaryStats.pending.toLocaleString()}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-4 pb-3">
          <div className="flex flex-col gap-3">
            <div className="flex-1 min-w-0">
              <div className="relative">
                <Search className="absolute start-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t.searchCarton}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="ps-9"
                />
              </div>
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1 grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs text-muted-foreground mb-1 block">
                    {t.from}
                  </Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground mb-1 block">
                    {t.to}
                  </Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                  />
                </div>
              </div>
              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="shrink-0"
                >
                  <X className="me-1 h-4 w-4" /> {t.clear}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>{t.date}</TableHead>
                  <TableHead>{t.customer}</TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t.quantity}
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t.quality}
                  </TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t.rate}
                  </TableHead>

                  <TableHead>{t.total}</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    {t.payment}
                  </TableHead>
                  <TableHead>{t.pending}</TableHead>
                  <TableHead className="w-[120px] md:w-[140px]">
                    {t.actions}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((sale) => {
                  const salePending = sale.total - sale.payment;
                  return (
                    <TableRow key={sale.id}>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {sale.date}
                      </TableCell>
                      <TableCell className="font-medium">
                        {customerMap[sale.customerId] || "—"}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {sale.quantity}
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {sale.quality}
                      </TableCell>

                      <TableCell className="hidden md:table-cell">
                        Rs {sale.rate}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-medium">
                        Rs {sale.total.toLocaleString()}
                      </TableCell>
                      <TableCell className="hidden sm:table-cell whitespace-nowrap text-success">
                        Rs {sale.payment.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        {salePending > 0 ? (
                          <Badge
                            variant="destructive"
                            className="text-xs font-medium"
                          >
                            Rs {salePending.toLocaleString()}
                          </Badge>
                        ) : (
                          <Badge
                            variant="secondary"
                            className="text-xs bg-success/10 text-success border-0"
                          >
                            Rs 0
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-0.5">
                          {salePending > 0 && (
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                >
                                  <CreditCard className="h-3.5 w-3.5 text-primary" />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-64 p-3" align="end">
                                <p className="text-sm font-medium mb-1">
                                  {t.recordPayment}
                                </p>
                                <p className="text-xs text-muted-foreground mb-2">
                                  {t.pending}: Rs {salePending.toLocaleString()}
                                </p>
                                <div className="flex gap-2">
                                  <Input
                                    type="number"
                                    placeholder={t.enterPayment}
                                    value={payAmounts[sale.id] || ""}
                                    onChange={(e) =>
                                      setPayAmounts((prev) => ({
                                        ...prev,
                                        [sale.id]: e.target.value,
                                      }))
                                    }
                                    className="flex-1"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handlePaySale(sale.id)}
                                  >
                                    {t.payNow}
                                  </Button>
                                </div>
                              </PopoverContent>
                            </Popover>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => setHistoryDialogSaleId(sale.id)}
                          >
                            <History className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(sale)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                              >
                                <Trash2 className="h-3.5 w-3.5 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="max-w-[95vw] sm:max-w-lg">
                              <AlertDialogHeader>
                                <AlertDialogTitle>
                                  {t.deleteSaleTitle}
                                </AlertDialogTitle>
                                <AlertDialogDescription>
                                  {t.deleteSaleDesc}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>
                                  {t.cancel}
                                </AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(sale.id)}
                                >
                                  {t.delete}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center text-muted-foreground py-8"
                    >
                      {hasFilters ? t.noResults : t.noCartonSales}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Payment History Dialog */}
      <Dialog
        open={!!historyDialogSaleId}
        onOpenChange={(o) => !o && setHistoryDialogSaleId(null)}
      >
        <DialogContent className="max-w-[95vw] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base md:text-lg">
              {t.salePaymentHistory}
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[300px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead>{t.date}</TableHead>
                  <TableHead>{t.paymentTime}</TableHead>
                  <TableHead>{t.amount}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paymentLogs
                  .filter((log) => log.saleId === historyDialogSaleId)
                  .sort(
                    (a, b) =>
                      b.date.localeCompare(a.date) ||
                      b.time.localeCompare(a.time),
                  )
                  .map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>{log.date}</TableCell>
                      <TableCell>{log.time}</TableCell>
                      <TableCell className="font-medium text-success">
                        Rs {log.amount.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                {paymentLogs.filter((log) => log.saleId === historyDialogSaleId)
                  .length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center text-muted-foreground py-4"
                    >
                      {t.noSalePayments}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
