import { test as base, expect } from "@playwright/test";

export const test = base;

export const unauthenticatedTest = base.extend({
  storageState: async ({}, provideStorageState) => {
    await provideStorageState({ cookies: [], origins: [] });
  },
});

export { expect };
