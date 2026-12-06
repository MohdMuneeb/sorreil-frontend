"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/portal-ui/button";
import { Input } from "@/components/portal-ui/input";
import { getAdminToken } from "@/api/auth.api";
import { api, downloadAttachment } from "@/lib/api";
import type { RegisteredCustomer } from "@/types/auth";

type Note = { id: string; text: string };
type Activity = { id: string; action: string; createdAt: string };
type Document = { id: string; name: string; category: string; url: string };

export default function CustomerStaffTools({ customer, onUpdated }: { customer: RegisteredCustomer; onUpdated: () => void }) {
  const base = "/admin/customers/" + encodeURIComponent(customer.id);
  const [notes, setNotes] = useState<Note[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [link, setLink] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const token = getAdminToken();
    if (!token) return;
    Promise.all([api<Note[]>(base + "/notes", { token }), api<Activity[]>(base + "/activity", { token }),
      api<Document[]>(base + "/documents", { token })])
      .then(([notes, activity, documents]) => {
        if (active) { setNotes(notes); setActivity(activity); setDocuments(documents); }
      }).catch((failure: unknown) => { if (active) setError(failure instanceof Error ? failure.message : "Unable to load customer records."); });
    return () => { active = false; };
  }, [base, refresh]);

  async function run(action: (token: string) => Promise<void>, message: string) {
    const token = getAdminToken();
    if (!token || busy) return;
    setBusy(true); setError(""); setNotice("");
    try { await action(token); setNotice(message); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "The action failed."); }
    finally { setBusy(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>, path: string, method: string, message: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    void run(async token => {
      await api(base + path, { method, body, token });
      setRefresh(value => value + 1);
      if (path === "/profile") onUpdated();
      if (method === "POST") form.reset();
    }, message);
  }

  return <div className="grid gap-4 p-4 text-sm xl:grid-cols-2">
    {error && <p className="text-red-700 xl:col-span-2" role="alert">{error}</p>}
    {notice && <p className="text-green-800 xl:col-span-2" role="status">{notice}</p>}
    {customer.demoAccount && <section className="space-y-3 rounded-md border p-4 xl:col-span-2">
      <h2 className="font-semibold">Authorized demo account links</h2>
      <Button disabled={busy} type="button" variant="outline" onClick={() => {
        setLink("");
        void run(async token => {
          const result = await api<{ url: string }>("/admin/demo/account-link", { token, method: "POST",
            body: { email: customer.email, kind: customer.emailVerified ? "reset" : "verification" } });
          setLink(result.url);
        }, "Share the link privately with the demo participant. It expires in 30 minutes.");
      }}>{customer.emailVerified ? "Generate reset link" : "Generate verification link"}</Button>
      {link && <Input aria-label="Private one-time demo link" readOnly value={link} onFocus={event => event.currentTarget.select()} />}
    </section>}
    <form className="space-y-3 rounded-md border p-4" onSubmit={event => submit(event, "/profile", "PATCH", "Customer profile updated.")}>
      <h2 className="font-semibold">Edit customer profile</h2>
      {([["firstName", "First name", customer.firstName], ["lastName", "Last name", customer.lastName],
        ["phone", "Phone", customer.phone], ["address", "Address", [customer.addressLine1, customer.addressLine2].filter(Boolean).join(", ")],
        ["parish", "Parish", customer.parish]] as const).filter(([field, , value]) => value || !["firstName", "lastName"].includes(field))
        .map(([field, label, value]) => <label key={field} className="block space-y-1">{label}<Input name={field} defaultValue={value} /></label>)}
      <Button type="submit" disabled={busy}>Save profile</Button>
    </form>
    <form className="space-y-3 rounded-md border p-4" onSubmit={event => submit(event, "/notifications", "POST", "Notification sent.")}>
      <h2 className="font-semibold">Send customer notification</h2>
      <label className="block space-y-1">Title<Input name="title" maxLength={160} required /></label>
      <label className="block space-y-1">Message<textarea name="message" className="block w-full rounded border p-2" maxLength={3000} required /></label>
      <Button type="submit" disabled={busy}>Send notification</Button>
    </form>
    <section className="space-y-3 rounded-md border p-4">
      <h2 className="font-semibold">Staff notes</h2>
      <form className="flex gap-2" onSubmit={event => submit(event, "/notes", "POST", "Note added.")}>
        <Input name="text" aria-label="New staff note" maxLength={3000} required />
        <Button type="submit" disabled={busy}>Add</Button>
      </form>
      {notes.map(note => <form className="flex flex-wrap gap-2" key={note.id} onSubmit={event => submit(event, "/notes/" + note.id, "PATCH", "Note updated.")}>
        <Input name="text" aria-label="Staff note" defaultValue={note.text} maxLength={3000} required />
        <Button type="submit" disabled={busy} variant="outline">Save</Button>
        <Button type="button" disabled={busy} variant="outline" onClick={() => {
          if (!window.confirm("Delete this staff note?")) return;
          void run(async token => {
            await api(base + "/notes/" + note.id, { token, method: "DELETE" });
            setRefresh(value => value + 1);
          }, "Note deleted.");
        }}>Delete</Button>
      </form>)}
    </section>
    <section className="space-y-3 rounded-md border p-4">
      <h2 className="font-semibold">Account activity</h2>
      {activity.length ? <ul className="space-y-2">{activity.map(event => <li key={event.id}>{event.action} · {new Date(event.createdAt).toLocaleString()}</li>)}</ul> : <p>No activity recorded.</p>}
      <h2 className="font-semibold">Registration documents</h2>
      {documents.length ? documents.map(file => <Button key={file.id} type="button" variant="outline" disabled={busy} onClick={() =>
        void run(token => downloadAttachment(file.url, file.name, token), "Download started.")}>{file.name}</Button>) : <p>No attachments available.</p>}
    </section>
  </div>;
}
