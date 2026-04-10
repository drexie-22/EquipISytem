import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useMaintenance, useCreateMaintenance, useUpdateMaintenance, useDeleteMaintenance } from "@/hooks/use-maintenance";
import { useEquipment } from "@/hooks/use-equipment";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Edit2, Trash2, ClipboardList } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const maintenanceFormSchema = z.object({
  equipmentId: z.coerce.number().min(1, "Equipment is required"),
  issue: z.string().min(1, "Issue description is required"),
  status: z.string().default("Ongoing"),
  technician: z.string().optional(),
  date: z.string().optional(),
});

type MaintenanceFormData = z.infer<typeof maintenanceFormSchema>;

function MaintenanceForm({ record, onClose }: { record?: any; onClose: () => void }) {
  const { data: equipment } = useEquipment();
  const createMutation = useCreateMaintenance();
  const updateMutation = useUpdateMaintenance();
  const { toast } = useToast();

  const form = useForm<MaintenanceFormData>({
    resolver: zodResolver(maintenanceFormSchema),
    defaultValues: record ? {
      equipmentId: record.equipmentId,
      issue: record.issue,
      status: record.status,
      technician: record.technician || "",
      date: record.date ? format(new Date(record.date), "yyyy-MM-dd") : "",
    } : {
      issue: "",
      status: "Ongoing",
      technician: "",
      date: format(new Date(), "yyyy-MM-dd"),
    },
  });

  const onSubmit = async (data: MaintenanceFormData) => {
    try {
      if (record) {
        await updateMutation.mutateAsync({ id: record.id, ...data });
        toast({ title: "Updated", description: "Maintenance record updated." });
      } else {
        await createMutation.mutateAsync(data);
        toast({ title: "Created", description: "Maintenance record added. Equipment status updated to Maintenance." });
      }
      onClose();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
      {!record && (
        <div className="space-y-2">
          <Label>Equipment</Label>
          <Select onValueChange={(val) => form.setValue("equipmentId", parseInt(val))}>
            <SelectTrigger>
              <SelectValue placeholder="Select equipment" />
            </SelectTrigger>
            <SelectContent>
              {equipment?.map(item => (
                <SelectItem key={item.id} value={item.id.toString()}>
                  {item.name} {item.serialNumber ? `(${item.serialNumber})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.equipmentId && (
            <p className="text-xs text-red-500">Please select an equipment item</p>
          )}
        </div>
      )}

      <div className="space-y-2">
        <Label>Issue / Description</Label>
        <Textarea {...form.register("issue")} placeholder="Describe the issue..." />
        {form.formState.errors.issue && (
          <p className="text-xs text-red-500">{form.formState.errors.issue.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Status</Label>
          <Select
            defaultValue={form.getValues("status")}
            onValueChange={(val) => form.setValue("status", val)}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Ongoing">Ongoing</SelectItem>
              <SelectItem value="Fixed">Fixed</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Date</Label>
          <Input type="date" {...form.register("date")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Technician (Optional)</Label>
        <Input {...form.register("technician")} placeholder="Technician name" />
      </div>

      <DialogFooter className="mt-6">
        <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancel</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : (record ? "Update Record" : "Add Record")}
        </Button>
      </DialogFooter>
    </form>
  );
}

function MaintenanceStatusBadge({ status }: { status: string }) {
  if (status === "Fixed") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
        Fixed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400">
      Ongoing
    </span>
  );
}

export default function Maintenance() {
  const { data: logs, isLoading } = useMaintenance();
  const deleteMutation = useDeleteMaintenance();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);

  const handleDelete = async (id: number) => {
    if (confirm("Delete this maintenance record? Equipment status will be reverted if no other ongoing records exist.")) {
      await deleteMutation.mutateAsync(id);
      toast({ title: "Deleted", description: "Maintenance record removed." });
    }
  };

  return (
    <Layout
      title="Maintenance"
      action={
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingRecord(null)} className="shadow-lg shadow-primary/25">
              <Plus className="w-4 h-4 mr-2" />
              Add Maintenance
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle>{editingRecord ? "Edit Maintenance Record" : "Add Maintenance Record"}</DialogTitle>
              <DialogDescription>Track maintenance work on equipment items.</DialogDescription>
            </DialogHeader>
            <MaintenanceForm record={editingRecord} onClose={() => setIsFormOpen(false)} />
          </DialogContent>
        </Dialog>
      }
    >
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
            <TableRow>
              <TableHead>Equipment</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Issue</TableHead>
              <TableHead>Technician</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={7} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : logs?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-48 text-center text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <ClipboardList className="w-10 h-10 opacity-30" />
                    <p>No maintenance records found.</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              logs?.map((log: any) => (
                <TableRow key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell className="font-medium">{log.equipmentName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{log.departmentName || "General"}</TableCell>
                  <TableCell className="max-w-[200px]">
                    <p className="truncate text-sm">{log.issue}</p>
                  </TableCell>
                  <TableCell className="text-sm">{log.technician || "—"}</TableCell>
                  <TableCell className="text-sm">{log.date ? format(new Date(log.date), "MMM d, yyyy") : "—"}</TableCell>
                  <TableCell><MaintenanceStatusBadge status={log.status} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => { setEditingRecord(log); setIsFormOpen(true); }}
                      >
                        <Edit2 className="w-4 h-4 text-blue-600" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(log.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </Layout>
  );
}
