"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/portal-ui/button";
import { Input } from "@/components/portal-ui/input";
import { getAdminToken } from "@/api/auth.api";
import { api, downloadAttachment } from "@/lib/api";
import { encodeAttachment } from "@/lib/attachment";
import type { AdminPackage } from "@/types/adminPackage";

type StoredFile = { id: string; name: string; url: string };

export default function PackageOperations({ parcel, onUpdated }: { parcel: AdminPackage; onUpdated: (parcel: AdminPackage) => void }) {
  const base = "/admin/packages/" + encodeURIComponent(parcel.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [files, setFiles] = useState<StoredFile[]>([]);
  const [notice, setNotice] = useState("");
  const [refresh, setRefresh] = useState(0);
  const staging = parcel.location !== "Transit" && parcel.status !== "Completed" && parcel.status !== "Out for Delivery";
  const handover = parcel.status === "Ready for Pickup" || parcel.status === "Out for Delivery";

  useEffect(() => {
    const token = getAdminToken();
    if (!token) return;
    let active = true;
    api<StoredFile[]>(base + "/files", { token }).then(result => { if (active) setFiles(result); },
      (failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : "Unable to load attachments."); });
    return () => { active = false; };
  }, [base, refresh]);

  async function submit(event: FormEvent<HTMLFormElement>, action: "location" | "handover") {
    event.preventDefault();
    const token = getAdminToken();
    if (!token || busy) return;
    setBusy(true); setError(""); setNotice("");
    const data = new FormData(event.currentTarget);
    try {
      let body: unknown = { storageLocation: data.get("storageLocation") };
      if (action === "handover") {
        const signature = data.get("signature");
        if (!(signature instanceof File)) throw new Error("Provide the signed handover image.");
        body = { trackingId: data.get("trackingId"), recipient: data.get("recipient"),
          signature: await encodeAttachment(signature), method: parcel.status === "Ready for Pickup" ? "pickup" : "delivery" };
      }
      const result = await api<AdminPackage>(base + "/" + action, { method: action === "location" ? "PATCH" : "POST", token, body });
      setNotice(action === "location" ? "Warehouse location saved." : "Signed handover recorded.");
      onUpdated(result);
      setRefresh(value => value + 1);
    } catch (failure) { setError(failure instanceof Error ? failure.message : "Unable to update package."); }
    finally { setBusy(false); }
  }

  return <section className="space-y-3 rounded-xl border p-4">
    <h3 className="font-semibold">Warehouse and handover</h3>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {notice && <p role="status">{notice}</p>}
    {staging && <form className="flex flex-wrap gap-2" onSubmit={event => void submit(event, "location")}>
      <Input name="storageLocation" defaultValue={parcel.storageLocation ?? ""} placeholder="Shelf or bin" aria-label="Warehouse location" maxLength={100} required />
      <Button variant="outline" type="submit" disabled={busy}>Save location</Button>
    </form>}
    {handover && <form className="space-y-2" onSubmit={event => void submit(event, "handover")}>
      <label className="block">Scan parcel tracking ID<Input name="trackingId" required /></label>
      <label className="block">Recipient<Input name="recipient" maxLength={160} required /></label>
      <label className="block">Signed handover image<Input name="signature" type="file" accept="image/png,image/jpeg" required /></label>
      <Button type="submit" disabled={busy}>Confirm {parcel.status === "Ready for Pickup" ? "pickup" : "delivery"}</Button>
    </form>}
    {files.map(file => <Button key={file.id} variant="outline" type="button" onClick={() => {
      const token = getAdminToken();
      if (token) void downloadAttachment(file.url, file.name, token).catch(() => setError("Unable to download the attachment."));
    }}>{file.name}</Button>)}
  </section>;
}
