import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import { uploadPublicFile, getOrCreatePatientFolder } from "./googleDrive";
import { randomUUID } from "crypto";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.patients.list.path, async (req, res) => {
    try {
      const patients = await storage.getPatients();
      res.json(patients);
    } catch (e) {
      console.error(e);
      res.status(500).json({ message: "Error fetching patients" });
    }
  });

  app.post(api.patients.create.path, async (req, res) => {
    try {
      const input = api.patients.create.input.parse(req.body);
      const patient = await storage.createPatient(input);
      res.status(201).json(patient);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.get(api.patients.get.path, async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (e) {
      res.status(500).json({ message: "Internal Error" });
    }
  });

  app.post(
    api.patients.uploadFile.path,
    upload.single("file"),
    async (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ message: "No file provided" });
        }
        const patient = await storage.getPatient(req.params.id);
        if (!patient) {
          return res.status(404).json({ message: "Patient not found" });
        }

        const folderId = (storage as any).getFolderId();
        if (!folderId) {
          return res.status(500).json({ message: "Google Drive not initialized" });
        }

        const patientFolderId = await getOrCreatePatientFolder(
          folderId,
          patient.id,
          patient.name
        );

        const uploaded = await uploadPublicFile(
          req.file.originalname,
          req.file.mimetype,
          req.file.buffer,
          patientFolderId
        );

        const title = req.body.title || req.file.originalname;
        const notes = req.body.notes || "";

        const fileRecord = {
          id: uploaded.id,
          name: req.file.originalname,
          title,
          notes,
          mimeType: req.file.mimetype,
          url: uploaded.url,
        };

        await storage.updatePatient(patient.id, {
          files: [...(patient.files || []), fileRecord],
        });

        res.status(201).json(fileRecord);
      } catch (e: any) {
        console.error(e);
        res.status(500).json({ message: e.message || "Upload failed" });
      }
    }
  );

  app.post(api.patients.addPrescription.path, async (req, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }

      const input = api.patients.addPrescription.input.parse(req.body);

      const prescription = {
        id: randomUUID(),
        date: new Date().toISOString(),
        diagnosis: input.diagnosis,
        drugs: input.drugs,
      };

      await storage.updatePatient(patient.id, {
        prescriptions: [...(patient.prescriptions || []), prescription],
      });

      res.status(201).json(prescription);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join("."),
        });
      }
      console.error(err);
      res.status(500).json({ message: "Internal Error" });
    }
  });

  // Upload prescription screenshot image to Google Drive
  app.post(
    api.patients.uploadPrescriptionImage.path,
    upload.single("image"),
    async (req, res) => {
      try {
        const patient = await storage.getPatient(req.params.id);
        if (!patient) {
          return res.status(404).json({ message: "Patient not found" });
        }

        const prescId = req.params.prescId;
        const prescIdx = (patient.prescriptions || []).findIndex(
          (p) => p.id === prescId
        );
        if (prescIdx === -1) {
          return res.status(404).json({ message: "Prescription not found" });
        }

        if (!req.file) {
          return res.status(400).json({ message: "No image provided" });
        }

        const folderId = (storage as any).getFolderId();
        if (!folderId) {
          return res.status(500).json({ message: "Google Drive not initialized" });
        }

        const patientFolderId = await getOrCreatePatientFolder(
          folderId,
          patient.id,
          patient.name
        );

        const filename = `prescription_${prescId}_${Date.now()}.png`;
        const uploaded = await uploadPublicFile(
          filename,
          "image/png",
          req.file.buffer,
          patientFolderId
        );

        const updatedPrescriptions = [...(patient.prescriptions || [])];
        updatedPrescriptions[prescIdx] = {
          ...updatedPrescriptions[prescIdx],
          fileId: uploaded.id,
          url: uploaded.url,
        };

        await storage.updatePatient(patient.id, {
          prescriptions: updatedPrescriptions,
        });

        res.json({ url: uploaded.url });
      } catch (e: any) {
        console.error(e);
        res.status(500).json({ message: e.message || "Upload failed" });
      }
    }
  );

  app.get(api.settings.get.path, async (req, res) => {
    const settings = await storage.getSettings();
    res.json(settings);
  });

  app.post(api.settings.addDiagnosis.path, async (req, res) => {
    try {
      const input = api.settings.addDiagnosis.input.parse(req.body);
      const diagnoses = await storage.addDiagnosis(input.name);
      res.json(diagnoses);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.settings.addDrug.path, async (req, res) => {
    try {
      const input = api.settings.addDrug.input.parse(req.body);
      const drugs = await storage.addDrug(input.name);
      res.json(drugs);
    } catch (e) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  return httpServer;
}
