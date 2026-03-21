import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { LangProvider } from "@/contexts/LangContext";
import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import ClothSales from "@/pages/ClothSales";
import CartonSales from "@/pages/CartonSales";
import Customers from "@/pages/Customers";
import Reports from "@/pages/Reports";
import Expenses from "@/pages/Expenses";
import NotFound from "@/pages/NotFound";
import { initialClothSales, initialCartonSales, initialCustomers, initialExpenses } from "@/lib/dummyData";
import type { ClothSale, CartonSale, Customer, Expense, PaymentLog } from "@/lib/dummyData";

const queryClient = new QueryClient();

function ProtectedRoutes() {
  const { isAuthenticated } = useAuth();
  const [clothSales, setClothSales] = useState<ClothSale[]>(initialClothSales);
  const [cartonSales, setCartonSales] = useState<CartonSale[]>(initialCartonSales);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [paymentLogs, setPaymentLogs] = useState<PaymentLog[]>([]);

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard clothSales={clothSales} cartonSales={cartonSales} customers={customers} expenses={expenses} />} />
        <Route path="/cloth-sales" element={<ClothSales sales={clothSales} setSales={setClothSales} customers={customers} setCustomers={setCustomers} paymentLogs={paymentLogs} setPaymentLogs={setPaymentLogs} />} />
        <Route path="/carton-sales" element={<CartonSales sales={cartonSales} setSales={setCartonSales} customers={customers} setCustomers={setCustomers} paymentLogs={paymentLogs} setPaymentLogs={setPaymentLogs} />} />
        <Route path="/customers" element={<Customers customers={customers} setCustomers={setCustomers} clothSales={clothSales} cartonSales={cartonSales} setClothSales={setClothSales} setCartonSales={setCartonSales} />} />
        <Route path="/expenses" element={<Expenses expenses={expenses} setExpenses={setExpenses} />} />
        <Route path="/reports" element={<Reports clothSales={clothSales} cartonSales={cartonSales} />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/*" element={<ProtectedRoutes />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <LangProvider>
          <AuthProvider>
            <AppRoutes />
          </AuthProvider>
        </LangProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
