export const APP_NAME = "ZeroAudit";

export interface HealthStatus {
  status: "ok" | "degraded";
  service: string;
  timestamp: string;
}
