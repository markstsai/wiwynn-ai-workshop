import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);

export async function startMockServiceWorker() {
  if (typeof window === "undefined") return;
  const useMsw =
    import.meta.env.DEV || import.meta.env.VITE_USE_MSW === "true";
  if (!useMsw) return;
  await worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: { url: "/mockServiceWorker.js" },
  });
}
