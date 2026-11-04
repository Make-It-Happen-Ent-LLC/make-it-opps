import { defineAgent } from "eve";

export default defineAgent({
  description: "DJ YS authorized staff assistant for live CRM and reviewed operational actions.",
  tool: false,
  defaultTools: false,
  model: "openai/gpt-5.5",
});
