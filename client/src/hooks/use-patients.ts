import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertPatient, type DrugEntry } from "@shared/schema";

export function usePatients() {
  return useQuery({
    queryKey: [api.patients.list.path],
    queryFn: async () => {
      const res = await fetch(api.patients.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch patients");
      const data = await res.json();
      return api.patients.list.responses[200].parse(data);
    },
  });
}

export function usePatient(id: string) {
  return useQuery({
    queryKey: [api.patients.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.patients.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch patient");
      const data = await res.json();
      return api.patients.get.responses[200].parse(data);
    },
    enabled: !!id,
  });
}

export function useCreatePatient() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertPatient) => {
      const res = await fetch(api.patients.create.path, {
        method: api.patients.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create patient");
      const json = await res.json();
      return api.patients.create.responses[201].parse(json);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.patients.list.path] });
    },
  });
}

export function useUploadPatientFile(patientId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ file, title, notes }: { file: File; title: string; notes: string }) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title);
      formData.append("notes", notes);

      const url = buildUrl(api.patients.uploadFile.path, { id: patientId });
      const res = await fetch(url, {
        method: api.patients.uploadFile.method,
        body: formData,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to upload file");
      const data = await res.json();
      return api.patients.uploadFile.responses[201].parse(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.patients.get.path, patientId] });
    },
  });
}

export function useCreatePrescription(patientId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: { diagnosis: string; drugs: DrugEntry[] }) => {
      const url = buildUrl(api.patients.addPrescription.path, { id: patientId });
      const res = await fetch(url, {
        method: api.patients.addPrescription.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to create prescription");
      const json = await res.json();
      return api.patients.addPrescription.responses[201].parse(json);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.patients.get.path, patientId] });
    },
  });
}

export function useUploadPrescriptionImage(patientId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ prescId, imageBlob }: { prescId: string; imageBlob: Blob }) => {
      const formData = new FormData();
      formData.append("image", imageBlob, "prescription.png");

      const url = buildUrl(api.patients.uploadPrescriptionImage.path, {
        id: patientId,
        prescId,
      });
      const res = await fetch(url, {
        method: api.patients.uploadPrescriptionImage.method,
        body: formData,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to upload prescription image");
      const data = await res.json();
      return api.patients.uploadPrescriptionImage.responses[200].parse(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.patients.get.path, patientId] });
    },
  });
}
