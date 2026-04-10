import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useDepartments, useCreateDepartment, useUpdateDepartment, useDeleteDepartment } from "@/hooks/use-departments";
import { useEquipment } from "@/hooks/use-equipment";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Plus, Building2, Edit2, Trash2, Package } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function DepartmentForm({ dept, onClose }: { dept?: any, onClose: () => void }) {
  const createMutation = useCreateDepartment();
  const updateMutation = useUpdateDepartment();
  const { toast } = useToast();

  const [name, setName] = useState(dept?.name || "");
  const [type, setType] = useState(dept?.type || "Academic");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (dept) {
        await updateMutation.mutateAsync({ id: dept.id, name, type });
        toast({ title: "Updated", description: "Department updated successfully." });
      } else {
        await createMutation.mutateAsync({ name, type });
        toast({ title: "Created", description: "New department added." });
      }
      onClose();
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label>Department Name</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Computer Science" required />
      </div>
      <div className="space-y-2">
        <Label>Type</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Academic">Academic</SelectItem>
            <SelectItem value="Organization">Organization</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter className="mt-6">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : (dept ? "Update" : "Create")}
        </Button>
      </DialogFooter>
    </form>
  );
}

function DepartmentEquipmentModal({ dept, open, onClose }: { dept: any; open: boolean; onClose: () => void }) {
  const { data: equipment, isLoading } = useEquipment({
    departmentId: open && dept ? dept.id.toString() : undefined
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            {dept?.name} — Equipment
          </DialogTitle>
          <DialogDescription>All active equipment assigned to this department.</DialogDescription>
        </DialogHeader>
        <div className="mt-2 max-h-[500px] overflow-y-auto">
          {isLoading ? (
            <p className="text-center py-8">Loading...</p>
          ) : !equipment?.length ? (
            <p className="text-center py-8 text-muted-foreground">No equipment assigned to this department.</p>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Property Sticker</TableHead>
                  <TableHead>Location / Room</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {equipment.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-medium">
                      {item.name}
                      {item.description && (
                        <p className="text-xs text-muted-foreground truncate max-w-[200px]">{item.description}</p>
                      )}
                    </TableCell>
                    <TableCell className="font-mono text-xs">{item.propertySticker || "N/A"}</TableCell>
                    <TableCell className="text-xs">
                      {item.location || "N/A"}{item.room ? ` / ${item.room}` : ""}
                    </TableCell>
                    <TableCell><StatusBadge status={item.status} /></TableCell>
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

export default function Departments() {
  const { data: departments, isLoading } = useDepartments();
  const deleteMutation = useDeleteDepartment();
  const { toast } = useToast();
  const [editingDept, setEditingDept] = useState<any>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedDept, setSelectedDept] = useState<any>(null);
  const [equipmentModalOpen, setEquipmentModalOpen] = useState(false);

  const handleDelete = async (id: number) => {
    if (confirm("Delete this department?")) {
      await deleteMutation.mutateAsync(id);
      toast({ title: "Deleted", description: "Department removed." });
    }
  };

  const handleViewEquipment = (dept: any) => {
    setSelectedDept(dept);
    setEquipmentModalOpen(true);
  };

  return (
    <Layout
      title="Departments"
      action={
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingDept(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Department
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingDept ? "Edit Department" : "Add Department"}</DialogTitle>
            </DialogHeader>
            <DepartmentForm dept={editingDept} onClose={() => setIsFormOpen(false)} />
          </DialogContent>
        </Dialog>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full text-center py-12">Loading departments...</div>
        ) : departments?.map((dept) => (
          <div key={dept.id} className="group bg-card p-6 rounded-2xl border shadow-sm hover:shadow-lg transition-all duration-300 relative">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl dark:bg-blue-900/20">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => { setEditingDept(dept); setIsFormOpen(true); }}>
                  <Edit2 className="w-4 h-4 text-slate-500" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDelete(dept.id)}>
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-1">{dept.name}</h3>
            <p className="text-sm text-muted-foreground mb-6">{dept.type}</p>

            <div className="flex items-center justify-between border-t pt-4">
              <span className="text-sm font-medium">{dept.equipmentCount} Equipment</span>
              <button
                onClick={() => handleViewEquipment(dept)}
                className="text-sm text-primary flex items-center gap-1 hover:underline"
              >
                View Inventory <Package className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <DepartmentEquipmentModal
        dept={selectedDept}
        open={equipmentModalOpen}
        onClose={() => setEquipmentModalOpen(false)}
      />
    </Layout>
  );
}
