import { useState } from "react";
import { Layout } from "@/components/Layout";
import { useBorrowRecords, useCreateBorrowRecord, useReturnEquipment } from "@/hooks/use-borrow-records";
import { useEquipment } from "@/hooks/use-equipment";
import { useDepartments } from "@/hooks/use-departments";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertBorrowLogSchema, type InsertBorrowLog } from "@shared/schema";
import { Plus, Check, ArrowRight, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { StatusBadge } from "@/components/StatusBadge";
import { z } from "zod";

function BorrowForm({ onClose }: { onClose: () => void }) {
  const { data: equipment } = useEquipment({ status: "In Service" });
  const { data: departments } = useDepartments();
  const createMutation = useCreateBorrowRecord();
  const { toast } = useToast();

  const formSchema = insertBorrowLogSchema.extend({
    equipmentId: z.coerce.number(),
    departmentId: z.coerce.number().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      borrowerName: "",
    }
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await createMutation.mutateAsync(data as InsertBorrowLog);
      toast({ title: "Borrowed", description: "Equipment successfully marked as borrowed." });
      onClose();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label>Equipment</Label>
        <Select onValueChange={(val) => form.setValue("equipmentId", parseInt(val))}>
          <SelectTrigger>
            <SelectValue placeholder="Select available item" />
          </SelectTrigger>
          <SelectContent>
            {equipment?.length === 0 ? (
              <div className="p-2 text-sm text-muted-foreground">No available items</div>
            ) : (
              equipment?.map((item) => (
                <SelectItem key={item.id} value={item.id.toString()}>
                  {item.name} <span className="text-muted-foreground ml-2">({item.serialNumber})</span>
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        {form.formState.errors.equipmentId && (
          <p className="text-xs text-red-500">Please select an item</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Borrower Name</Label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input {...form.register("borrowerName")} className="pl-9" placeholder="Full Name" />
        </div>
        {form.formState.errors.borrowerName && (
          <p className="text-xs text-red-500">{form.formState.errors.borrowerName.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label>Department (Optional)</Label>
        <Select onValueChange={(val) => form.setValue("departmentId", parseInt(val))}>
          <SelectTrigger>
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            {departments?.map((dept) => (
              <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DialogFooter className="mt-6">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Processing..." : "Confirm Borrow"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function BorrowRecords() {
  const { data: records, isLoading } = useBorrowRecords();
  const returnMutation = useReturnEquipment();
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleReturn = async (id: number) => {
    if (confirm("Mark this item as returned?")) {
      await returnMutation.mutateAsync(id);
      toast({ title: "Returned", description: "Equipment marked as returned." });
    }
  };

  return (
    <Layout 
      title="Borrow Records"
      action={
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-lg shadow-primary/25">
              <Plus className="w-4 h-4 mr-2" />
              Borrow Item
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Borrow Equipment</DialogTitle>
              <DialogDescription>Assign equipment to a student or faculty member.</DialogDescription>
            </DialogHeader>
            <BorrowForm onClose={() => setIsFormOpen(false)} />
          </DialogContent>
        </Dialog>
      }
    >
      <div className="bg-card rounded-2xl border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Equipment</TableHead>
              <TableHead>Borrower</TableHead>
              <TableHead>Borrowed Date</TableHead>
              <TableHead>Return Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : records?.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="h-48 text-center text-muted-foreground">No records found.</TableCell></TableRow>
            ) : (
              records?.map((record) => (
                <TableRow key={record.id} className="hover:bg-slate-50/50">
                  <TableCell className="font-medium">{record.equipmentName}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>{record.borrowerName}</span>
                      <span className="text-xs text-muted-foreground">{record.departmentName || "General"}</span>
                    </div>
                  </TableCell>
                  <TableCell>{record.borrowedDate ? format(new Date(record.borrowedDate), "MMM d, HH:mm") : "-"}</TableCell>
                  <TableCell>{record.returnDate ? format(new Date(record.returnDate), "MMM d, HH:mm") : "-"}</TableCell>
                  <TableCell><StatusBadge status={record.status} /></TableCell>
                  <TableCell className="text-right">
                    {record.status === "Borrowed" && (
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                        onClick={() => handleReturn(record.id)}
                        disabled={returnMutation.isPending}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Return
                      </Button>
                    )}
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
