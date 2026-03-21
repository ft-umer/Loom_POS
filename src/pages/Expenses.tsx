import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Wallet,
  Receipt,
  TrendingDown,
} from "lucide-react";
import { useLang } from "@/contexts/LangContext";
import type { Expense } from "@/lib/dummyData";
import { defaultExpenseCategories } from "@/lib/dummyData";

interface ExpensesProps {
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
}

const emptyForm = {
  date: "",
  category: "",
  amount: 0,
  vendor: "",
  paymentMethod: "Cash",
  note: "",
};

export default function Expenses({ expenses, setExpenses }: ExpensesProps) {
  const { t } = useLang();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [categories, setCategories] = useState<string[]>(
    defaultExpenseCategories,
  );

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      const matchesSearch =
        !search ||
        e.category.toLowerCase().includes(search.toLowerCase()) ||
        e.vendor.toLowerCase().includes(search.toLowerCase()) ||
        e.note.toLowerCase().includes(search.toLowerCase()) ||
        e.amount.toString().includes(search);
      const matchesFrom = !dateFrom || e.date >= dateFrom;
      const matchesTo = !dateTo || e.date <= dateTo;
      const matchesCat = !catFilter || e.category === catFilter;
      return matchesSearch && matchesFrom && matchesTo && matchesCat;
    });
  }, [expenses, search, dateFrom, dateTo, catFilter]);

  const totalExpenses = useMemo(
    () => filtered.reduce((s, e) => s + e.amount, 0),
    [filtered],
  );
  const uniqueCategories = useMemo(
    () => [...new Set(filtered.map((e) => e.category))].length,
    [filtered],
  );

  const clearFilters = () => {
    setSearch("");
    setDateFrom("");
    setDateTo("");
    setCatFilter("");
  };
  const hasFilters = search || dateFrom || dateTo || catFilter;

  const handleSave = () => {
    const finalCategory =
      form.category === "__custom__" ? customCategory : form.category;
    if (finalCategory && !categories.includes(finalCategory)) {
      setCategories((prev) => [...prev, finalCategory]);
    }
    const expenseData = { ...form, category: finalCategory };
    if (editId) {
      setExpenses((prev) =>
        prev.map((e) => (e.id === editId ? { ...e, ...expenseData } : e)),
      );
    } else {
      setExpenses((prev) => [
        ...prev,
        { id: crypto.randomUUID(), ...expenseData },
      ]);
    }
    setForm(emptyForm);
    setEditId(null);
    setOpen(false);
    setCustomCategory("");
  };

  const handleEdit = (expense: Expense) => {
    setForm({
      date: expense.date,
      category: expense.category,
      amount: expense.amount,
      vendor: expense.vendor,
      paymentMethod: expense.paymentMethod,
      note: expense.note,
    });
    setEditId(expense.id);
    setOpen(true);
  };

  const handleDelete = (id: string) =>
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  const openNew = () => {
    setForm(emptyForm);
    setEditId(null);
    setOpen(true);
    setCustomCategory("");
  };

  return (
    <div className="space-y-4 md:space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-foreground">
            {t.expenses}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {filtered.length} {t.results}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" onClick={openNew}>
              <Plus className="me-2 h-4 w-4" /> {t.addExpense}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-base md:text-lg">
                {editId ? t.editExpense : t.addExpense}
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
                  <Label>{t.category}</Label>
                  <Select
                    value={form.category}
                    onValueChange={(v) => setForm({ ...form, category: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t.category} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                      <SelectItem value="__custom__">
                        {t.addCustomCategory}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {form.category === "__custom__" && (
                    <Input
                      placeholder={t.customCategoryPlaceholder}
                      value={customCategory}
                      onChange={(e) => setCustomCategory(e.target.value)}
                    />
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div className="grid gap-2">
                  <Label>{t.amount}</Label>
                  <Input
                    type="number"
                    value={form.amount || ""}
                    onChange={(e) =>
                      setForm({ ...form, amount: +e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t.vendor}</Label>
                  <Input
                    value={form.vendor}
                    onChange={(e) =>
                      setForm({ ...form, vendor: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div className="grid gap-2">
                  <Label>{t.paymentMethod}</Label>
                  <Select
                    value={form.paymentMethod}
                    onValueChange={(v) =>
                      setForm({ ...form, paymentMethod: v })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Cash">{t.cash}</SelectItem>
                      <SelectItem value="Bank Transfer">
                        {t.bankTransfer}
                      </SelectItem>
                      <SelectItem value="Cheque">{t.cheque}</SelectItem>
                      <SelectItem value="Online">{t.online}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>{t.note}</Label>
                  <Input
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    placeholder={t.notePlaceholder}
                  />
                </div>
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
        <Card className="border-0 shadow-sm bg-gradient-to-br from-warning/5 to-warning/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="h-3.5 w-3.5 text-warning" />
              <span className="text-xs text-muted-foreground">
                {t.totalExpenses}
              </span>
            </div>
            <p className="text-lg md:text-xl font-bold">
              Rs {totalExpenses.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <Receipt className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs text-muted-foreground">{t.results}</span>
            </div>
            <p className="text-lg md:text-xl font-bold">{filtered.length}</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm bg-gradient-to-br from-muted to-muted/50">
          <CardContent className="p-3 md:p-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingDown className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                {t.category}
              </span>
            </div>
            <p className="text-lg md:text-xl font-bold">{uniqueCategories}</p>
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
                  placeholder={t.searchExpenses}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="ps-9"
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1 grid grid-cols-2 gap-2 w-full">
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
              <div className="flex gap-2 w-full sm:w-auto">
                <div className="flex-1 sm:w-32">
                  <Label className="text-xs text-muted-foreground mb-1 block">
                    {t.category}
                  </Label>
                  <Select value={catFilter} onValueChange={setCatFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder={t.allCategories} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {hasFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="shrink-0 self-end"
                  >
                    <X className="me-1 h-4 w-4" /> {t.clear}
                  </Button>
                )}
              </div>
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
                  <TableHead>{t.category}</TableHead>
                  <TableHead className="hidden sm:table-cell">
                    {t.vendor}
                  </TableHead>
                  <TableHead>{t.amount}</TableHead>
                  <TableHead className="hidden md:table-cell">
                    {t.paymentMethod}
                  </TableHead>
                  <TableHead className="hidden lg:table-cell">
                    {t.note}
                  </TableHead>
                  <TableHead className="w-[80px] md:w-[100px]">
                    {t.actions}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {expense.date}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {expense.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {expense.vendor}
                    </TableCell>
                    <TableCell className="whitespace-nowrap font-semibold">
                      Rs {expense.amount.toLocaleString()}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Badge variant="outline" className="text-xs font-normal">
                        {expense.paymentMethod}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground truncate max-w-[200px]">
                      {expense.note}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-0.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEdit(expense)}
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
                                {t.deleteExpenseTitle}
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                {t.deleteExpenseDesc}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(expense.id)}
                              >
                                {t.delete}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filtered.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground py-8"
                    >
                      {hasFilters ? t.noResults : t.noExpenses}
                    </TableCell>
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
