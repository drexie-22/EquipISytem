
import { z } from 'zod';
import { insertCourseSchema, insertEquipmentSchema, insertBorrowLogSchema, insertMaintenanceSchema, Equipment } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  dashboard: {
    summary: {
      method: 'GET' as const,
      path: '/api/dashboard/summary' as const,
      responses: {
        200: z.object({
          totalEquipment: z.number(),
          available: z.number(),
          borrowed: z.number(),
          maintenance: z.number(),
          totalDepartments: z.number(),
        }),
      },
    },
    equipmentByDept: {
      method: 'GET' as const,
      path: '/api/dashboard/equipment-by-dept' as const,
      responses: {
        200: z.array(z.object({
          departmentName: z.string(),
          count: z.number(),
        })),
      },
    },
    recentActivity: {
      method: 'GET' as const,
      path: '/api/dashboard/recent-activity' as const,
      responses: {
        200: z.array(z.any()),
      },
    },
  },
  departments: {
    list: {
      method: 'GET' as const,
      path: '/api/departments' as const,
      input: z.object({
        includeArchived: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.any()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/departments' as const,
      input: insertCourseSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/departments/:id' as const,
      input: insertCourseSchema.partial(),
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/departments/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    archive: {
      method: 'POST' as const,
      path: '/api/departments/:id/archive' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    restore: {
      method: 'POST' as const,
      path: '/api/departments/:id/restore' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
  },
  equipment: {
    list: {
      method: 'GET' as const,
      path: '/api/equipment' as const,
      input: z.object({
        departmentId: z.string().optional(),
        status: z.string().optional(),
        search: z.string().optional(),
        includeArchived: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<Equipment & { departmentName: string | null }>()),
      },
    },
    getByStatus: {
      method: 'GET' as const,
      path: '/api/equipment/status/:status' as const,
      responses: {
        200: z.array(z.custom<Equipment & { departmentName: string | null }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/equipment' as const,
      input: insertEquipmentSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/equipment/:id' as const,
      input: insertEquipmentSchema.partial(),
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/equipment/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    archive: {
      method: 'POST' as const,
      path: '/api/equipment/:id/archive' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    restore: {
      method: 'POST' as const,
      path: '/api/equipment/:id/restore' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
  },
  borrowRecords: {
    list: {
      method: 'GET' as const,
      path: '/api/borrow-records' as const,
      responses: {
        200: z.array(z.any()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/borrow-records' as const,
      input: insertBorrowLogSchema,
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
      },
    },
    return: {
      method: 'PUT' as const,
      path: '/api/borrow-records/:id/return' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
  },
  maintenance: {
    list: {
      method: 'GET' as const,
      path: '/api/maintenance' as const,
      responses: { 200: z.array(z.any()) },
    },
    listByEquipment: {
      method: 'GET' as const,
      path: '/api/maintenance/equipment/:equipmentId' as const,
      responses: { 200: z.array(z.any()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/maintenance' as const,
      input: insertMaintenanceSchema,
      responses: { 201: z.any(), 400: errorSchemas.validation },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/maintenance/:id' as const,
      input: insertMaintenanceSchema.partial(),
      responses: { 200: z.any(), 404: errorSchemas.notFound },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/maintenance/:id' as const,
      responses: { 204: z.void() },
    },
  },
  reports: {
    exportEquipment: {
      method: 'GET' as const,
      path: '/api/export/equipment' as const,
      responses: {
        200: z.any(),
      },
    },
    exportBorrowRecords: {
      method: 'GET' as const,
      path: '/api/export/borrow-records' as const,
      responses: {
        200: z.any(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// Re-export types used by hooks
export type { InsertEquipment } from './schema';
