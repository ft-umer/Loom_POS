import { useState, useMemo, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Search, Users, Eye, CreditCard, History, AlertTriangle } from "lucide-react";
import { useLang } from "@/contexts/LangContext";
import { useToast } from "@/hooks/use-toast";
import type { Customer, ClothSale, CartonSale, PaymentLog } from "@/lib/dummyData";

interface CustomersProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  clothSales: ClothSale[];
  cartonSales: CartonSale[];
  setClothSales: React.Dispatch<React.SetStateAction<ClothSale[]>>;
  setCartonSales: React.Dispatch<React.SetStateAction<CartonSale[]>>;
}

const emptyForm = { name: "", phone: "", address: "" };

export default function Customers({ customers, setCustomers, clothSales, cartonSales, setClothSales, setCartonSales }: CustomersProps) {
  const { t } = useLang();
  const { toast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [detailCustomer, setDetailCustomer] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentLogs, setPaymentLogs] = useState<PaymentLog[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const custId = searchParams.get("detail");
    if (custId && customers.some(c => c.id === custId)) {
      setDetailCustomer(custId);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, customers, setSearchParams]);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (!search) return true;
      const q = search.toLowerCase();
      return c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.address.toLowerCase().includes(q);
    });
  }, [customers, search]);

  const getCustomerStats = (customerId: string) => {
    const cSales = clothSales.filter((s) => s.customerId === customerId);
    const kSales = cartonSales.filter((s) => s.customerId === customerId);
    const clothTotal = cSales.reduce((s, c) => s + c.total, 0);
    const clothPayment = cSales.reduce((s, c) => s + c.payment, 0);
    const cartonTotal = kSales.reduce((s, c) => s + c.total, 0);
    const cartonPayment = kSales.reduce((s, c) => s + c.payment, 0);
    return {
      clothCount: cSales.length, cartonCount: kSales.length,
      totalSales: clothTotal + cartonTotal, totalPayment: clothPayment + cartonPayment,
      pending: clothTotal + cartonTotal - clothPayment - cartonPayment,
      clothSales: cSales, cartonSales: kSales,
    };
  };

  const handleSave = () => {
    if (editId) {
      setCustomers((prev) => prev.map((c) => (c.id === editId ? { ...c, ...form } : c)));
    } else {
      setCustomers((prev) => [...prev, { id: crypto.randomUUID(), ...form, createdAt: new Date().toISOString().slice(0, 10) }]);
    }
    setForm(emptyForm); setEditId(null); setOpen(false);
  };

  const handleEdit = (customer: Customer) => {
    setForm({ name: customer.name, phone: customer.phone, address: customer.address });
    setEditId(customer.id); setOpen(true);
  };

  const handleDelete = (id: string) => setCustomers((prev) => prev.filter((c) => c.id !== id));
  const openNew = () => { setForm(emptyForm); setEditId(null); setOpen(true); };

  const handlePayPending = () => {
    if (!detailCustomer) return;
    const amount = parseFloat(paymentAmount);
    if (!amount || amount <= 0) return;
    const stats = getCustomerStats(detailCustomer);
    if (amount > stats.pending) {
      toast({ title: t.paymentExceedsPending, variant: "destructive" });
      return;
    }
    let remaining = amount;
    // Distribute payment to cloth sales first (oldest first)
    const updatedClothSales = clothSales.map((s) => {
      if (s.customerId !== detailCustomer || remaining <= 0) return s;
      const salePending = s.total - s.payment;
      if (salePending <= 0) return s;
      const pay = Math.min(remaining, salePending);
      remaining -= pay;
      return { ...s, payment: s.payment + pay };
    });
    setClothSales(updatedClothSales);
    // Then carton sales
    const updatedCartonSales = cartonSales.map((s) => {
      if (s.customerId !== detailCustomer || remaining <= 0) return s;
      const salePending = s.total - s.payment;
      if (salePending <= 0) return s;
      const pay = Math.min(remaining, salePending);
      remaining -= pay;
      return { ...s, payment: s.payment + pay };
    });
    setCartonSales(updatedCartonSales);
    setPaymentLogs((prev) => [...prev, {
      id: crypto.randomUUID(),
      customerId: detailCustomer,
      amount,
      date: new Date().toISOString().slice(0, 10),
      time: new Date().toLocaleTimeString(),
    }]);
    setPaymentAmount("");
    toast({ title: t.paymentSuccess });
  };

  const detailStats = detailCustomer ? getCustomerStats(detailCustomer) : null;
  const detailCust = detailCustomer ? customers.find((c) => c.id === detailCustomer) : null;

  const totalPending = filtered.reduce((sum, cust) => sum + getCustomerStats(cust.id).pending, 0);
  const customersWithPending = filtered.filter(cust => getCustomerStats(cust.id).pending > 0).length;

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-foreground">{t.customers}</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{filtered.length} {t.results}</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={openNew}><Plus className="me-2 h-4 w-4" /> {t.addCustomer}</Button>
          </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{editId ? t.editCustomer : t.addCustomer}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-3 md:gap-4 py-3 md:py-4">
              <div className="grid gap-2"><Label>{t.name}</Label><Input placeholder={t.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="grid gap-2"><Label>{t.phone}</Label><Input placeholder="0300-1234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="grid gap-2"><Label>{t.address}</Label><Input placeholder={t.address} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <DialogClose asChild><Button variant="outline" className="w-full sm:w-auto">{t.cancel}</Button></DialogClose>
              <Button onClick={handleSave} className="w-full sm:w-auto">{t.save}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs text-muted-foreground">{t.customers}</span>
            </div>
            <p className="text-lg md:text-xl font-bold">{filtered.length}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-destructive/5 to-destructive/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" />
              <span className="text-xs text-muted-foreground">{t.pendingAmount}</span>
            </div>
            <p className={`text-lg md:text-xl font-bold ${totalPending > 0 ? 'text-destructive' : ''}`}>
              Rs {totalPending.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-warning/5 to-warning/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <CreditCard className="h-3.5 w-3.5 text-warning" />
              <span className="text-xs text-muted-foreground">{t.pendingBalances}</span>
            </div>
            <p className="text-lg md:text-xl font-bold">{customersWithPending}</p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card className="border-0 shadow-sm">
        <CardContent className="pt-4 pb-3">
          <div className="relative">
            <Search className="absolute start-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.searchCustomers} value={search} onChange={(e) => setSearch(e.target.value)} className="ps-9" />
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
                  <TableHead>{t.name}</TableHead>
                  <TableHead className="hidden sm:table-cell">{t.phone}</TableHead>
                  <TableHead className="hidden md:table-cell">{t.address}</TableHead>
                  <TableHead className="text-right">{t.totalSales}</TableHead>
                  <TableHead className="text-right">{t.pending}</TableHead>
                  <TableHead className="w-[100px] md:w-[130px]">{t.actions}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((cust) => {
                  const stats = getCustomerStats(cust.id);
                  return (
                    <TableRow key={cust.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-primary">{cust.name.charAt(0)}</span>
                          </div>
                          <span className="truncate">{cust.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-muted-foreground">{cust.phone}</TableCell>
                      <TableCell className="hidden md:table-cell text-muted-foreground">{cust.address}</TableCell>
                      <TableCell className="text-right whitespace-nowrap font-medium">Rs {stats.totalSales.toLocaleString()}</TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {stats.pending > 0 ? (
                          <Badge variant="destructive" className="text-xs">Rs {stats.pending.toLocaleString()}</Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs bg-success/10 text-success border-0">Rs 0</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-0.5">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setDetailCustomer(cust.id); setPaymentAmount(""); }}><Eye className="h-3.5 w-3.5" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(cust)}><Pencil className="h-3.5 w-3.5" /></Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8"><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button></AlertDialogTrigger>
                            <AlertDialogContent className="max-w-[95vw] sm:max-w-lg">
                              <AlertDialogHeader><AlertDialogTitle>{t.deleteCustomerTitle} {cust.name}?</AlertDialogTitle><AlertDialogDescription>{t.deleteCustomerDesc}</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>{t.cancel}</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(cust.id)}>{t.delete}</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {filtered.length === 0 && (
                  <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground py-8">{t.noCustomers}</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={!!detailCustomer} onOpenChange={(v) => !v && setDetailCustomer(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[85vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="text-base md:text-lg">{detailCust?.name} — {t.purchaseHistory}</DialogTitle>
          </DialogHeader>
          {detailStats && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-muted/50 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">{t.total}</p>
                  <p className="text-sm font-bold mt-0.5">Rs {detailStats.totalSales.toLocaleString()}</p>
                </div>
                <div className="bg-success/5 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">{t.paid}</p>
                  <p className="text-sm font-bold text-success mt-0.5">Rs {detailStats.totalPayment.toLocaleString()}</p>
                </div>
                <div className="bg-destructive/5 rounded-lg p-3 text-center">
                  <p className="text-xs text-muted-foreground">{t.pending}</p>
                  <p className="text-sm font-bold text-destructive mt-0.5">Rs {detailStats.pending.toLocaleString()}</p>
                </div>
              </div>
              {detailStats.pending > 0 && (
                <Card className="border-0 shadow-sm">
                  <CardContent className="p-3">
                    <Label className="text-sm font-semibold mb-2 block">{t.payPending}</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder={t.enterPayment}
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        min="0"
                        max={detailStats.pending}
                        className="flex-1"
                      />
                      <Button onClick={handlePayPending} size="sm" disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}>
                        <CreditCard className="me-2 h-4 w-4" /> {t.payNow}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
              {(() => {
                const customerLogs = paymentLogs.filter(l => l.customerId === detailCustomer).sort((a, b) => b.date.localeCompare(a.date));
                return customerLogs.length > 0 ? (
                  <div>
                    <h4 className="text-sm font-semibold mb-2 flex items-center gap-1.5">
                      <History className="h-4 w-4 text-muted-foreground" /> {t.paymentHistory} ({customerLogs.length})
                    </h4>
                    <div className="overflow-x-auto rounded-lg border">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/30">
                            <TableHead>{t.date}</TableHead>
                            <TableHead>{t.paymentTime}</TableHead>
                            <TableHead className="text-right">{t.payment}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {customerLogs.map((log) => (
                            <TableRow key={log.id}>
                              <TableCell className="whitespace-nowrap">{log.date}</TableCell>
                              <TableCell className="whitespace-nowrap">{log.time}</TableCell>
                              <TableCell className="text-right whitespace-nowrap font-medium text-success">Rs {log.amount.toLocaleString()}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : null;
              })()}
              {detailStats.clothSales.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">{t.clothSales} ({detailStats.clothCount})</h4>
                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader><TableRow className="bg-muted/30"><TableHead>{t.date}</TableHead><TableHead>{t.quantity}</TableHead><TableHead className="hidden sm:table-cell">{t.unit}</TableHead><TableHead className="hidden sm:table-cell">{t.rate}</TableHead><TableHead>{t.total}</TableHead><TableHead>{t.payment}</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {detailStats.clothSales.map((s) => (
                          <TableRow key={s.id}><TableCell className="whitespace-nowrap">{s.date}</TableCell><TableCell>{s.quantity}</TableCell><TableCell className="hidden sm:table-cell">{s.unit}</TableCell><TableCell className="hidden sm:table-cell">Rs {s.rate}</TableCell><TableCell className="whitespace-nowrap">Rs {s.total.toLocaleString()}</TableCell><TableCell className="whitespace-nowrap text-success">Rs {s.payment.toLocaleString()}</TableCell></TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
              {detailStats.cartonSales.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">{t.cartonSales} ({detailStats.cartonCount})</h4>
                  <div className="overflow-x-auto rounded-lg border">
                    <Table>
                      <TableHeader><TableRow className="bg-muted/30"><TableHead>{t.date}</TableHead><TableHead>{t.quantity}</TableHead><TableHead className="hidden sm:table-cell">{t.quality}</TableHead><TableHead>{t.total}</TableHead><TableHead>{t.payment}</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {detailStats.cartonSales.map((s) => (
                          <TableRow key={s.id}><TableCell className="whitespace-nowrap">{s.date}</TableCell><TableCell>{s.quantity}</TableCell><TableCell className="hidden sm:table-cell">{s.quality}</TableCell><TableCell className="whitespace-nowrap">Rs {s.total.toLocaleString()}</TableCell><TableCell className="whitespace-nowrap text-success">Rs {s.payment.toLocaleString()}</TableCell></TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              )}
              {detailStats.clothCount === 0 && detailStats.cartonCount === 0 && (
                <p className="text-muted-foreground text-sm text-center py-4">{t.noPurchases}</p>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}