import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { InsertEquipment } from "@shared/schema";

export function useEquipment(filters?: { departmentId?: string; status?: string; search?: string; includeArchived?: boolean }) {
  const queryKey = [api.equipment.list.path, filters?.departmentId, filters?.status, filters?.search, filters?.includeArchived];

  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = new URL(api.equipment.list.path, window.location.origin);
      if (filters?.departmentId) url.searchParams.append("departmentId", filters.departmentId);
      if (filters?.status && filters.status !== "All") url.searchParams.append("status", filters.status);
      if (filters?.search) url.searchParams.append("search", filters.search);
      if (filters?.includeArchived) url.searchParams.append("includeArchived", "true");

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch equipment");
      return api.equipment.list.responses[200].parse(await res.json());
    },
  });
}

export function useArchivedEquipment() {
  return useQuery({
    queryKey: [api.equipment.list.path, "archived"],
    queryFn: async () => {
      const url = new URL(api.equipment.list.path, window.location.origin);
      url.searchParams.append("includeArchived", "true");
      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch equipment");
      const all = await res.json();
      return all.filter((e: any) => e.isArchived === true);
    },
  });
}

export function useCreateEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertEquipment) => {
      const res = await fetch(api.equipment.create.path, {
        method: api.equipment.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.equipment.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create equipment");
      }
      return api.equipment.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.equipment.list.path] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/equipment-by-dept'] });
    },
  });
}

export function useUpdateEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & Partial<InsertEquipment>) => {
      const url = buildUrl(api.equipment.update.path, { id });
      const res = await fetch(url, {
        method: api.equipment.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update equipment");
      return api.equipment.update.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.equipment.list.path] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/summary'] });
      queryClient.invalidateQueries({ queryKey: [api.maintenance.list.path] });
    },
  });
}

export function useDeleteEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.equipment.delete.path, { id });
      const res = await fetch(url, { method: api.equipment.delete.method });
      if (!res.ok) throw new Error("Failed to delete equipment");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.equipment.list.path] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/equipment-by-dept'] });
    },
  });
}

export function useArchiveEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.equipment.archive.path, { id });
      const res = await fetch(url, { method: api.equipment.archive.method });
      if (!res.ok) throw new Error("Failed to archive equipment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.equipment.list.path] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/equipment-by-dept'] });
    },
  });
}

export function useRestoreEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.equipment.restore.path, { id });
      const res = await fetch(url, { method: api.equipment.restore.method });
      if (!res.ok) throw new Error("Failed to restore equipment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.equipment.list.path] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/summary'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/equipment-by-dept'] });
    },
  });
}
