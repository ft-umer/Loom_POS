import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useLang } from "@/contexts/LangContext";
import { Button } from "@/components/ui/button";
import { Languages } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { t, lang, setLang, isRTL } = useLang();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-14 flex items-center justify-between border-b bg-card/80 backdrop-blur-sm px-3 md:px-5 sticky top-0 z-10">
            <div className="flex items-center min-w-0 gap-2">
              <SidebarTrigger />
              <Separator orientation="vertical" className="h-5 hidden md:block" />
              <h1 className="ml-1 md:ml-2 text-sm md:text-base font-semibold text-foreground truncate">{t.appTitle}</h1>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLang(lang === "en" ? "ur" : "en")}
              className="gap-2 text-xs h-8"
            >
              <Languages className="h-3.5 w-3.5" />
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
