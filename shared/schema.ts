
import { z } from "zod";

// 1. COURSES / DEPARTMENTS
export const insertCourseSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.string().min(1, "Type is required"),
  isArchived: z.boolean().optional(),
});

// 2. EQUIPMENT
export const insertEquipmentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  serialNumber: z.string().optional(),
  propertySticker: z.string().optional(),
  status: z.string().optional(),
  courseId: z.number().optional(),
  location: z.string().optional(),
  room: z.string().optional(),
  isArchived: z.boolean().optional(),
});

// 3. BORROW LOGS
export const insertBorrowLogSchema = z.object({
  equipmentId: z.number(),
  borrowerName: z.string().min(1, "Borrower name is required"),
  departmentId: z.number().optional(),
  status: z.string().optional(),
});

// 4. MAINTENANCE
export const insertMaintenanceSchema = z.object({
  equipmentId: z.number(),
  issue: z.string().min(1, "Issue description is required"),
  status: z.string().optional().default("Ongoing"),
  technician: z.string().optional(),
  date: z.string().optional(),
});

// === TYPES ===
export type Course = {
  id: number;
  name: string;
  type: string;
  isArchived: boolean;
};
export type InsertCourse = z.infer<typeof insertCourseSchema>;

export type Equipment = {
  id: number;
  name: string;
  description: string | null;
  serialNumber: string | null;
  propertySticker: string | null;
  status: string;
  courseId: number | null;
  location: string | null;
  room: string | null;
  createdAt: Date;
  isArchived: boolean;
};
export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;

export type BorrowLog = {
  id: number;
  equipmentId: number;
  borrowerName: string;
  departmentId: number | null;
  borrowedDate: Date;
  returnDate: Date | null;
  status: string;
};
export type InsertBorrowLog = z.infer<typeof insertBorrowLogSchema>;

export type MaintenanceRecord = {
  id: number;
  equipmentId: number;
  issue: string;
  status: string;
  technician: string | null;
  date: Date;
};
export type InsertMaintenance = z.infer<typeof insertMaintenanceSchema>;

// Custom Types for API Responses
export type DashboardSummary = {
  totalEquipment: number;
  available: number;
  borrowed: number;
  maintenance: number;
  totalDepartments: number;
};

export type EquipmentCountByDept = {
  departmentName: string;
  count: number;
};

export type BorrowRecordWithDetails = BorrowLog & {
  equipmentName: string;
  departmentName: string | null;
};
