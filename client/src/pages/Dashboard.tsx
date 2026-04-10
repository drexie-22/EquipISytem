import { Layout } from "@/components/Layout";
import { StatCard } from "@/components/StatCard";
import { useDashboardSummary, useEquipmentByDept, useRecentActivity } from "@/hooks/use-dashboard";
import { Package, CheckCircle, Clock, AlertTriangle, Building2, TrendingUp, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/StatusBadge";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";
import { format } from "date-fns";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useDashboardSummary();
  const { data: deptStats, isLoading: loadingDepts } = useEquipmentByDept();
  const { data: activity, isLoading: loadingActivity } = useRecentActivity();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalData, setModalData] = useState<any[]>([]);
  const [isLoadingModal, setIsLoadingModal] = useState(false);

  const fetchFilteredData = async (type: string, title: string) => {
    setModalTitle(title);
    setModalOpen(true);
    setIsLoadingModal(true);
    try {
      let url = "/api/equipment";
      if (type !== "Total") {
        const statusMap: Record<string, string> = {
          "Available": "In Service",
          "Lost": "Unserviceable"
        };
        const mappedType = statusMap[type] || type;
        url = `/api/equipment/status/${mappedType}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setModalData(data);
    } catch (error) {
      console.error("Failed to fetch dashboard detail:", error);
    } finally {
      setIsLoadingModal(false);
    }
  };

  const fetchDeptSummary = async () => {
    setModalTitle("Department Summary");
    setModalOpen(true);
    setIsLoadingModal(true);
    try {
      const res = await fetch("/api/dashboard/equipment-by-dept");
      const data = await res.json();
      setModalData(data);
    } catch (error) {
      console.error("Failed to fetch dept summary:", error);
    } finally {
      setIsLoadingModal(false);
    }
  };

  if (loadingSummary || loadingDepts || loadingActivity) {
    return (
      <Layout title="Dashboard">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </Layout>
    );
  }

  const chartColors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];

  return (
    <Layout title="Dashboard Overview">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div onClick={() => fetchFilteredData("Total", "Total Equipment")} className="cursor-pointer transition-transform hover:scale-105">
          <StatCard 
            label="Total Equipment" 
            value={summary?.totalEquipment || 0} 
            icon={<Package className="w-5 h-5" />} 
            color="primary"
          />
        </div>
        <div onClick={() => fetchFilteredData("Available", "In Service Equipment")} className="cursor-pointer transition-transform hover:scale-105">
          <StatCard 
            label="In Service" 
            value={summary?.available || 0} 
            icon={<CheckCircle className="w-5 h-5" />} 
            color="success"
          />
        </div>
        <div onClick={() => fetchFilteredData("Borrowed", "Borrowed Equipment")} className="cursor-pointer transition-transform hover:scale-105">
          <StatCard 
            label="Borrowed" 
            value={summary?.borrowed || 0} 
            icon={<Clock className="w-5 h-5" />} 
            color="warning"
          />
        </div>
        <div onClick={() => fetchFilteredData("Maintenance", "Maintenance Equipment")} className="cursor-pointer transition-transform hover:scale-105">
          <StatCard 
            label="Maintenance" 
            value={summary?.maintenance || 0} 
            icon={<AlertTriangle className="w-5 h-5" />} 
            color="destructive"
          />
        </div>
        <div onClick={() => fetchDeptSummary()} className="cursor-pointer transition-transform hover:scale-105">
          <StatCard 
            label="Departments" 
            value={summary?.totalDepartments || 0} 
            icon={<Building2 className="w-5 h-5" />} 
            color="default"
          />
        </div>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex justify-between items-center">
              {modalTitle}
            </DialogTitle>
          </DialogHeader>
          
          <div className="mt-4">
            {isLoadingModal ? (
              <div className="py-10 text-center">Loading...</div>
            ) : modalTitle === "Department Summary" ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Department Name</TableHead>
                    <TableHead>Equipment Count</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modalData.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{item.departmentName}</TableCell>
                      <TableCell>{item.count}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Property Sticker</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {modalData.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>{item.propertySticker || "N/A"}</TableCell>
                      <TableCell>{item.departmentName || "General"}</TableCell>
                      <TableCell><StatusBadge status={item.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card className="h-full shadow-lg border-border/60">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                Equipment Distribution
              </CardTitle>
              <CardDescription>Number of items per department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px] w-full">
                {deptStats && deptStats.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={deptStats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} vertical={false} />
                      <XAxis 
                        dataKey="departmentName" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fill: '#64748b' }}
                        dy={10}
                      />
                      <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fontSize: 12, fill: '#64748b' }} 
                      />
                      <Tooltip 
                        cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={50}>
                        {deptStats.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    No data available
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card className="h-full shadow-lg border-border/60">
            <CardHeader>
              <CardTitle>Recent Equipment</CardTitle>
              <CardDescription>Latest items added to inventory</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activity?.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                    <div>
                      <p className="font-semibold text-sm text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.createdAt ? format(new Date(item.createdAt), "MMM d, yyyy") : "N/A"}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                ))}
                
                {(!activity || activity.length === 0) && (
                  <p className="text-center text-muted-foreground py-8">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
