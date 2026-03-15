import { NextResponse } from "next/server";
import { recordEvent } from "@/lib/actions/analytics";
import { createRateLimiter } from "@/lib/rate-limit/limiter";

// Best-effort in-memory limiter per runtime instance.
// TODO: Replace with shared storage (e.g. Redis/Upstash) for multi-instance scaling.
const analyticsRateLimiter = createRateLimiter({ interval: 60_000, maxRequests: 30 });

function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");

  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();

    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = headers.get("x-real-ip")?.trim();

  if (realIp) {
    return realIp;
  }

  return "unknown";
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request.headers);
    const rateLimit = analyticsRateLimiter.check(clientIp);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        },
      );
    }

    const payload = await request.json();
    const result = await recordEvent(payload, request.headers);

    if (result.success) {
      return new NextResponse(null, { status: 204 });
    }

    if (result.fieldErrors) {
      return NextResponse.json(
        { error: result.error, fieldErrors: result.fieldErrors },
        { status: 400 },
      );
    }

    return NextResponse.json({ error: result.error }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Unexpected error while processing analytics event." }, { status: 500 });
  }
}
