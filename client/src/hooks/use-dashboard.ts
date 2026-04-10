import { useQuery } from "@tanstack/react-query";
import { api, type DashboardSummary, type EquipmentCountByDept } from "@shared/routes";

export function useDashboardSummary() {
  return useQuery({
    queryKey: [api.dashboard.summary.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.summary.path);
      if (!res.ok) throw new Error("Failed to fetch dashboard summary");
      return api.dashboard.summary.responses[200].parse(await res.json());
    },
  });
}

export function useEquipmentByDept() {
  return useQuery({
    queryKey: [api.dashboard.equipmentByDept.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.equipmentByDept.path);
      if (!res.ok) throw new Error("Failed to fetch equipment stats");
      return api.dashboard.equipmentByDept.responses[200].parse(await res.json());
    },
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: [api.dashboard.recentActivity.path],
    queryFn: async () => {
      const res = await fetch(api.dashboard.recentActivity.path);
      if (!res.ok) throw new Error("Failed to fetch recent activity");
      return api.dashboard.recentActivity.responses[200].parse(await res.json());
    },
  });
}
