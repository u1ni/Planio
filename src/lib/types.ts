export type Screen = "day" | "week" | "month" | "year" | "files" | "assistant" | "settings";

export type EntryKind = "note" | "task";

export type Entry = {
  id: number;
  date: string; // YYYY-MM-DD
  title: string;
  pinned: boolean;
  done: boolean;
  kind: EntryKind;
};

export type NewEntryPayload = {
  date: string;
  title: string;
  kind: EntryKind;
};
