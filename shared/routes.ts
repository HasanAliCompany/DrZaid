import { z } from "zod";
import { patientSchema, drugEntrySchema } from "./schema";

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
  patients: {
    list: {
      method: "GET" as const,
      path: "/api/patients" as const,
      responses: {
        200: z.array(patientSchema),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/patients" as const,
      input: patientSchema.omit({ id: true, files: true, prescriptions: true }),
      responses: {
        201: patientSchema,
        400: errorSchemas.validation,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/patients/:id" as const,
      responses: {
        200: patientSchema,
        404: errorSchemas.notFound,
      },
    },
    uploadFile: {
      method: "POST" as const,
      path: "/api/patients/:id/files" as const,
      responses: {
        201: z.object({
          id: z.string(),
          name: z.string(),
          title: z.string().optional(),
          notes: z.string().optional(),
          mimeType: z.string(),
          url: z.string()
        }),
        404: errorSchemas.notFound,
      },
    },
    addPrescription: {
      method: "POST" as const,
      path: "/api/patients/:id/prescriptions" as const,
      input: z.object({
        diagnosis: z.string(),
        drugs: z.array(drugEntrySchema)
      }),
      responses: {
        201: z.object({
          id: z.string(),
          date: z.string(),
          diagnosis: z.string(),
          drugs: z.array(drugEntrySchema),
          fileId: z.string().optional(),
          url: z.string().optional()
        }),
        404: errorSchemas.notFound,
      }
    },
    uploadPrescriptionImage: {
      method: "POST" as const,
      path: "/api/patients/:id/prescriptions/:prescId/image" as const,
      responses: {
        200: z.object({ url: z.string() }),
        404: errorSchemas.notFound,
      }
    }
  },
  settings: {
    get: {
      method: "GET" as const,
      path: "/api/settings" as const,
      responses: {
        200: z.object({
          diagnoses: z.array(z.string()),
          drugs: z.array(z.string())
        })
      }
    },
    addDiagnosis: {
      method: "POST" as const,
      path: "/api/settings/diagnoses" as const,
      input: z.object({ name: z.string() }),
      responses: {
        200: z.array(z.string())
      }
    },
    addDrug: {
      method: "POST" as const,
      path: "/api/settings/drugs" as const,
      input: z.object({ name: z.string() }),
      responses: {
        200: z.array(z.string())
      }
    }
  }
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
