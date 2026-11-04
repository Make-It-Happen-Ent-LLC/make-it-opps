import { defineAgent } from "eve";

export default defineAgent({
  description: "DJ YS public booking concierge with availability context and approved inquiry intake.",
  tool: false,
  defaultTools: false,
  model: "openai/gpt-5.5",
});
