import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "endless-queue",
    compatibilityDate: "2026-09-03",
    domains: [
      // Production on endlessqueue.com, previews on <preview>.endlessqueue.com
      { hostname: "endlessqueue.com", production: true, previews: true },
    ],
  },
});
