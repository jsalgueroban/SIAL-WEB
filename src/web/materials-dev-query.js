import { useCallback, useSyncExternalStore } from "react";
const subscribe = (notify) => { window.addEventListener("popstate", notify); return () => window.removeEventListener("popstate", notify); };
export function useQueryParams() {
  const query = useSyncExternalStore(subscribe, () => location.search, () => "");
  const setParams = useCallback((changes, { historyMode = "replace" } = {}) => {
    const params = new URLSearchParams(location.search);
    Object.entries(changes).forEach(([key, value]) => !value || !String(value).trim() ? params.delete(key) : params.set(key, String(value)));
    if (params.toString() === new URLSearchParams(location.search).toString()) return;
    const nextUrl = `${location.pathname}${params.size ? `?${params}` : ""}`;
    if (historyMode === "push") {
      const origin = `${location.pathname}${location.search}`;
      history.replaceState({ ...history.state, traceScroll: window.scrollY, traceFocusId: document.activeElement?.id }, "", origin);
      history.pushState({ traceOrigin: origin, traceNavigation: true }, "", nextUrl);
    } else history.replaceState({}, "", nextUrl);
    window.dispatchEvent(new PopStateEvent("popstate"));
  }, []);
  return { params: new URLSearchParams(query), setParams };
}

export function restoreTracePosition() {
  const state = history.state;
  requestAnimationFrame(() => {
    if (Number.isFinite(state?.traceScroll)) {
      if (state.traceFocusId) document.getElementById(state.traceFocusId)?.focus({ preventScroll: true });
      window.scrollTo({ top: state.traceScroll, behavior: "instant" });
    } else if (state?.traceNavigation) {
      window.scrollTo({ top: 0, behavior: "instant" });
      document.getElementById("trace-page-title")?.focus({ preventScroll: true });
    }
  });
}
