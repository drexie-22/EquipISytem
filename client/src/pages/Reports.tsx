import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Download, FileText, Database, Filter } from "lucide-react";
import { api } from "@shared/routes";
import { useDepartments } from "@/hooks/use-departments";

const currentYear = new Date().getFullYear();
const years = Array.from({ length: 6 }, (_, i) => currentYear - i);

function buildExportUrl(base: string, filters: Record<string, string>) {
  const url = new URL(base, window.location.origin);
  Object.entries(filters).forEach(([k, v]) => { if (v && v !== "All") url.searchParams.append(k, v); });
  return url.toString();
}

function ExportFilterDialog({
  title,
  onExport,
  showStatus,
  statusOptions,
}: {
  title: string;
  onExport: (filters: Record<string, string>) => void;
  showStatus?: boolean;
  statusOptions?: string[];
}) {
  const { data: departments } = useDepartments();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState("All");
  const [departmentId, setDepartmentId] = useState("All");
  const [year, setYear] = useState("All");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const handleExport = () => {
    onExport({ status, departmentId, year, dateFrom, dateTo });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="flex gap-2">
        <Button className="w-full" onClick={() => onExport({})}>
          <Download className="w-4 h-4 mr-2" />
          Export All
        </Button>
        <DialogTrigger asChild>
          <Button variant="outline" className="px-3" title="Export with filters">
            <Filter className="w-4 h-4" />
          </Button>
        </DialogTrigger>
      </div>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Export Filters — {title}</DialogTitle>
          <DialogDescription>Apply filters before exporting to CSV.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {showStatus && statusOptions && (
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Statuses</SelectItem>
                  {statusOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-2">
            <Label>Department</Label>
            <Select value={departmentId} onValueChange={setDepartmentId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Departments</SelectItem>
                {departments?.map(d => (
                  <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Year</Label>
            <Select value={year} onValueChange={setYear}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Years</SelectItem>
                {years.map(y => <SelectItem key={y} value={y.toString()}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Date From</Label>
              <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Date To</Label>
              <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Reports() {
  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Layout title="Reports & Exports">
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* Equipment Export */}
        <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center mb-6 dark:bg-purple-900/20">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Equipment Inventory</h3>
          <p className="text-muted-foreground mb-6">
            Download a complete list of all equipment, including status, serial numbers, and department assignments.
          </p>
          <ExportFilterDialog
            title="Equipment Inventory"
            showStatus
            statusOptions={["In Service", "Borrowed", "Maintenance", "Unserviceable"]}
            onExport={(filters) => {
              const url = buildExportUrl(api.reports.exportEquipment.path, filters);
              handleDownload(url, "equipment_inventory.csv");
            }}
          />
        </div>

        {/* Borrow Records Export */}
        <div className="bg-card p-8 rounded-2xl border shadow-sm hover:shadow-md transition-shadow">
          <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center mb-6 dark:bg-orange-900/20">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold mb-2">Borrow History</h3>
          <p className="text-muted-foreground mb-6">
            Export full history of borrowed items, including borrower names, dates, and return status.
          </p>
          <ExportFilterDialog
            title="Borrow History"
            showStatus
            statusOptions={["Borrowed", "Returned"]}
            onExport={(filters) => {
              const url = buildExportUrl(api.reports.exportBorrowRecords.path, filters);
              handleDownload(url, "borrow_records.csv");
            }}
          />
        </div>

      </div>
    </Layout>
  );
}
