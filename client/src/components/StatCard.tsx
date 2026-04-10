import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: number;
  icon: ReactNode;
  trend?: string;
  trendUp?: boolean;
  color?: "default" | "primary" | "success" | "warning" | "destructive";
}

const colorMap = {
  default: "bg-white border-slate-100 text-slate-900",
  primary: "bg-blue-50 border-blue-100 text-blue-900",
  success: "bg-emerald-50 border-emerald-100 text-emerald-900",
  warning: "bg-amber-50 border-amber-100 text-amber-900",
  destructive: "bg-red-50 border-red-100 text-red-900",
};

const iconBgMap = {
  default: "bg-slate-100 text-slate-600",
  primary: "bg-blue-100 text-blue-600",
  success: "bg-emerald-100 text-emerald-600",
  warning: "bg-amber-100 text-amber-600",
  destructive: "bg-red-100 text-red-600",
};

export function StatCard({ label, value, icon, color = "default" }: StatCardProps) {
  return (
    <div className={`p-6 rounded-2xl border shadow-sm hover:shadow-md transition-all duration-300 ${colorMap[color]}`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-medium opacity-70 mb-1">{label}</p>
          <h3 className="text-3xl font-bold font-display tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${iconBgMap[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
