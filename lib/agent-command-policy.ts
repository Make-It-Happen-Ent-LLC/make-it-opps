import type { AdminCommand } from "../app/api/admin/command/route";
import { canRunAdminCommand } from "./authorization.ts";

type CommandType = AdminCommand["type"];
type AgentActionPolicy = "direct" | "approval";

// Explicitly classify every UI command. Unknown commands are denied rather
// than becoming callable automatically when the UI gains a new operation.
const policies: Readonly<Record<CommandType, AgentActionPolicy>> = {
  "lead.stage": "approval",
  "lead.note": "direct",
  "lead.assign": "direct",
  "event.create": "direct",
  "event.update": "approval",
  "task.create": "direct",
  "task.toggle": "direct",
  "proposal.create": "direct",
  "proposal.status": "approval",
  "booking.create": "approval",
  "booking.status": "approval",
  "payment.status": "approval",
  "payment.upsert": "approval",
  "contract.upsert": "approval",
  "portal.invite": "approval",
  "portal.revoke": "approval",
  "show.create": "approval",
  "show.update": "approval",
  "show.archive": "approval",
  "guest.checkin": "direct",
  "credential.status": "approval",
  "package.create": "approval",
  "package.update": "approval",
  "package.archive": "approval",
  "automation.retry": "approval",
  "automation.run": "approval",
  "integration.status": "approval",
  "staff.upsert": "approval",
  "staff.status": "approval",
};

export function agentCommandPolicy(role: string, commandType: string): "denied" | AgentActionPolicy {
  if (!Object.hasOwn(policies, commandType) || !canRunAdminCommand(role, commandType)) return "denied";
  return policies[commandType as CommandType];
}
