
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { prisma } from "./db";
import { api } from "@shared/routes";
import { z } from "zod";
import { Parser } from "json2csv";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // Dashboard
  app.get(api.dashboard.summary.path, async (req, res) => {
    const summary = await storage.getDashboardSummary();
    res.json(summary);
  });

  app.get(api.dashboard.equipmentByDept.path, async (req, res) => {
    const data = await storage.getEquipmentCountByDept();
    res.json(data);
  });

  app.get(api.dashboard.recentActivity.path, async (req, res) => {
    const data = await storage.getRecentActivity();
    res.json(data);
  });

  // Departments
  app.get(api.departments.list.path, async (req, res) => {
    const data = await storage.getDepartments({
      includeArchived: req.query.includeArchived === "true"
    });
    res.json(data);
  });

  app.post(api.departments.create.path, async (req, res) => {
    try {
      const input = api.departments.create.input.parse(req.body);
      const dept = await storage.createDepartment(input);
      res.status(201).json(dept);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.departments.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updates = api.departments.update.input.parse(req.body);
      const dept = await storage.updateDepartment(id, updates);
      if (!dept) return res.status(404).json({ message: "Not found" });
      res.json(dept);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.departments.delete.path, async (req, res) => {
    await storage.deleteDepartment(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.departments.archive.path, async (req, res) => {
    const dept = await storage.archiveDepartment(Number(req.params.id));
    if (!dept) return res.status(404).json({ message: "Not found" });
    res.json(dept);
  });

  app.post(api.departments.restore.path, async (req, res) => {
    const dept = await storage.restoreDepartment(Number(req.params.id));
    if (!dept) return res.status(404).json({ message: "Not found" });
    res.json(dept);
  });

  // Equipment
  app.get(api.equipment.list.path, async (req, res) => {
    const filters = {
      departmentId: req.query.departmentId ? Number(req.query.departmentId) : undefined,
      status: req.query.status as string,
      search: req.query.search as string,
      includeArchived: req.query.includeArchived === "true",
    };
    const data = await storage.getEquipment(filters);
    res.json(data);
  });

  app.get("/api/equipment/status/:status", async (req, res) => {
    const data = await storage.getEquipmentByStatus(req.params.status);
    res.json(data);
  });

  app.post(api.equipment.create.path, async (req, res) => {
    try {
      const input = api.equipment.create.input.parse(req.body);

      if (input.propertySticker) {
        const existing = await prisma.equipment.findUnique({
          where: { propertySticker: input.propertySticker }
        });
        if (existing) {
          return res.status(400).json({ message: "Property Sticker Number must be unique" });
        }
      }

      const item = await storage.createEquipment(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.equipment.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updates = api.equipment.update.input.parse(req.body);

      // Get previous status to detect status change to Maintenance
      const previous = await prisma.equipment.findUnique({ where: { id } });

      const item = await storage.updateEquipment(id, updates);
      if (!item) return res.status(404).json({ message: "Not found" });

      // If status was manually changed to Maintenance, auto-create a maintenance log
      if (updates.status === "Maintenance" && previous?.status !== "Maintenance") {
        await prisma.maintenance.create({
          data: {
            equipmentId: id,
            issue: "unserviceable",
            status: "Ongoing",
          },
        });
      }

      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.equipment.delete.path, async (req, res) => {
    await storage.deleteEquipment(Number(req.params.id));
    res.status(204).send();
  });

  app.post(api.equipment.archive.path, async (req, res) => {
    const item = await storage.archiveEquipment(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  app.post(api.equipment.restore.path, async (req, res) => {
    const item = await storage.restoreEquipment(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  // Borrow Records
  app.get(api.borrowRecords.list.path, async (req, res) => {
    const data = await storage.getBorrowLogs();
    res.json(data);
  });

  app.post(api.borrowRecords.create.path, async (req, res) => {
    try {
      const input = api.borrowRecords.create.input.parse(req.body);
      const log = await storage.createBorrowLog(input);
      res.status(201).json(log);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.borrowRecords.return.path, async (req, res) => {
    const id = Number(req.params.id);
    const log = await storage.returnEquipment(id);
    if (!log) return res.status(404).json({ message: "Not found" });
    res.json(log);
  });

  // Maintenance
  app.get(api.maintenance.list.path, async (req, res) => {
    const data = await storage.getMaintenanceLogs();
    res.json(data);
  });

  app.get(api.maintenance.listByEquipment.path, async (req, res) => {
    const equipmentId = Number(req.params.equipmentId);
    const data = await storage.getMaintenanceByEquipment(equipmentId);
    res.json(data);
  });

  app.post(api.maintenance.create.path, async (req, res) => {
    try {
      const input = api.maintenance.create.input.parse(req.body);
      const record = await storage.createMaintenance(input);
      res.status(201).json(record);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.maintenance.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const updates = api.maintenance.update.input.parse(req.body);
      const record = await storage.updateMaintenance(id, updates);
      if (!record) return res.status(404).json({ message: "Not found" });
      res.json(record);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        console.error(err);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.maintenance.delete.path, async (req, res) => {
    await storage.deleteMaintenance(Number(req.params.id));
    res.status(204).send();
  });

  // Reports (CSV Export) with filters
  app.get(api.reports.exportEquipment.path, async (req, res) => {
    const filters: any = {};
    if (req.query.status && req.query.status !== "All") filters.status = req.query.status as string;
    if (req.query.departmentId) filters.departmentId = Number(req.query.departmentId);
    if (req.query.location) filters.search = req.query.location as string;

    let equipment = await storage.getEquipment(filters);

    // Filter by year if provided
    if (req.query.year) {
      const year = Number(req.query.year);
      equipment = equipment.filter(e => new Date(e.createdAt).getFullYear() === year);
    }
    // Filter by date range
    if (req.query.dateFrom) {
      const from = new Date(req.query.dateFrom as string);
      equipment = equipment.filter(e => new Date(e.createdAt) >= from);
    }
    if (req.query.dateTo) {
      const to = new Date(req.query.dateTo as string);
      equipment = equipment.filter(e => new Date(e.createdAt) <= to);
    }

    const parser = new Parser();
    const csv = parser.parse(equipment);
    res.header("Content-Type", "text/csv");
    res.attachment("equipment-inventory.csv");
    res.send(csv);
  });

  app.get(api.reports.exportBorrowRecords.path, async (req, res) => {
    let logs = await storage.getBorrowLogs();

    if (req.query.status && req.query.status !== "All") {
      logs = logs.filter(l => l.status === req.query.status);
    }
    if (req.query.departmentId) {
      logs = logs.filter(l => l.departmentId === Number(req.query.departmentId));
    }
    if (req.query.year) {
      const year = Number(req.query.year);
      logs = logs.filter(l => new Date(l.borrowedDate).getFullYear() === year);
    }
    if (req.query.dateFrom) {
      const from = new Date(req.query.dateFrom as string);
      logs = logs.filter(l => new Date(l.borrowedDate) >= from);
    }
    if (req.query.dateTo) {
      const to = new Date(req.query.dateTo as string);
      logs = logs.filter(l => new Date(l.borrowedDate) <= to);
    }

    const parser = new Parser();
    const csv = parser.parse(logs);
    res.header("Content-Type", "text/csv");
    res.attachment("borrow-records.csv");
    res.send(csv);
  });

  // SEED DATA
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const depts = await storage.getDepartments();
  if (depts.length === 0) {
    const defaultDepts = [
      { name: "Computer Science", type: "Academic", isArchived: false },
      { name: "Criminology", type: "Academic", isArchived: false },
      { name: "Hospitality Management", type: "Academic", isArchived: false },
      { name: "Basic Education", type: "Academic", isArchived: false },
      { name: "HMT", type: "Academic", isArchived: false },
      { name: "Student Body Organization", type: "Organization", isArchived: false },
    ];

    for (const d of defaultDepts) {
      await storage.createDepartment(d);
    }

    const createdDepts = await storage.getDepartments();
    const csDept = createdDepts.find(d => d.name === "Computer Science");

    if (csDept) {
      await storage.createEquipment({
        name: "Dell Monitor 24in",
        description: "Lab 1 Monitor",
        serialNumber: "SN12345",
        status: "In Service",
        courseId: csDept.id,
        isArchived: false,
      });
      await storage.createEquipment({
        name: "Epson Projector",
        description: "Room 101 Projector",
        serialNumber: "PJ999",
        status: "In Service",
        courseId: csDept.id,
        isArchived: false,
      });
    }
  }
}
