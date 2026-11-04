import { hasStaffCapability, type StaffCapability } from "../authorization";
import type { McpCapability } from "./types";

const MCP_CAPABILITY_POLICY: Readonly<Record<McpCapability, readonly StaffCapability[]>> = {
  "leads:read": ["snapshot.sales"],
  "calendar:read": ["snapshot.sales", "snapshot.operations"],
  "bookings:read": ["snapshot.sales", "snapshot.operations", "snapshot.finance"],
  "tasks:read": ["snapshot.sales", "snapshot.operations", "snapshot.content"],
  "planning:read": ["snapshot.operations"],
  "leads:write": ["lead.write"],
  "bookings:write": ["booking.write"],
  "tasks:write": ["task.write"],
  "planning:write": ["portal.manage"],
  "tokens:manage": ["staff.manage"],
};

export function capabilitiesForRole(role: string): ReadonlySet<McpCapability> {
  const capabilities = (Object.keys(MCP_CAPABILITY_POLICY) as McpCapability[]).filter((capability) =>
    MCP_CAPABILITY_POLICY[capability].some((staffCapability) => hasStaffCapability(role, staffCapability)),
  );
  return new Set(capabilities);
}

export function hasCapability(
  capabilities: ReadonlySet<McpCapability>,
  required: McpCapability,
): boolean {
  return capabilities.has(required);
}
