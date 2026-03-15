"use client";

import { useEffect, useRef } from "react";
import { sendAnalyticsEvent } from "@/components/analytics/send-event";

type PageViewBeaconProps = {
  profileId: string;
  enabled?: boolean;
};

export function PageViewBeacon({ profileId, enabled = true }: PageViewBeaconProps) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (!enabled || sentRef.current) {
      return;
    }

    sentRef.current = true;
    sendAnalyticsEvent({
      profileId,
      type: "page_view",
      referrer: document.referrer || undefined,
    });
  }, [enabled, profileId]);

  return null;
}
