"use client";
import { useEffect, useState } from "react";

export function ServiceWorkerRegister() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  useEffect(() => {
    if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return;
    let active = true;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(reg => {
      function check() {
        if (active && reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
      }
      check();
      reg.addEventListener("updatefound", () => reg.installing?.addEventListener("statechange", check));
    }).catch(() => console.warn("Offline support unavailable"));
    return () => { active = false; };
  }, []);
  if (!waiting) return null;
  return <button className="fixed bottom-4 left-4 z-50 rounded-lg bg-sky-800 p-4 text-white" onClick={() => {
    navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
    waiting.postMessage("APPLY_UPDATE");
  }}>Update and reload</button>;
}
