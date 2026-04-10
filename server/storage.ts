
import { prisma } from "./db";
import {
  type InsertCourse, type InsertEquipment, type InsertBorrowLog, type InsertMaintenance,
  type DashboardSummary, type EquipmentCountByDept
} from "@shared/schema";

export interface IStorage {
  getDashboardSummary(): Promise<DashboardSummary>;
  getEquipmentCountByDept(): Promise<EquipmentCountByDept[]>;
  getRecentActivity(): Promise<any[]>;

  getDepartments(filters?: { includeArchived?: boolean }): Promise<any[]>;
  getDepartment(id: number): Promise<any>;
  createDepartment(course: InsertCourse): Promise<any>;
  updateDepartment(id: number, updates: Partial<InsertCourse>): Promise<any>;
  deleteDepartment(id: number): Promise<void>;
  archiveDepartment(id: number): Promise<any>;
  restoreDepartment(id: number): Promise<any>;

  getEquipment(filters?: { departmentId?: number; status?: string; search?: string; includeArchived?: boolean }): Promise<any[]>;
  getEquipmentById(id: number): Promise<any>;
  createEquipment(data: InsertEquipment): Promise<any>;
  updateEquipment(id: number, updates: Partial<InsertEquipment>): Promise<any>;
  deleteEquipment(id: number): Promise<void>;
  archiveEquipment(id: number): Promise<any>;
  restoreEquipment(id: number): Promise<any>;

  getBorrowLogs(): Promise<any[]>;
  createBorrowLog(data: InsertBorrowLog): Promise<any>;
  returnEquipment(logId: number): Promise<any>;

  getMaintenanceLogs(): Promise<any[]>;
  getMaintenanceByEquipment(equipmentId: number): Promise<any[]>;
  createMaintenance(data: InsertMaintenance): Promise<any>;
  updateMaintenance(id: number, updates: Partial<InsertMaintenance>): Promise<any>;
  deleteMaintenance(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDashboardSummary(): Promise<DashboardSummary> {
    const totalEquipment = await prisma.equipment.count({ where: { isArchived: false } });
    const available = await prisma.equipment.count({ where: { status: "In Service", isArchived: false } });
    const borrowed = await prisma.equipment.count({ where: { status: "Borrowed", isArchived: false } });
    const maintenance = await prisma.equipment.count({ where: { status: "Maintenance", isArchived: false } });
    const totalDepartments = await prisma.course.count({ where: { isArchived: false } });

    return { totalEquipment, available, borrowed, maintenance, totalDepartments };
  }

  async getEquipmentCountByDept(): Promise<EquipmentCountByDept[]> {
    const courses = await prisma.course.findMany({
      where: { isArchived: false },
      include: {
        _count: {
          select: { equipment: { where: { isArchived: false } } }
        }
      }
    });
    return courses.map(c => ({ departmentName: c.name, count: c._count.equipment }));
  }

  async getRecentActivity(): Promise<any[]> {
    return await prisma.equipment.findMany({
      where: { isArchived: false },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
  }

  async getDepartments(filters?: { includeArchived?: boolean }): Promise<any[]> {
    const courses = await prisma.course.findMany({
      where: filters?.includeArchived ? {} : { isArchived: false },
      include: {
        _count: {
          select: { equipment: { where: { isArchived: false } } }
        }
      }
    });
    return courses.map(c => ({ ...c, equipmentCount: c._count.equipment }));
  }

  async getDepartment(id: number): Promise<any> {
    return await prisma.course.findUnique({ where: { id } });
  }

  async createDepartment(course: InsertCourse): Promise<any> {
    return await prisma.course.create({ data: course });
  }

  async updateDepartment(id: number, updates: Partial<InsertCourse>): Promise<any> {
    return await prisma.course.update({ where: { id }, data: updates });
  }

  async deleteDepartment(id: number): Promise<void> {
    await prisma.course.delete({ where: { id } });
  }

  async archiveDepartment(id: number): Promise<any> {
    return await prisma.course.update({ where: { id }, data: { isArchived: true } });
  }

  async restoreDepartment(id: number): Promise<any> {
    return await prisma.course.update({ where: { id }, data: { isArchived: false } });
  }

  async getEquipment(filters?: { departmentId?: number; status?: string; search?: string; includeArchived?: boolean }): Promise<any[]> {
    const where: any = {};
    if (filters?.departmentId) where.courseId = filters.departmentId;
    if (filters?.status && filters.status !== "All") where.status = filters.status;
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search } },
        { serialNumber: { contains: filters.search } },
        { propertySticker: { contains: filters.search } }
      ];
    }
    if (!filters?.includeArchived) where.isArchived = false;

