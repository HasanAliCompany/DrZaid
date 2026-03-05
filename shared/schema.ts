import { z } from "zod";

export const drugEntrySchema = z.object({
  name: z.string().min(1),
  dose: z.string().optional().default(""),
  duration: z.string().optional().default("")
});

export const patientFileSchema = z.object({
  id: z.string(),
  name: z.string(),
  title: z.string().optional().default(""),
  notes: z.string().optional().default(""),
  mimeType: z.string(),
  url: z.string()
});

export const prescriptionSchema = z.object({
  id: z.string(),
  date: z.string(),
  diagnosis: z.string(),
  drugs: z.array(drugEntrySchema),
  fileId: z.string().optional(),
  url: z.string().optional()
});

export const patientSchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  phone: z.string().optional(),
  age: z.string().optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  notes: z.string().optional(),
  visitDate: z.string(),
  files: z.array(patientFileSchema).optional().default([]),
  prescriptions: z.array(prescriptionSchema).optional().default([])
});

export const appDataSchema = z.object({
  patients: z.array(patientSchema),
  diagnoses: z.array(z.string()),
  drugs: z.array(z.string())
});

export type DrugEntry = z.infer<typeof drugEntrySchema>;
export type PatientFile = z.infer<typeof patientFileSchema>;
export type Prescription = z.infer<typeof prescriptionSchema>;
export type Patient = z.infer<typeof patientSchema>;
export type AppData = z.infer<typeof appDataSchema>;

export type InsertPatient = Omit<Patient, "id" | "files" | "prescriptions">;
export type InsertPrescription = {
  diagnosis: string;
  drugs: DrugEntry[];
};
