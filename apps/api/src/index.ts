import { APP_NAME, type HealthStatus } from "@zeroaudit/shared";

export function buildHealthStatus(): HealthStatus {
  return {
    status: "ok",
    service: `${APP_NAME} API`,
    timestamp: new Date().toISOString(),
  };
}
