import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Search, Users, Eye } from "lucide-react";
import { useLang } from "@/contexts/LangContext";
import type { Customer, ClothSale, CartonSale } from "@/lib/dummyData";

interface CustomersProps {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  clothSales: ClothSale[];
  cartonSales: CartonSale[];
}

const emptyForm = { name: "", phone: "", address: "" };

export default function Customers({ customers, setCustomers, clothSales, cartonSales }: CustomersProps) {
  const { t } = useLang();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [detailCustomer, setDetailCustomer] = useState<string | null>(null);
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

  const detailStats = detailCustomer ? getCustomerStats(detailCustomer) : null;
  const detailCust = detailCustomer ? customers.find((c) => c.id === detailCustomer) : null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">{t.customers}</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew}><Plus className="me-2 h-4 w-4" /> {t.addCustomer}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editId ? t.editCustomer : t.addCustomer}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2"><Label>{t.name}</Label><Input placeholder={t.name} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="grid gap-2"><Label>{t.phone}</Label><Input placeholder="0300-1234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="grid gap-2"><Label>{t.address}</Label><Input placeholder={t.address} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">{t.cancel}</Button></DialogClose>
              <Button onClick={handleSave}>{t.save}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="relative">
            <Search className="absolute start-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder={t.searchCustomers} value={search} onChange={(e) => setSearch(e.target.value)} className="ps-9" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.name}</TableHead>
                <TableHead>{t.phone}</TableHead>
                <TableHead>{t.address}</TableHead>
                <TableHead className="text-right">{t.totalSales}</TableHead>
                <TableHead className="text-right">{t.pending}</TableHead>
                <TableHead className="w-[130px]">{t.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((cust) => {
                const stats = getCustomerStats(cust.id);
                return (
                  <TableRow key={cust.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2"><Users className="h-4 w-4 text-muted-foreground" />{cust.name}</div>
                    </TableCell>
                    <TableCell>{cust.phone}</TableCell>
                    <TableCell>{cust.address}</TableCell>
                    <TableCell className="text-right">Rs {stats.totalSales.toLocaleString()}</TableCell>
                    <TableCell className={`text-right ${stats.pending > 0 ? "text-destructive font-medium" : ""}`}>Rs {stats.pending.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => setDetailCustomer(cust.id)}><Eye className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(cust)}><Pencil className="h-4 w-4" /></Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                          <AlertDialogContent>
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
        </CardContent>
      </Card>

      <Dialog open={!!detailCustomer} onOpenChange={(v) => !v && setDetailCustomer(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{detailCust?.name} — {t.purchaseHistory}</DialogTitle>
          </DialogHeader>
          {detailStats && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <Badge variant="secondary">{t.total}: Rs {detailStats.totalSales.toLocaleString()}</Badge>
                <Badge variant="secondary">{t.paid}: Rs {detailStats.totalPayment.toLocaleString()}</Badge>
                <Badge variant={detailStats.pending > 0 ? "destructive" : "secondary"}>{t.pending}: Rs {detailStats.pending.toLocaleString()}</Badge>
              </div>
              {detailStats.clothSales.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">{t.clothSales} ({detailStats.clothCount})</h4>
                  <Table>
                    <TableHeader><TableRow><TableHead>{t.date}</TableHead><TableHead>{t.quantity}</TableHead><TableHead>{t.unit}</TableHead><TableHead>{t.rate}</TableHead><TableHead>{t.total}</TableHead><TableHead>{t.payment}</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {detailStats.clothSales.map((s) => (
                        <TableRow key={s.id}><TableCell>{s.date}</TableCell><TableCell>{s.quantity}</TableCell><TableCell>{s.unit}</TableCell><TableCell>Rs {s.rate}</TableCell><TableCell>Rs {s.total.toLocaleString()}</TableCell><TableCell>Rs {s.payment.toLocaleString()}</TableCell></TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              {detailStats.cartonSales.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">{t.cartonSales} ({detailStats.cartonCount})</h4>
                  <Table>
                    <TableHeader><TableRow><TableHead>{t.date}</TableHead><TableHead>{t.quantity}</TableHead><TableHead>{t.quality}</TableHead><TableHead>{t.total}</TableHead><TableHead>{t.payment}</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {detailStats.cartonSales.map((s) => (
                        <TableRow key={s.id}><TableCell>{s.date}</TableCell><TableCell>{s.quantity}</TableCell><TableCell>{s.quality}</TableCell><TableCell>Rs {s.total.toLocaleString()}</TableCell><TableCell>Rs {s.payment.toLocaleString()}</TableCell></TableRow>
                      ))}
                    </TableBody>
                  </Table>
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
