import { defineConfig } from "@playwright/test";
const PORT = Number(process.env.PORT ?? 3030);
export default defineConfig({
  testDir: "e2e",
  timeout: 60000,
  use: { baseURL: `http://localhost:${PORT}`, launchOptions: { executablePath: process.env.CHROME || undefined }, trace: "off" },
  webServer: { command: `npx next start -p ${PORT}`, port: PORT, reuseExistingServer: true },
  projects: [{ name: "phone", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }, { name: "desktop", use: { viewport: { width: 1440, height: 900 } } }],
});
