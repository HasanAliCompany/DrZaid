import { AppData, Patient, InsertPatient } from "@shared/schema";
import { randomUUID } from "crypto";
import { getOrCreateFolder, getOrCreateDataFile, updateDataFile } from "./googleDrive";

export interface IStorage {
  getPatients(): Promise<Patient[]>;
  getPatient(id: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, updates: Partial<Patient>): Promise<Patient>;
  getSettings(): Promise<{ diagnoses: string[], drugs: string[] }>;
  addDiagnosis(name: string): Promise<string[]>;
  addDrug(name: string): Promise<string[]>;
}

export class DriveStorage implements IStorage {
  private data: AppData = { patients: [], diagnoses: [], drugs: [] };
  private folderId?: string;
  private dataFileId?: string;
  private initialized = false;

  async init() {
    if (this.initialized) return;
    try {
      this.folderId = await getOrCreateFolder();
      const fileInfo = await getOrCreateDataFile(this.folderId);
      this.dataFileId = fileInfo.id;
      this.data = fileInfo.content;
      this.initialized = true;
      console.log("DriveStorage initialized successfully with folder:", this.folderId);
    } catch (e) {
      console.error("Failed to initialize DriveStorage", e);
    }
  }

  private async persist() {
    if (this.initialized && this.dataFileId) {
      try {
        await updateDataFile(this.dataFileId, this.data);
      } catch (e) {
        console.error("Failed to persist data to drive", e);
      }
    }
  }

  async getPatients(): Promise<Patient[]> {
    await this.init();
    return this.data.patients;
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    await this.init();
    return this.data.patients.find(p => p.id === id);
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    await this.init();
    const newPatient: Patient = {
      ...patient,
      id: randomUUID(),
      files: [],
      prescriptions: []
    };
    this.data.patients.push(newPatient);
    await this.persist();
    return newPatient;
  }

  async updatePatient(id: string, updates: Partial<Patient>): Promise<Patient> {
    await this.init();
    const idx = this.data.patients.findIndex(p => p.id === id);
    if (idx === -1) throw new Error("Patient not found");
    
    this.data.patients[idx] = { ...this.data.patients[idx], ...updates };
    await this.persist();
    return this.data.patients[idx];
  }

  async getSettings(): Promise<{ diagnoses: string[], drugs: string[] }> {
    await this.init();
    return {
      diagnoses: this.data.diagnoses || [],
      drugs: this.data.drugs || []
    };
  }

  async addDiagnosis(name: string): Promise<string[]> {
    await this.init();
    if (!this.data.diagnoses) this.data.diagnoses = [];
    if (!this.data.diagnoses.includes(name)) {
      this.data.diagnoses.push(name);
      await this.persist();
    }
    return this.data.diagnoses;
  }

  async addDrug(name: string): Promise<string[]> {
    await this.init();
    if (!this.data.drugs) this.data.drugs = [];
    if (!this.data.drugs.includes(name)) {
      this.data.drugs.push(name);
      await this.persist();
    }
    return this.data.drugs;
  }
  
  getFolderId() {
    return this.folderId;
  }
}

export const storage = new DriveStorage();
