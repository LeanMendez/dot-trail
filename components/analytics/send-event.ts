"use client";

type AnalyticsEventPayload = {
  profileId: string;
  type: "page_view" | "link_click";
  linkId?: string;
  referrer?: string;
};

const ANALYTICS_ENDPOINT = "/api/analytics";

export function sendAnalyticsEvent(payload: AnalyticsEventPayload) {
  const body = JSON.stringify(payload);

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([body], { type: "application/json" });
    const queued = navigator.sendBeacon(ANALYTICS_ENDPOINT, blob);

    if (queued) {
      return;
    }
  }

  void fetch(ANALYTICS_ENDPOINT, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body,
    keepalive: true,
  });
}
