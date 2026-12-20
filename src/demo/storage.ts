import { useState } from "react";

const prefix = "cd-demo:";

export function readDemo<T>(key: string, initial: T): T {
  try {
    const raw = localStorage.getItem(prefix + key);
    return raw === null ? initial : JSON.parse(raw) as T;
  } catch {
    return initial;
  }
}

export function useDemoStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState(() => readDemo(key, initial));
  function save(next: T) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(next));
      setValue(next);
      return true;
    } catch {
      return false;
    }
  }
  return [value, save] as const;
}

const dateTime = new Intl.DateTimeFormat("cs-CZ", { timeZone: "Europe/Prague", dateStyle: "medium", timeStyle: "short" });
export const formatDemoDate = (iso: string) => dateTime.format(new Date(iso));
