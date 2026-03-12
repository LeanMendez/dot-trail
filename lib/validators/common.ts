export type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string[]>;
    };

export const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "app",
  "about",
  "blog",
  "dashboard",
  "help",
  "login",
  "pricing",
  "privacy",
  "register",
  "settings",
  "support",
  "terms",
]);
