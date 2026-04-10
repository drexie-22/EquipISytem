interface StatusBadgeProps {
  status: string;
}

const statusStyles: Record<string, string> = {
  "In Service": "bg-emerald-100 text-emerald-700 border-emerald-200",
  Borrowed: "bg-amber-100 text-amber-700 border-amber-200",
  Maintenance: "bg-rose-100 text-rose-700 border-rose-200",
  Unserviceable: "bg-slate-100 text-slate-700 border-slate-200",
  Returned: "bg-blue-100 text-blue-700 border-blue-200",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const style = statusStyles[status] || "bg-gray-100 text-gray-700 border-gray-200";
  
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${style}`}>
      {status}
    </span>
  );
}
