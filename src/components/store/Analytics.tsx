import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
  }
}

/**
 * Google Analytics 4 and Meta Pixel, loaded only when their IDs are configured
 * (VITE_GA_ID, VITE_META_PIXEL_ID). Tracks a page view on every navigation.
 */
export function Analytics() {
  const gaId = import.meta.env["VITE_GA_ID"] as string | undefined;
  const pixelId = import.meta.env["VITE_META_PIXEL_ID"] as string | undefined;
  const href = useRouterState({ select: (s) => s.location.href });

  useEffect(() => {
    if (gaId && !window.gtag) {
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", gaId, { send_page_view: false });
    }
    if (pixelId && !window.fbq) {
      const fbq = function (...args: unknown[]) {
        (fbq.queue = fbq.queue || []).push(args);
      } as NonNullable<Window["fbq"]>;
      fbq.loaded = true;
      fbq.version = "2.0";
      window.fbq = fbq;
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(s);
      window.fbq("init", pixelId);
    }
  }, [gaId, pixelId]);

  useEffect(() => {
    if (gaId) window.gtag?.("event", "page_view", { page_location: window.location.href });
    if (pixelId) window.fbq?.("track", "PageView");
  }, [href, gaId, pixelId]);

  return null;
}
