import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useEffect } from "react";

import Dashboard from "@/pages/Dashboard";
import Equipments from "@/pages/Equipments";
import Departments from "@/pages/Departments";
import BorrowRecords from "@/pages/BorrowRecords";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import Maintenance from "@/pages/Maintenance";

function ThemeInitializer() {
  useEffect(() => {
    const stored = localStorage.getItem("eis-theme");
    if (stored === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/equipment" component={Equipments} />
      <Route path="/departments" component={Departments} />
      <Route path="/maintenance" component={Maintenance} />
      <Route path="/borrow-records" component={BorrowRecords} />
      <Route path="/reports" component={Reports} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ThemeInitializer />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
