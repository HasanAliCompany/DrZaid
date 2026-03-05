import { Link, useLocation } from "wouter";
import { Users, UserPlus, Stethoscope, Menu, X } from "lucide-react";
import { useState } from "react";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: "الأرشيف", href: "/", icon: Users },
    { name: "إضافة مراجع", href: "/patients/new", icon: UserPlus },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row" dir="rtl">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-card shadow-sm border-b no-print z-50 relative">
        <div className="flex items-center gap-2 text-primary">
          <Stethoscope className="w-8 h-8" />
          <span className="font-bold text-lg">عيادة د. زيد سمير</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-muted rounded-md text-foreground"
        >
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 right-0 z-40 w-64 bg-card border-l border-border transform transition-transform duration-300 ease-in-out no-print
        ${isMobileMenuOpen ? "translate-x-0" : "translate-x-full"}
        md:translate-x-0 md:static md:flex md:flex-col shadow-xl md:shadow-none
      `}>
        <div className="p-6 hidden md:flex items-center gap-3 text-primary border-b border-border/50">
          <div className="p-2 bg-primary/10 rounded-xl">
            <Stethoscope className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-bold text-xl leading-tight">عيادة د. زيد</h1>
            <p className="text-xs text-muted-foreground font-medium">جراحة الجملة العصبية</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2 mt-16 md:mt-0">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <div className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer font-medium
                  ${isActive 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"}
                `}>
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </div>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-border/50 text-xs text-center text-muted-foreground">
          نظام إدارة العيادة والأرشفة
        </div>
      </div>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden no-print"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden bg-background/50">
        <div className="flex-1 overflow-auto p-4 md:p-8 print-container relative">
          {/* Subtle background decoration */}
          <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px] pointer-events-none -z-10 no-print" />
          <div className="fixed bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/5 blur-[120px] pointer-events-none -z-10 no-print" />
          
          {children}
        </div>
      </main>
    </div>
  );
}
