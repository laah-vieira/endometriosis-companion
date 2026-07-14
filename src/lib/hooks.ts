import { useEffect, useState } from "react";
import { loadDB } from "./storage";

// Reactive DB hook — components re-read whenever any writer fires the event.
export function useDB() {
  const [db, setDb] = useState(loadDB);
  useEffect(() => {
    const refresh = () => setDb(loadDB());
    refresh();
    window.addEventListener("endo:db:changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("endo:db:changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return db;
}

export function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}
