export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  createdAt: string;
}

export interface ClothSale {
  id: string;
  date: string;
  customerId: string;
  quantity: number;
  unit: string;
  rate: number;
  total: number;
  payment: number;
}

export interface CartonSale {
  id: string;
  date: string;
  customerId: string;
  quantity: number;
  quality: string;
  payment: number;
  rate: number;
  total: number;
}

export const defaultExpenseCategories = [
  "Rent", "Utilities", "Transport", "Salaries", "Raw Materials", "Maintenance", "Misc"
];

export interface Expense {
  id: string;
  date: string;
  category: string;
  amount: number;
  vendor: string;
  paymentMethod: string;
  note: string;
}

export interface PaymentLog {
  id: string;
  customerId: string;
  amount: number;
  date: string;
  time: string;
  saleId?: string;
  saleType?: "cloth" | "carton";
}

export const initialCustomers: Customer[] = [
  { id: "cust1", name: "Ahmed Textiles", phone: "0300-1234567", address: "Faisalabad", createdAt: "2026-01-15" },
  { id: "cust2", name: "Bilal Traders", phone: "0321-9876543", address: "Lahore", createdAt: "2026-02-01" },
  { id: "cust3", name: "Karachi Garments", phone: "0333-5551234", address: "Karachi", createdAt: "2026-02-10" },
  { id: "cust4", name: "Multan Fabrics", phone: "0345-7778888", address: "Multan", createdAt: "2026-02-20" },
];

export const initialClothSales: ClothSale[] = [
  { id: "c1", date: "2026-03-01", customerId: "cust1", quantity: 50, unit: "meters", rate: 120, total: 6000, payment: 4000 },
  { id: "c2", date: "2026-03-02", customerId: "cust2", quantity: 30, unit: "yards", rate: 150, total: 4500, payment: 4500 },
  { id: "c3", date: "2026-03-03", customerId: "cust3", quantity: 100, unit: "meters", rate: 95, total: 9500, payment: 5000 },
  { id: "c4", date: "2026-03-04", customerId: "cust1", quantity: 75, unit: "meters", rate: 110, total: 8250, payment: 8250 },
  { id: "c5", date: "2026-03-05", customerId: "cust4", quantity: 40, unit: "yards", rate: 200, total: 8000, payment: 6000 },
  { id: "c6", date: "2026-03-06", customerId: "cust2", quantity: 60, unit: "meters", rate: 130, total: 7800, payment: 3000 },
  { id: "c7", date: "2026-03-07", customerId: "cust3", quantity: 25, unit: "yards", rate: 180, total: 4500, payment: 4500 },
];

export const initialCartonSales: CartonSale[] = [
  { id: "k1", date: "2026-03-01", customerId: "cust1", quantity: 200, quality: "A-Grade", rate: 100, payment: 15000, total: 20000 },
  { id: "k2", date: "2026-03-02", customerId: "cust3", quantity: 150, quality: "B-Grade", rate: 100, payment: 9000, total: 12000 },
  { id: "k3", date: "2026-03-03", customerId: "cust2", quantity: 300, quality: "A-Grade", rate: 100, payment: 30000, total: 30000 },
  { id: "k4", date: "2026-03-04", customerId: "cust4", quantity: 100, quality: "C-Grade", rate: 100, payment: 5000, total: 7000 },
  { id: "k5", date: "2026-03-05", customerId: "cust1", quantity: 250, quality: "A-Grade", rate: 100, payment: 20000, total: 25000 },
  { id: "k6", date: "2026-03-06", customerId: "cust3", quantity: 180, quality: "B-Grade", rate: 100, payment: 10000, total: 14400 },
];

export const initialExpenses: Expense[] = [
  { id: "e1", date: "2026-03-01", category: "Rent", amount: 50000, vendor: "Mall Owner", paymentMethod: "Bank Transfer", note: "Monthly rent" },
  { id: "e2", date: "2026-03-02", category: "Utilities", amount: 12000, vendor: "FESCO", paymentMethod: "Cash", note: "Electricity bill" },
  { id: "e3", date: "2026-03-03", category: "Transport", amount: 8000, vendor: "Ali Transport", paymentMethod: "Cash", note: "Delivery charges" },
  { id: "e4", date: "2026-03-04", category: "Salaries", amount: 75000, vendor: "Staff", paymentMethod: "Bank Transfer", note: "Worker salaries" },
  { id: "e5", date: "2026-03-05", category: "Raw Materials", amount: 35000, vendor: "Cotton Traders", paymentMethod: "Cheque", note: "Cotton purchase" },
  { id: "e6", date: "2026-03-06", category: "Maintenance", amount: 5000, vendor: "Mechanic Shop", paymentMethod: "Cash", note: "Machine repair" },
];
