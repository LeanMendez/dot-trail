import { rm } from "node:fs/promises";

export default async function globalTeardown(): Promise<void> {
  await rm("e2e/.auth/storageState.json", { force: true });
}
