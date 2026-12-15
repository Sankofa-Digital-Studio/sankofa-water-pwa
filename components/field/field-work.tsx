"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Ticket = { id: string; suburb: string; status: string; assigned_to: string | null };
type Work = { actor: string; role: string; tickets: Ticket[] };
type Evidence = { actor: string; eventId: string; ticketId: string; targetStage: number; lat: number; lng: number; accuracyM: number };

function storage<T>(action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("civic-field-v1", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("pending", { keyPath: ["actor", "ticketId"] });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("pending", "readwrite");
      const request = action(tx.objectStore("pending"));
      tx.oncomplete = () => { db.close(); resolve(request.result); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

async function loadWork(): Promise<Work> {
  const response = await fetch("/api/v1/tickets", { cache: "no-store" });
  if (!response.ok) throw Error("Sign in again to check assigned tickets.");
  const work = await response.json();
  if (!work.actor || !Array.isArray(work.tickets)) throw Error("Invalid ticket response.");
  return work;
}

export function FieldWork() {
  const [work, setWork] = useState<Work>();
  const [message, setMessage] = useState("Checking assigned tickets...");
  const [receipts, setReceipts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const syncing = useRef(false);

  const sync = useCallback(async () => {
    if (syncing.current) return;
    syncing.current = true;
    try {
      const current = await loadWork();
      setWork(current);
      const pending: Evidence[] = await storage(store => store.getAll());
      let remaining = 0;
      for (const event of pending.filter(item => item.actor === current.actor)) {
        const { actor, ...payload } = event;
        const response = await fetch("/api/v1/tickets", {
          method: payload.targetStage === 3 ? "PUT" : "PATCH",
          headers: { "Content-Type": "application/json", "X-Field-Actor": actor },
          body: JSON.stringify(payload),
        });
        const result = await response.json();
        if (!response.ok || result.eventId !== event.eventId || result.ticket?.id !== event.ticketId) {
          remaining++;
          continue;
        }
        // A second tab may already have saved the next stage. Only remove this event.
        await new Promise<void>((resolve, reject) => {
          const open = indexedDB.open("civic-field-v1", 1);
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction("pending", "readwrite");
            const store = tx.objectStore("pending");
            const key = [actor, event.ticketId];
            const read = store.get(key);
            read.onsuccess = () => { if (read.result?.eventId === event.eventId) store.delete(key); };
            tx.oncomplete = () => { db.close(); resolve(); };
            tx.onabort = () => { db.close(); reject(tx.error); };
          };
        });
        setReceipts(prev => ({ ...prev, [event.ticketId]: event.eventId }));
        setWork(prev => prev && ({ ...prev, tickets: prev.tickets.map(t => t.id === event.ticketId ? result.ticket : t) }));
      }
      setMessage(remaining ? "Evidence still pending. Check the ticket and permissions before retrying." : "Up to date");
    } catch {
      setMessage("Unable to sync. Saved reports stay on this device. Reconnect and sign in to retry.");
    } finally {
      syncing.current = false;
    }
  }, []);

  useEffect(() => {
    const initial = window.setTimeout(sync, 0);
    window.addEventListener("online", sync);
    return () => { clearTimeout(initial); window.removeEventListener("online", sync); };
  }, [sync]);

  async function record(ticketId: string, targetStage: number) {
    if (!work || busy) return;
    setBusy(true);
    setMessage("Checking your location...");
    try {
      const { coords } = await new Promise<GeolocationPosition>((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 15000 }));
      if (coords.accuracy > 15) {
        setMessage("GPS accuracy must be within 15 m. Move into the open and retry.");
        return;
      }
      const event: Evidence = { actor: work.actor, eventId: crypto.randomUUID(), ticketId, targetStage,
        lat: coords.latitude, lng: coords.longitude, accuracyM: coords.accuracy };
      await storage(store => store.add(event));
      setMessage("Saved on this device. Waiting for server confirmation.");
      if (navigator.onLine) await sync();
    } catch {
      setMessage("Could not save a new report. Check location access and sync any pending report first.");
    } finally {
      setBusy(false);
    }
  }

  const button = "min-h-12 rounded-xl bg-amber-400 px-4 py-3 font-semibold text-slate-950 disabled:opacity-60";
  return <section className="mx-auto max-w-2xl space-y-5 py-5">
    <h1 className="text-3xl font-bold">Field reports</h1>
    <p>Choose a ticket at the worksite. Your location is checked against its approved coordinates. Wait for a receipt before moving to the next stage.</p>
    <p role="status" className="text-sky-200">{message}</p>
    <button className={button} onClick={sync}>Sync now</button>
    {work?.tickets.length === 0 && <p>No assigned tickets.</p>}
    {work?.tickets.map(ticket => {
      const stage = ticket.status === "OPEN" ? 1 : ticket.status === "STAGE_1_EXCAVATED" ? 2 : ticket.status === "STAGE_2_REPAIRED" ? 3 : 0;
      const allowed = stage === 3 ? ["admin","supervisor"].includes(work.role) && ticket.assigned_to !== work.actor :
        work.role === "contractor" && ticket.assigned_to === work.actor;
      return <article key={ticket.id} className="space-y-3 break-words rounded-xl border border-slate-700 bg-slate-900 p-5">
        <h2 className="text-xl font-bold">{ticket.suburb}</h2>
        <p className="text-sm">{ticket.id}</p>
        <p>{ticket.status.replaceAll("_", " ")}</p>
        {receipts[ticket.id] && <p className="text-emerald-300">Receipt {receipts[ticket.id]}</p>}
        {stage > 0 && allowed && <button disabled={busy} className={button} onClick={() => record(ticket.id, stage)}>
          {stage === 1 ? "Record excavation" : stage === 2 ? "Record repair" : "Authorise payment"}
        </button>}
      </article>;
    })}
  </section>;
}
