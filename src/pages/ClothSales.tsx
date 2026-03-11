import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Search, X } from "lucide-react";
import { useLang } from "@/contexts/LangContext";
import type { ClothSale, Customer } from "@/lib/dummyData";

interface ClothSalesProps {
  sales: ClothSale[];
  setSales: React.Dispatch<React.SetStateAction<ClothSale[]>>;
  customers: Customer[];
}

const emptyForm = { date: "", customerId: "", quantity: 0, unit: "meters", rate: 0, payment: 0 };

export default function ClothSales({ sales, setSales, customers }: ClothSalesProps) {
  const { t } = useLang();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const customerMap = useMemo(() => Object.fromEntries(customers.map((c) => [c.id, c.name])), [customers]);

  const filtered = useMemo(() => {
    return sales.filter((s) => {
      const custName = customerMap[s.customerId] || "";
      const matchesSearch = !search || custName.toLowerCase().includes(search.toLowerCase()) || s.unit.toLowerCase().includes(search.toLowerCase()) || s.quantity.toString().includes(search) || s.rate.toString().includes(search) || s.total.toString().includes(search);
      const matchesFrom = !dateFrom || s.date >= dateFrom;
      const matchesTo = !dateTo || s.date <= dateTo;
      return matchesSearch && matchesFrom && matchesTo;
    });
  }, [sales, search, dateFrom, dateTo, customerMap]);

  const clearFilters = () => { setSearch(""); setDateFrom(""); setDateTo(""); };
  const hasFilters = search || dateFrom || dateTo;

  const handleSave = () => {
    const total = form.quantity * form.rate;
    if (editId) {
      setSales((prev) => prev.map((s) => (s.id === editId ? { ...s, ...form, total } : s)));
    } else {
      setSales((prev) => [...prev, { id: crypto.randomUUID(), ...form, total }]);
    }
    setForm(emptyForm); setEditId(null); setOpen(false);
  };

  const handleEdit = (sale: ClothSale) => {
    setForm({ date: sale.date, customerId: sale.customerId, quantity: sale.quantity, unit: sale.unit, rate: sale.rate, payment: sale.payment });
    setEditId(sale.id); setOpen(true);
  };

  const handleDelete = (id: string) => setSales((prev) => prev.filter((s) => s.id !== id));
  const openNew = () => { setForm(emptyForm); setEditId(null); setOpen(true); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-foreground">{t.clothSales}</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew}><Plus className="me-2 h-4 w-4" /> {t.addSale}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editId ? t.editSale : t.addSale} — {t.clothSaleTitle}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>{t.date}</Label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="grid gap-2">
                  <Label>{t.customer}</Label>
                  <Select value={form.customerId} onValueChange={(v) => setForm({ ...form, customerId: v })}>
                    <SelectTrigger><SelectValue placeholder={t.customer} /></SelectTrigger>
                    <SelectContent>
                      {customers.map((c) => (<SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2"><Label>{t.quantity}</Label><Input type="number" value={form.quantity || ""} onChange={(e) => setForm({ ...form, quantity: +e.target.value })} /></div>
                <div className="grid gap-2"><Label>{t.unit}</Label><Input placeholder="meters, yards..." value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2"><Label>{t.rate}</Label><Input type="number" value={form.rate || ""} onChange={(e) => setForm({ ...form, rate: +e.target.value })} /></div>
                <div className="grid gap-2"><Label>{t.payment}</Label><Input type="number" value={form.payment || ""} onChange={(e) => setForm({ ...form, payment: +e.target.value })} /></div>
              </div>
              <p className="text-sm text-muted-foreground">{t.total}: Rs {(form.quantity * form.rate).toLocaleString()}</p>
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
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 min-w-0">
              <Label className="text-xs text-muted-foreground mb-1 block">{t.search}</Label>
              <div className="relative">
                <Search className="absolute start-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder={t.searchCloth} value={search} onChange={(e) => setSearch(e.target.value)} className="ps-9" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div><Label className="text-xs text-muted-foreground mb-1 block">{t.from}</Label><Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} /></div>
              <div><Label className="text-xs text-muted-foreground mb-1 block">{t.to}</Label><Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} /></div>
            </div>
            {hasFilters && (<Button variant="ghost" size="sm" onClick={clearFilters} className="shrink-0"><X className="me-1 h-4 w-4" /> {t.clear}</Button>)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t.date}</TableHead>
                <TableHead>{t.customer}</TableHead>
                <TableHead>{t.quantity}</TableHead>
                <TableHead>{t.unit}</TableHead>
                <TableHead>{t.rate}</TableHead>
                <TableHead>{t.total}</TableHead>
                <TableHead>{t.payment}</TableHead>
                <TableHead>{t.pending}</TableHead>
                <TableHead className="w-[100px]">{t.actions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell>{sale.date}</TableCell>
                  <TableCell>{customerMap[sale.customerId] || "—"}</TableCell>
                  <TableCell>{sale.quantity}</TableCell>
                  <TableCell>{sale.unit}</TableCell>
                  <TableCell>Rs {sale.rate}</TableCell>
                  <TableCell>Rs {sale.total.toLocaleString()}</TableCell>
                  <TableCell>Rs {sale.payment.toLocaleString()}</TableCell>
                  <TableCell className={sale.total - sale.payment > 0 ? "text-destructive font-medium" : ""}>Rs {(sale.total - sale.payment).toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(sale)}><Pencil className="h-4 w-4" /></Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild><Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button></AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader><AlertDialogTitle>{t.deleteSaleTitle}</AlertDialogTitle><AlertDialogDescription>{t.deleteSaleDesc}</AlertDialogDescription></AlertDialogHeader>
                          <AlertDialogFooter><AlertDialogCancel>{t.cancel}</AlertDialogCancel><AlertDialogAction onClick={() => handleDelete(sale.id)}>{t.delete}</AlertDialogAction></AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground py-8">{hasFilters ? t.noResults : t.noClothSales}</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
