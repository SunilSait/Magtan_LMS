import { createClient } from "@supabase/supabase-js";
import { QueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { create } from "zustand";
import type { Snapshot } from "../types";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const local = !url && !key && import.meta.env.DEV;
export const supa = url && key ? createClient(url, key) : null;
export const cache = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 30000 } },
});
export const useNotice = create<{ message: string }>()(() => ({ message: "" }));
let timer = 0;
export function notify(message: string) {
  useNotice.setState({ message });
  clearTimeout(timer);
  timer = window.setTimeout(() => useNotice.setState({ message: "" }), 4500);
}
export async function rpc<T = unknown>(
  action: string,
  p: object = {},
): Promise<T> {
  if (local) {
    const res = await fetch("/__demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        p,
        actor: sessionStorage.getItem("demo"),
      }),
    });
    if (!res.headers.get("content-type")?.includes("json"))
      throw Error("Start the local development server.");
    const out = await res.json();
    if (!res.ok) throw Error(out.error);
    return out;
  }
  if (!url && !key && !local && action === "snapshot") {
    const r = await fetch("/demo.json");
    return r.json();
  }
  if (!supa)
    throw Error(
      "Configure the public Supabase project URL and publishable key before building.",
    );
  const { data, error } = await supa.rpc("lms", { action, p });
  if (error)
    throw Error(
      error.code === "P0001"
        ? error.message
        : "Request failed. Check your permissions and try again.",
    );
  return data;
}
export async function edge<T>(fn: string, body: Record<string, unknown>) {
  if (!supa)
    throw Error("Local demo: " + fn + " requires a configured provider.");
  const { data, error } = await supa.functions.invoke<T>("gateway/" + fn, {
    body,
  });
  if (error || !data)
    throw Error("Provider unavailable or permission denied. Please try again.");
  return data;
}
export const refresh = () =>
  cache.invalidateQueries({ queryKey: ["snapshot"] });
export async function act(action: string, p: object = {}, message = "Saved") {
  try {
    await rpc(action, p);
    await refresh();
    if (message) notify(message);
    return true;
  } catch (e) {
    notify((e as Error).message);
    return false;
  }
}
export const useData = () =>
  useSuspenseQuery({
    queryKey: ["snapshot"],
    queryFn: () => rpc<Snapshot>("snapshot"),
  }).data;
export async function logout() {
  if (supa) await supa.auth.signOut();
  sessionStorage.removeItem("demo");
  location.assign("/");
}