    const items = await prisma.equipment.findMany({ where, include: { course: true } });
    return items.map(item => ({ ...item, departmentName: item.course?.name || null }));
  }

  async getEquipmentByStatus(status: string): Promise<any[]> {
    const items = await prisma.equipment.findMany({
      where: { status, isArchived: false },
      include: { course: true }
    });
    return items.map(item => ({ ...item, departmentName: item.course?.name || null }));
  }

  async getEquipmentById(id: number): Promise<any> {
    return await prisma.equipment.findUnique({ where: { id } });
  }

  async createEquipment(data: InsertEquipment): Promise<any> {
    return await prisma.equipment.create({ data });
  }

  async updateEquipment(id: number, updates: Partial<InsertEquipment>): Promise<any> {
    return await prisma.equipment.update({ where: { id }, data: updates });
  }

  async deleteEquipment(id: number): Promise<void> {
    await prisma.equipment.delete({ where: { id } });
  }

  async archiveEquipment(id: number): Promise<any> {
    return await prisma.equipment.update({ where: { id }, data: { isArchived: true } });
  }

  async restoreEquipment(id: number): Promise<any> {
    return await prisma.equipment.update({ where: { id }, data: { isArchived: false } });
  }

  async getBorrowLogs(): Promise<any[]> {
    const logs = await prisma.borrowLog.findMany({
      include: { equipment: true, department: true }
    });
    return logs.map(log => ({
      ...log,
      equipmentName: log.equipment.name,
      departmentName: log.department?.name || null
    }));
  }

  async createBorrowLog(data: InsertBorrowLog): Promise<any> {
    return await prisma.$transaction(async (tx) => {
      const log = await tx.borrowLog.create({ data });
      await tx.equipment.update({ where: { id: data.equipmentId }, data: { status: "Borrowed" } });
      return log;
    });
  }

  async returnEquipment(logId: number): Promise<any> {
    return await prisma.$transaction(async (tx) => {
      const log = await tx.borrowLog.update({
        where: { id: logId },
        data: { status: "Returned", returnDate: new Date() }
      });
      await tx.equipment.update({ where: { id: log.equipmentId }, data: { status: "In Service" } });
      return log;
    });
  }

  // Maintenance
  async getMaintenanceLogs(): Promise<any[]> {
    const logs = await prisma.maintenance.findMany({
      include: { equipment: { include: { course: true } } },
      orderBy: { date: 'desc' }
    });
    return logs.map(log => ({
      ...log,
      equipmentName: log.equipment.name,
      departmentName: log.equipment.course?.name || null,
    }));
  }

  async getMaintenanceByEquipment(equipmentId: number): Promise<any[]> {
    return await prisma.maintenance.findMany({
      where: { equipmentId },
      orderBy: { date: 'desc' }
    });
  }

  async createMaintenance(data: InsertMaintenance): Promise<any> {
    return await prisma.$transaction(async (tx) => {
      const record = await tx.maintenance.create({
        data: {
          equipmentId: data.equipmentId,
          issue: data.issue,
          status: data.status || "Ongoing",
          technician: data.technician,
          date: data.date ? new Date(data.date) : new Date(),
        }
      });
      await tx.equipment.update({
        where: { id: data.equipmentId },
        data: { status: "Maintenance" }
      });
      return record;
    });
  }

  async updateMaintenance(id: number, updates: Partial<InsertMaintenance>): Promise<any> {
    return await prisma.$transaction(async (tx) => {
      const record = await tx.maintenance.update({
        where: { id },
        data: {
          ...(updates.issue !== undefined && { issue: updates.issue }),
          ...(updates.status !== undefined && { status: updates.status }),
          ...(updates.technician !== undefined && { technician: updates.technician }),
          ...(updates.date !== undefined && { date: new Date(updates.date) }),
        }
      });
      // If fixed, revert equipment status to In Service
      if (updates.status === "Fixed") {
        await tx.equipment.update({
          where: { id: record.equipmentId },
          data: { status: "In Service" }
        });
      } else if (updates.status === "Ongoing") {
        await tx.equipment.update({
          where: { id: record.equipmentId },
          data: { status: "Maintenance" }
        });
      }
      return record;
    });
  }

  async deleteMaintenance(id: number): Promise<void> {
    const record = await prisma.maintenance.findUnique({ where: { id } });
    if (record) {
      await prisma.$transaction(async (tx) => {
        await tx.maintenance.delete({ where: { id } });
        // If no other ongoing maintenance for this equipment, revert status
        const ongoingCount = await tx.maintenance.count({
          where: { equipmentId: record.equipmentId, status: "Ongoing" }
        });
        if (ongoingCount === 0) {
          await tx.equipment.update({
            where: { id: record.equipmentId },
            data: { status: "In Service" }
          });
        }
      });
    }
  }
}

export const storage = new DatabaseStorage();
