import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Package,
  Building2,
  ClipboardList,
  FileText,
  Settings,
  Menu,
  Wrench,
  Sun,
  Moon,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

interface LayoutProps {
  children: ReactNode;
  title: string;
  action?: ReactNode;
}

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Equipment", href: "/equipment", icon: Package },
  { label: "Departments", href: "/departments", icon: Building2 },
  { label: "Maintenance", href: "/maintenance", icon: Wrench },
  { label: "Borrow Records", href: "/borrow-records", icon: ClipboardList },
  { label: "Reports", href: "/reports", icon: FileText },
  { label: "Settings", href: "/settings", icon: Settings },
];

function SidebarContent({ pathname }: { pathname: string }) {
  const { theme, toggleTheme } = useTheme();

  return (
  <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
    <div className="p-6 border-b border-sidebar-border">
      <h1 className="text-xl font-bold tracking-tight flex items-center gap-2 text-white">
        <div className="w-12 h-10 rounded-lg bg-primary flex items-center justify-center text-white">
          EIS
        </div>
        <span className="font-display text-2xl text-white">
          Equipment System Inventory
        </span>
      </h1>
    </div>
    
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} className={`
              flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
              ${isActive
                ? "bg-sidebar-primary text-sidebar-primary-foreground font-semibold shadow-md"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"}
            `}>
              <item.icon className={`w-5 h-5 ${isActive ? "" : "opacity-70 group-hover:opacity-100"}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        <button
          onClick={toggleTheme}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-sidebar-accent/50 border border-sidebar-border hover:bg-sidebar-accent transition-colors text-sidebar-foreground/80 hover:text-sidebar-foreground"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          <span className="text-sm">{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
        </button>
      </div>
    </div>
  );
}

export function Layout({ children, title, action }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 fixed inset-y-0 z-50">
        <SidebarContent pathname={location} />
      </aside>

      {/* Mobile Sidebar */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="shadow-md">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 border-r-0 bg-sidebar text-sidebar-foreground">
            <SidebarContent pathname={location} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 min-h-screen flex flex-col">
        <header className="h-20 px-8 flex items-center justify-between border-b bg-background/50 backdrop-blur-sm sticky top-0 z-40">
          <h1 className="text-2xl font-bold font-display text-foreground">{title}</h1>
          {action && <div>{action}</div>}
        </header>

        <div className="flex-1 p-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
