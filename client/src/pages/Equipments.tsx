import { useState } from "react";
import { Layout } from "@/components/Layout";
import {
  useEquipment, useArchivedEquipment, useCreateEquipment, useUpdateEquipment,
  useDeleteEquipment, useArchiveEquipment, useRestoreEquipment
} from "@/hooks/use-equipment";
import { useDepartments } from "@/hooks/use-departments";
import { useMaintenanceByEquipment } from "@/hooks/use-maintenance";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter,
  DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEquipmentSchema, type InsertEquipment } from "@shared/schema";
import { Plus, Search, Filter, Edit2, Trash2, Archive, ArchiveRestore, Wrench } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { z } from "zod";

import Swal from "sweetalert2";

// Maintenance history modal for a single equipment item
function MaintenanceHistoryModal({ equipment, open, onClose }: { equipment: any; open: boolean; onClose: () => void }) {
  const { data: history, isLoading } = useMaintenanceByEquipment(open ? equipment?.id : null);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Maintenance History — {equipment?.name}</DialogTitle>
          <DialogDescription>All maintenance records for this equipment item.</DialogDescription>
        </DialogHeader>
        <div className="mt-2 max-h-[400px] overflow-y-auto">
          {isLoading ? (
            <p className="text-center py-8">Loading...</p>
          ) : !history?.length ? (
            <p className="text-center py-8 text-muted-foreground">No maintenance records found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Issue</TableHead>
                  <TableHead>Technician</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((r: any) => (
                  <TableRow key={r.id}>
                    <TableCell className="text-sm">{format(new Date(r.date), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{r.issue}</TableCell>
                    <TableCell className="text-sm">{r.technician || "—"}</TableCell>
                    <TableCell>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        r.status === "Fixed"
                          ? "bg-green-100 text-green-800"
                          : "bg-orange-100 text-orange-800"
                      }`}>{r.status}</span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Archive Management Modal
function ArchivesModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: archived, isLoading } = useArchivedEquipment();
  const restoreMutation = useRestoreEquipment();
  const deleteMutation = useDeleteEquipment();
  const { toast } = useToast();

  const handleRestore = async (id: number) => {
    await restoreMutation.mutateAsync(id);
    toast({ title: "Restored", description: "Equipment restored to active list." });
  };

  const handleDelete = async (id: number) => {
    if (confirm("Permanently delete this equipment? This cannot be undone.")) {
      await deleteMutation.mutateAsync(id);
      toast({ title: "Deleted", description: "Equipment permanently deleted." });
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle>Archived Equipment</DialogTitle>
          <DialogDescription>Restore or permanently delete archived items.</DialogDescription>
        </DialogHeader>
        <div className="mt-2 max-h-[500px] overflow-y-auto">
          {isLoading ? (
            <p className="text-center py-8">Loading...</p>
          ) : !archived?.length ? (
            <p className="text-center py-8 text-muted-foreground">No archived equipment.</p>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Serial #</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {archived.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell className="font-mono text-xs">{item.serialNumber || "N/A"}</TableCell>
                    <TableCell>{item.departmentName || "General"}</TableCell>
                    <TableCell><StatusBadge status={item.status} /></TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-emerald-600 border-emerald-200 hover:bg-emerald-50"
                          onClick={() => handleRestore(item.id)}
                          disabled={restoreMutation.isPending}
                        >
                          <ArchiveRestore className="w-3 h-3 mr-1" />
                          Restore
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => handleDelete(item.id)}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="w-3 h-3 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Equipment Form (Add/Edit)
function EquipmentForm({
  equipment,
  onClose,
  onViewHistory,
}: {
  equipment?: any;
  onClose: () => void;
  onViewHistory?: () => void;
}) {
  const { data: departments } = useDepartments();
  const createMutation = useCreateEquipment();
  const updateMutation = useUpdateEquipment();
  const { toast } = useToast();

  const formSchema = insertEquipmentSchema.extend({
    courseId: z.coerce.number().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: equipment ? {
      name: equipment.name,
      description: equipment.description || "",
      serialNumber: equipment.serialNumber || "",
      propertySticker: equipment.propertySticker || "",
      location: equipment.location || "",
      room: equipment.room || "",
      status: equipment.status,
      courseId: equipment.courseId || undefined,
    } : {
      name: "",
      description: "",
      serialNumber: "",
      propertySticker: "",
      location: "",
      room: "",
      status: "In Service",
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      if (equipment) {
        await updateMutation.mutateAsync({ id: equipment.id, ...data });
        toast({ title: "Updated successfully", description: "Equipment details have been updated." });
      } else {
        await createMutation.mutateAsync(data as InsertEquipment);
        toast({ title: "Created successfully", description: "New equipment added to inventory." });
      }
      onClose();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || error.message || "Something went wrong",
        variant: "destructive"
      });
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Equipment Name</Label>
          <Input id="name" {...form.register("name")} placeholder="e.g. Dell XPS 15" />
          {form.formState.errors.name && (
            <p className="text-xs text-red-500">{form.formState.errors.name.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="propertySticker">Property Sticker #</Label>
          <Input id="propertySticker" {...form.register("propertySticker")} placeholder="Unique sticker ID" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="serialNumber">Serial Number</Label>
          <Input id="serialNumber" {...form.register("serialNumber")} placeholder="e.g. SN-123456" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="courseId">Department</Label>
          <Select
            onValueChange={(val) => form.setValue("courseId", parseInt(val))}
            defaultValue={equipment?.courseId?.toString()}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent>
              {departments?.map((dept) => (
                <SelectItem key={dept.id} value={dept.id.toString()}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" {...form.register("location")} placeholder="e.g. Main Building" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="room">Room</Label>
          <Input id="room" {...form.register("room")} placeholder="e.g. Lab 1" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" {...form.register("description")} placeholder="Details about the item..." />
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>
        <Select
          onValueChange={(val) => form.setValue("status", val)}
          defaultValue={form.getValues("status")}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="In Service">In Service</SelectItem>
            <SelectItem value="Borrowed">Borrowed</SelectItem>
            <SelectItem value="Maintenance">Maintenance</SelectItem>
            <SelectItem value="Unserviceable">Unserviceable</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DialogFooter className="mt-6 flex flex-wrap gap-2">
        {equipment && onViewHistory && (
          <Button
            type="button"
            variant="outline"
            className="mr-auto text-orange-600 border-orange-200 hover:bg-orange-50"
            onClick={onViewHistory}
          >
            <Wrench className="w-4 h-4 mr-1" />
            View Maintenance History
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-primary hover:bg-primary/90">
          {isSubmitting ? "Saving..." : (equipment ? "Update Equipment" : "Add Equipment")}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function Equipments() {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [archivesOpen, setArchivesOpen] = useState(false);
  const [historyItem, setHistoryItem] = useState<any>(null);

  const { data: equipment, isLoading } = useEquipment({
    search,
    departmentId: deptFilter === "All" ? undefined : deptFilter,
    status: statusFilter === "All" ? undefined : statusFilter
  });

  const { data: departments } = useDepartments();
  const archiveMutation = useArchiveEquipment();
  const { toast } = useToast();

  const handleArchive = async (id: number) => {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "This equipment will be moved to archives. You can restore it later.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#f59e0b",  // amber for archive
    cancelButtonColor: "#6b7280",   // gray for cancel
    confirmButtonText: "Yes, archive it!",
    cancelButtonText: "Cancel",
  });

  if (result.isConfirmed) {
    try {
      await archiveMutation.mutateAsync(id);
      
      Swal.fire({
        title: "Archived!",
        text: "The equipment has been moved to archives.",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        title: "Error",
        text: "Failed to archive equipment.",
        icon: "error",
      });
    }
  }
};

  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  return (
    <Layout
      title="Equipment Inventory"
      action={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setArchivesOpen(true)}>
            <Archive className="w-4 h-4 mr-2" />
            Archives
          </Button>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingItem(null)} className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                <Plus className="w-4 h-4 mr-2" />
                Add Equipment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>{editingItem ? "Edit Equipment" : "Add New Equipment"}</DialogTitle>
                <DialogDescription>
                  Fill in the details below to {editingItem ? "update the" : "create a new"} inventory item.
                </DialogDescription>
              </DialogHeader>
              <EquipmentForm
                equipment={editingItem}
                onClose={() => setIsFormOpen(false)}
                onViewHistory={editingItem ? () => {
                  setIsFormOpen(false);
                  setHistoryItem(editingItem);
                } : undefined}
              />
            </DialogContent>
          </Dialog>
        </div>
      }
    >
      <div className="bg-card rounded-2xl border shadow-sm p-6 space-y-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or serial number..."
              className="pl-9 bg-background/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Departments</SelectItem>
                  {departments?.map(dept => (
                    <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="In Service">In Service</SelectItem>
                <SelectItem value="Borrowed">Borrowed</SelectItem>
                <SelectItem value="Maintenance">Maintenance</SelectItem>
                <SelectItem value="Unserviceable">Unserviceable</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        <div className="rounded-xl border overflow-hidden">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Property Sticker</TableHead>
                <TableHead>Location/Room</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell>
                </TableRow>
              ) : equipment?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                    No equipment found matching your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                equipment?.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <TableCell className="font-medium">
                      <div>
                        {item.name}
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">{item.description}</p>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{item.propertySticker || "N/A"}</TableCell>
                    <TableCell className="text-xs">
                      {item.location || "N/A"}{item.room ? ` / ${item.room}` : ""}
                    </TableCell>
                    <TableCell>{item.departmentName || "General"}</TableCell>
                    <TableCell>
                      <StatusBadge status={item.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit"
                          onClick={() => handleOpenEdit(item)}
                        >
                          <Edit2 className="w-4 h-4 text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Archive"
                          onClick={() => handleArchive(item.id)}
                        >
                          <Archive className="w-4 h-4 text-amber-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Archives Modal */}
      <ArchivesModal open={archivesOpen} onClose={() => setArchivesOpen(false)} />

      {/* Maintenance History Modal */}
      {historyItem && (
        <MaintenanceHistoryModal
          equipment={historyItem}
          open={!!historyItem}
          onClose={() => setHistoryItem(null)}
        />
      )}
    </Layout>
  );
}
