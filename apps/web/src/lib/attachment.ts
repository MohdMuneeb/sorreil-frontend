export interface AttachmentInput {
  name: string;
  contentType: string;
  dataBase64: string;
}

export async function encodeAttachment(file: File): Promise<AttachmentInput> {
  if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type) || !file.size || file.size > 3 * 1024 * 1024) {
    throw new Error("Choose a PDF, JPEG or PNG of up to 3 MiB.");
  }
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Unable to read file."));
    reader.onerror = () => reject(new Error("Unable to read file."));
    reader.readAsDataURL(file);
  });
  return { name: file.name, contentType: file.type, dataBase64: data.slice(data.indexOf(",") + 1) };
}
