import { useEffect, useSyncExternalStore } from "react";
import { pickCurrency, type DisplayCurrency } from "@/lib/display-currency";
import { getVisitorCountry } from "@/lib/geo.functions";

const KEY = "display-currency";
let current: DisplayCurrency = "INR";
let started = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function set(c: DisplayCurrency) {
  current = c;
  emit();
}

/** Display currency only; checkout always charges INR. SSR renders INR, the browser then localises. */
export function useDisplayCurrency() {
  const value = useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => current,
    () => "INR" as DisplayCurrency,
  );
  useEffect(() => {
    if (started) return;
    started = true;
    const saved = localStorage.getItem(KEY);
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    set(pickCurrency({ saved, timeZone }));
    if (saved) return;
    getVisitorCountry()
      .then(({ country }) => { if (!localStorage.getItem(KEY) && country) set(pickCurrency({ country })); })
      .catch(() => {});
  }, []);
  return {
    currency: value,
    choose: (c: DisplayCurrency) => { localStorage.setItem(KEY, c); set(c); },
  };
}
