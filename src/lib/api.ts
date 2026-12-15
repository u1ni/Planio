import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import type { Entry, EntryKind, NewEntryPayload } from "./types";

export async function listEntries(date: string): Promise<Entry[]> {
  return invoke<Entry[]>("list_entries", { date });
}

export async function listPinned(): Promise<Entry[]> {
  return invoke<Entry[]>("list_pinned");
}

export async function listRange(from: string, to: string): Promise<Entry[]> {
  return invoke<Entry[]>("list_range", { from, to });
}

export async function addEntry(payload: NewEntryPayload): Promise<void> {
  await invoke("add_entry", { payload });
}

export async function toggleDone(id: number, value: boolean): Promise<void> {
  await invoke("toggle_done", { id, value });
}

export async function togglePin(id: number, value: boolean): Promise<void> {
  await invoke("toggle_pin", { id, value });
}

export async function deleteEntry(id: number): Promise<void> {
  await invoke("delete_entry", { id });
}

export async function searchEntries(query: string): Promise<Entry[]> {
  return invoke<Entry[]>("search_entries", { query });
}

/* Event bridge (ready for Rust-side emit events) */
export function onPlanioEvent<T>(event: string, handler: (payload: T) => void): Promise<UnlistenFn> {
  return listen<T>(event, (e) => handler(e.payload));
}

export type { Entry, EntryKind, NewEntryPayload };
