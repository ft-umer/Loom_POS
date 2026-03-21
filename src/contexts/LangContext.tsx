import React, { createContext, useContext, useState, useEffect } from "react";

type Lang = "en" | "ur";

const translations = {
  en: {
    // App
    appTitle: "Clothing Mill Sales",
    saleManagement: "Sale Management",
    
    // Login
    loginTitle: "Sale Management",
    loginSubtitle: "Clothing Production Mill",
    email: "Email",
    password: "Password",
    signIn: "Sign In",
    demoMode: "Demo mode — any email/password will work",
    invalidCredentials: "Please enter valid credentials",
    signOut: "Sign Out",

    // Nav
    dashboard: "Dashboard",
    clothSales: "Cloth Sales",
    cartonSales: "Carton Sales",
    customers: "Customers",
    reports: "Reports",

    // Dashboard
    totalPayments: "Total Payments",
    pendingAmount: "Pending Amount",
    addClothSale: "Add Cloth Sale",
    addCartonSale: "Add Carton Sale",
    salesTrend: "Sales Trend",
    revenueComparison: "Revenue Comparison",
    pendingBalances: "Customers with Pending Balances",
    noPendingBalances: "All balances are clear!",
    cloth: "Cloth",
    carton: "Carton",

    // Common table
    date: "Date",
    quantity: "Quantity",
    unit: "Unit",
    rate: "Rate",
    total: "Total",
    payment: "Payment",
    pending: "Pending",
    actions: "Actions",
    quality: "Quality",
    customer: "Customer",
    search: "Search",
    from: "From",
    to: "To",
    clear: "Clear",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    addSale: "Add Sale",
    editSale: "Edit Sale",
    addCustomer: "Add Customer",
    editCustomer: "Edit Customer",

    // Cloth
    clothSaleTitle: "Cloth Sale",
    searchCloth: "Search by customer, unit, quantity...",
    noClothSales: "No cloth sales yet",
    noResults: "No results match your filters",

    // Carton
    cartonSaleTitle: "Carton Sale",
    searchCarton: "Search by customer, quality, quantity...",
    noCartonSales: "No carton sales yet",

    // Customers
    name: "Name",
    phone: "Phone",
    address: "Address",
    totalSales: "Total Sales",
    searchCustomers: "Search by name, phone, address...",
    noCustomers: "No customers found",
    purchaseHistory: "Purchase History",
    noPurchases: "No purchases yet",
    payPending: "Pay Pending Amount",
    enterPayment: "Enter payment amount",
    payNow: "Pay",
    paymentSuccess: "Payment recorded successfully",
    paymentExceedsPending: "Amount exceeds pending balance",
    paymentHistory: "Payment History",
    noPayments: "No payments recorded yet",
    paymentTime: "Time",
    deleteCustomerTitle: "Delete",
    deleteCustomerDesc: "This will remove the customer. Sales entries will keep their data.",
    deleteSaleTitle: "Delete this sale?",
    deleteSaleDesc: "This action cannot be undone.",
    paid: "Paid",

    // Reports
    salesReports: "Sales Reports",
    monthly: "Monthly",
    yearly: "Yearly",
    revenueBreakdown: "Revenue Breakdown",
    period: "Period",
    clothTotal: "Cloth Total",
    clothPayment: "Cloth Payment",
    cartonTotal: "Carton Total",
    cartonPayment: "Carton Payment",
    grandTotal: "Grand Total",
    totalPayment: "Total Payment",
    noData: "No data available",

    // Expenses
    expenses: "Expenses",
    addExpense: "Add Expense",
    editExpense: "Edit Expense",
    category: "Category",
    amount: "Amount",
    vendor: "Vendor",
    paymentMethod: "Payment Method",
    cash: "Cash",
    bankTransfer: "Bank Transfer",
    cheque: "Cheque",
    online: "Online",
    note: "Note",
    notePlaceholder: "Optional note...",
    addCustomCategory: "+ Add Custom Category",
    customCategoryPlaceholder: "Enter custom category...",
    addCustomCustomer: "+ Add New Customer",
    customCustomerPlaceholder: "Enter customer name...",
    totalExpenses: "Total Expenses",
    results: "results",
    searchExpenses: "Search by category, vendor, note...",
    allCategories: "All Categories",
    noExpenses: "No expenses yet",
    deleteExpenseTitle: "Delete this expense?",
    deleteExpenseDesc: "This action cannot be undone.",
    recordPayment: "Record Payment",
    paymentRecorded: "Payment recorded successfully",
    paymentExceedsSalePending: "Amount exceeds sale pending balance",
    salePaymentHistory: "Sale Payment History",
    noSalePayments: "No payments recorded for this sale",

    // Language
    language: "Language",
    english: "English",
    urdu: "اردو",
  },
  ur: {
    appTitle: "کپڑا مل سیلز",
    saleManagement: "سیل مینجمنٹ",

    loginTitle: "سیل مینجمنٹ",
    loginSubtitle: "کپڑا پروڈکشن مل",
    email: "ای میل",
    password: "پاس ورڈ",
    signIn: "سائن ان",
    demoMode: "ڈیمو موڈ — کوئی بھی ای میل/پاس ورڈ کام کرے گا",
    invalidCredentials: "براہ کرم درست معلومات درج کریں",
    signOut: "سائن آؤٹ",

    dashboard: "ڈیش بورڈ",
    clothSales: "کپڑا سیلز",
    cartonSales: "کارٹن سیلز",
    customers: "گاہک",
    reports: "رپورٹس",

    totalPayments: "کل ادائیگیاں",
    pendingAmount: "باقی رقم",
    addClothSale: "کپڑا سیل شامل کریں",
    addCartonSale: "کارٹن سیل شامل کریں",
    salesTrend: "سیلز رجحان",
    revenueComparison: "آمدنی کا موازنہ",
    pendingBalances: "باقی رقم والے گاہک",
    noPendingBalances: "سب بیلنس کلیئر ہیں!",
    cloth: "کپڑا",
    carton: "کارٹن",

    date: "تاریخ",
    quantity: "مقدار",
    unit: "یونٹ",
    rate: "ریٹ",
    total: "کل",
    payment: "ادائیگی",
    pending: "باقی",
    actions: "کارروائی",
    quality: "کوالٹی",
    customer: "گاہک",
    search: "تلاش",
    from: "سے",
    to: "تک",
    clear: "صاف",
    save: "محفوظ",
    cancel: "منسوخ",
    delete: "حذف",
    edit: "ترمیم",
    add: "شامل",
    addSale: "سیل شامل کریں",
    editSale: "سیل میں ترمیم",
    addCustomer: "گاہک شامل کریں",
    editCustomer: "گاہک میں ترمیم",

    clothSaleTitle: "کپڑا سیل",
    searchCloth: "گاہک، یونٹ، مقدار سے تلاش...",
    noClothSales: "ابھی کوئی کپڑا سیلز نہیں",
    noResults: "آپ کے فلٹرز سے کوئی نتیجہ نہیں ملا",

    cartonSaleTitle: "کارٹن سیل",
    searchCarton: "گاہک، کوالٹی، مقدار سے تلاش...",
    noCartonSales: "ابھی کوئی کارٹن سیلز نہیں",

    name: "نام",
    phone: "فون",
    address: "پتہ",
    totalSales: "کل سیلز",
    searchCustomers: "نام، فون، پتے سے تلاش...",
    noCustomers: "کوئی گاہک نہیں ملا",
    purchaseHistory: "خریداری کی تاریخ",
    noPurchases: "ابھی کوئی خریداری نہیں",
    payPending: "باقی رقم ادا کریں",
    enterPayment: "ادائیگی کی رقم درج کریں",
    payNow: "ادا کریں",
    paymentSuccess: "ادائیگی کامیابی سے ریکارڈ ہوئی",
    paymentExceedsPending: "رقم باقی بیلنس سے زیادہ ہے",
    paymentHistory: "ادائیگی کی تاریخ",
    noPayments: "ابھی تک کوئی ادائیگی ریکارڈ نہیں",
    paymentTime: "وقت",
    deleteCustomerTitle: "حذف کریں",
    deleteCustomerDesc: "اس سے گاہک ہٹ جائے گا۔ سیلز ریکارڈ برقرار رہیں گے۔",
    deleteSaleTitle: "یہ سیل حذف کریں؟",
    deleteSaleDesc: "یہ عمل واپس نہیں ہو سکتا۔",
    paid: "ادا شدہ",
    recordPayment: "ادائیگی درج کریں",
    paymentRecorded: "ادائیگی کامیابی سے ریکارڈ ہوئی",
    paymentExceedsSalePending: "رقم باقی بیلنس سے زیادہ ہے",
    salePaymentHistory: "سیل ادائیگی کی تاریخ",
    noSalePayments: "اس سیل کے لیے کوئی ادائیگی ریکارڈ نہیں",

    salesReports: "سیلز رپورٹس",
    monthly: "ماہانہ",
    yearly: "سالانہ",
    revenueBreakdown: "آمدنی کی تفصیل",
    period: "مدت",
    clothTotal: "کپڑا کل",
    clothPayment: "کپڑا ادائیگی",
    cartonTotal: "کارٹن کل",
    cartonPayment: "کارٹن ادائیگی",
    grandTotal: "مجموعی کل",
    totalPayment: "کل ادائیگی",
    noData: "کوئی ڈیٹا دستیاب نہیں",

    // Expenses
    expenses: "اخراجات",
    addExpense: "خرچہ شامل کریں",
    editExpense: "خرچے میں ترمیم",
    category: "زمرہ",
    amount: "رقم",
    vendor: "فروش",
    paymentMethod: "ادائیگی کا طریقہ",
    cash: "نقد",
    bankTransfer: "بینک ٹرانسفر",
    cheque: "چیک",
    online: "آن لائن",
    note: "نوٹ",
    notePlaceholder: "اختیاری نوٹ...",
    addCustomCategory: "+ حسب ضرورت زمرہ",
    customCategoryPlaceholder: "حسب ضرورت زمرہ درج کریں...",
    addCustomCustomer: "+ نیا گاہک شامل کریں",
    customCustomerPlaceholder: "گاہک کا نام درج کریں...",
    totalExpenses: "کل اخراجات",
    results: "نتائج",
    searchExpenses: "زمرہ، فروش، نوٹ سے تلاش...",
    allCategories: "تمام زمرے",
    noExpenses: "ابھی کوئی اخراجات نہیں",
    deleteExpenseTitle: "یہ خرچہ حذف کریں؟",
    deleteExpenseDesc: "یہ عمل واپس نہیں ہو سکتا۔",

    language: "زبان",
    english: "English",
    urdu: "اردو",
  },
} as const;

type Translations = Record<keyof typeof translations.en, string>;

interface LangContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translations;
  isRTL: boolean;
}

const LangContext = createContext<LangContextType | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    return (localStorage.getItem("app_lang") as Lang) || "en";
  });

  useEffect(() => {
    localStorage.setItem("app_lang", lang);
    // Keep document LTR — sidebar breaks with RTL. Apply RTL to content only.
    document.documentElement.lang = lang;
  }, [lang]);

  const value: LangContextType = {
    lang,
    setLang,
    t: translations[lang],
    isRTL: lang === "ur",
  };

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LangProvider");
  return ctx;
}
