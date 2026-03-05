import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Users, UserPlus, Stethoscope, Activity, FileText } from "lucide-react";
import { SidebarProvider, Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const isPrintMode = location.includes("/print");

  if (isPrintMode) {
    return <div className="min-h-screen bg-white text-black" dir="rtl">{children}</div>;
  }

  const navItems = [
    { title: "الأرشيف", url: "/", icon: Users },
    { title: "إضافة مراجع", url: "/add", icon: UserPlus },
  ];

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50/50" dir="rtl">
        <Sidebar className="border-l border-border/50">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="px-4 py-6 font-display text-xl text-primary flex items-center gap-2">
                <Stethoscope className="w-6 h-6" />
                <span>عيادة د. زيد سمير</span>
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={location === item.url || (item.url !== "/" && location.startsWith(item.url))}
                        className="py-6 text-base font-medium rounded-xl mx-2 my-1"
                      >
                        <Link href={item.url} className="flex items-center gap-3 w-full">
                          <item.icon className="w-5 h-5" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <header className="h-16 border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10 flex items-center px-6 shadow-sm">
            <h1 className="font-display font-bold text-xl text-slate-800">
              نظام إدارة العيادة والأرشفة
            </h1>
          </header>
          <div className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}
