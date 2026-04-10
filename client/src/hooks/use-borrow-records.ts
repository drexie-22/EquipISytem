import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertBorrowLog } from "@shared/routes";

export function useBorrowRecords() {
  return useQuery({
    queryKey: [api.borrowRecords.list.path],
    queryFn: async () => {
      const res = await fetch(api.borrowRecords.list.path);
      if (!res.ok) throw new Error("Failed to fetch borrow records");
      return api.borrowRecords.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateBorrowRecord() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertBorrowLog) => {
      const res = await fetch(api.borrowRecords.create.path, {
        method: api.borrowRecords.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = api.borrowRecords.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create borrow record");
      }
      return api.borrowRecords.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.borrowRecords.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.equipment.list.path] }); // Equipment status changes
      queryClient.invalidateQueries({ queryKey: [api.dashboard.summary.path] }); // Summary changes
    },
  });
}

export function useReturnEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.borrowRecords.return.path, { id });
      const res = await fetch(url, { method: api.borrowRecords.return.method });
      if (!res.ok) throw new Error("Failed to return equipment");
      return api.borrowRecords.return.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.borrowRecords.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.equipment.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.dashboard.summary.path] });
    },
  });
}
