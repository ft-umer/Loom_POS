import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useLang } from "@/contexts/LangContext";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang, isRTL } = useLang();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-12 flex items-center justify-between border-b px-4">
            <div className="flex items-center">
              <SidebarTrigger />
              <h1 className="ml-3 text-lg font-semibold text-foreground">{t.appTitle}</h1>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLang(lang === "en" ? "ur" : "en")}
              className="gap-2"
            >
              <Languages className="h-4 w-4" />
              {lang === "en" ? "اردو" : "English"}
            </Button>
          </header>
          <main className={`flex-1 p-4 md:p-6 overflow-auto ${isRTL ? "direction-rtl text-right" : ""}`} dir={isRTL ? "rtl" : "ltr"}>
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
