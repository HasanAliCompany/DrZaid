import { ReplitConnectors } from "@replit/connectors-sdk";

const connectors = new ReplitConnectors();

const FOLDER_NAME = "Clinic_Archive";
const DATA_FILE_NAME = "data.json";

export async function getOrCreateFolder(): Promise<string> {
  const params = new URLSearchParams();
  params.append("q", `name='${FOLDER_NAME}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
  params.append("fields", "files(id, name)");
  
  const response = await connectors.proxy("google-drive", `/drive/v3/files?${params.toString()}`, {
    method: "GET"
  });
  
  if (!response.ok) {
    throw new Error(`Failed to list folders: ${await response.text()}`);
  }
  
  const data = await response.json();
  if (data.files && data.files.length > 0) {
    return data.files[0].id;
  }
  
  const createResp = await connectors.proxy("google-drive", "/drive/v3/files", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: FOLDER_NAME,
      mimeType: "application/vnd.google-apps.folder"
    })
  });
  
  if (!createResp.ok) throw new Error(`Failed to create folder: ${await createResp.text()}`);
  return (await createResp.json()).id;
}

export async function getOrCreateDataFile(folderId: string): Promise<{ id: string, content: any }> {
  const params = new URLSearchParams();
  params.append("q", `name='${DATA_FILE_NAME}' and '${folderId}' in parents and trashed=false`);
  params.append("fields", "files(id, name)");
  
  const response = await connectors.proxy("google-drive", `/drive/v3/files?${params.toString()}`, { method: "GET" });
  const data = await response.json();
  
  if (data.files && data.files.length > 0) {
    const fileId = data.files[0].id;
    const contentResp = await connectors.proxy("google-drive", `/drive/v3/files/${fileId}?alt=media`, { method: "GET" });
    if (contentResp.ok) {
        try {
            const content = await contentResp.json();
            return { id: fileId, content };
        } catch(e) {
            console.error("Failed to parse data.json, returning empty");
            return { id: fileId, content: { patients: [], diagnoses: [], drugs: [] } };
        }
    }
  }
  
  const initialData = { patients: [], diagnoses: [], drugs: [] };
  const uploaded = await uploadPublicFile(DATA_FILE_NAME, "application/json", Buffer.from(JSON.stringify(initialData)), folderId, false);
  return { id: uploaded.id, content: initialData };
}

export async function updateDataFile(fileId: string, content: any) {
  const boundary = "-------314159265358979323846";
  const delimiter = "\r\n--" + boundary + "\r\n";
  const close_delim = "\r\n--" + boundary + "--";

  const body = delimiter +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    "{}" +
    delimiter +
    "Content-Type: application/json\r\n\r\n" +
    JSON.stringify(content) +
    close_delim;

  const response = await connectors.proxy(
    "google-drive",
    `/upload/drive/v3/files/${fileId}?uploadType=multipart`,
    {
      method: "PATCH",
      headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
      body: body
    }
  );
  if (!response.ok) console.error("Failed to update data file:", await response.text());
}

export async function getOrCreatePatientFolder(parentFolderId: string, patientId: string, patientName: string): Promise<string> {
    const folderName = `${patientName}_${patientId}`;
    const params = new URLSearchParams();
    params.append("q", `name='${folderName}' and '${parentFolderId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`);
    params.append("fields", "files(id, name)");
    
    const response = await connectors.proxy("google-drive", `/drive/v3/files?${params.toString()}`, { method: "GET" });
    const data = await response.json();
    
    if (data.files && data.files.length > 0) return data.files[0].id;
    
    const createResp = await connectors.proxy("google-drive", "/drive/v3/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: folderName,
            mimeType: "application/vnd.google-apps.folder",
            parents: [parentFolderId]
        })
    });
    return (await createResp.json()).id;
}

export async function uploadPublicFile(name: string, mimeType: string, buffer: Buffer, parentId?: string, makePublic: boolean = true) {
  const metadata: any = { name };
  if (parentId) metadata.parents = [parentId];

  const boundary = "-------314159265358979323846";
  const delimiter = "\r\n--" + boundary + "\r\n";
  const close_delim = "\r\n--" + boundary + "--";

  const metadataPart = delimiter +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata);

  const filePart = delimiter +
    `Content-Type: ${mimeType}\r\n\r\n`;

  const bodyBuffer = Buffer.concat([
    Buffer.from(metadataPart, "utf-8"),
    Buffer.from(filePart, "utf-8"),
    buffer,
    Buffer.from(close_delim, "utf-8")
  ]);

  const response = await connectors.proxy(
    "google-drive",
    "/upload/drive/v3/files?uploadType=multipart",
    {
      method: "POST",
      headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
      body: bodyBuffer
    }
  );
  
  if (!response.ok) throw new Error(`Upload failed: ${await response.text()}`);
  const data = await response.json();
  const fileId = data.id;

  if (makePublic) {
    await connectors.proxy("google-drive", `/drive/v3/files/${fileId}/permissions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "reader", type: "anyone" })
    });
  }
  
  const linkResp = await connectors.proxy("google-drive", `/drive/v3/files/${fileId}?fields=webViewLink,webContentLink`, { method: "GET" });
  const linkData = await linkResp.json();
  
  return {
      id: fileId,
      url: linkData.webViewLink || linkData.webContentLink
  };
}
