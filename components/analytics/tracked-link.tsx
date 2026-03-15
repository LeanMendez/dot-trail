"use client";

import { type ComponentPropsWithoutRef, type MouseEvent } from "react";
import { sendAnalyticsEvent } from "@/components/analytics/send-event";

type TrackedLinkProps = Omit<ComponentPropsWithoutRef<"a">, "href"> & {
  profileId: string;
  linkId: string;
  href: string;
  enabled?: boolean;
};

export function TrackedLink({ profileId, linkId, href, enabled = true, onClick, ...props }: TrackedLinkProps) {
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (event.defaultPrevented || !enabled) {
      return;
    }

    sendAnalyticsEvent({
      profileId,
      linkId,
      type: "link_click",
      referrer: window.location.href,
    });
  }

  return <a {...props} href={href} onClick={handleClick} />;
}
