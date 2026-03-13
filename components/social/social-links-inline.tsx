import { Globe, Instagram, Twitter, Youtube, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getSocialFallbackBadge,
  getSocialLabel,
  resolveSocialPlatform,
  type SocialPlatform,
} from "@/lib/social/platforms";

type SocialLinksInlineProps = {
  socialLinks: Record<string, string>;
  className?: string;
  itemClassName?: string;
  iconClassName?: string;
};

function getSocialIcon(platform: SocialPlatform): LucideIcon | null {
  if (platform === "twitter") {
    return Twitter;
  }

  if (platform === "instagram") {
    return Instagram;
  }

  if (platform === "youtube") {
    return Youtube;
  }

  if (platform === "website") {
    return Globe;
  }

  return null;
}

export function SocialLinksInline({ socialLinks, className, itemClassName, iconClassName }: SocialLinksInlineProps) {
  const entries = Object.entries(socialLinks);

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-3", className)}>
      {entries.map(([network, url]) => {
        const platform = resolveSocialPlatform(network);
        const label = getSocialLabel(network);
        const Icon = getSocialIcon(platform);

        return (
          <a
            key={network}
            href={url}
            target="_blank"
            rel="noreferrer"
            title={label}
            aria-label={label}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--muted)] text-xs font-semibold text-[var(--muted-foreground)] transition hover:border-[var(--primary)] hover:text-[var(--primary)]",
              itemClassName,
            )}
          >
            {Icon ? <Icon className={cn("h-4 w-4", iconClassName)} aria-hidden="true" /> : <span>{getSocialFallbackBadge(network)}</span>}
          </a>
        );
      })}
    </div>
  );
}
