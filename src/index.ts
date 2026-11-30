import { Plugin } from "@opencode/plugin"

interface MemoryKeeperOptions {
  /** Memory pointer file the agent should keep updated. */
  file?: string
  /** Extra rules added to the reminder. An empty array disables the default rules. */
  rules?: string[]
}

const defaultRules = [
  'Multi-step task or research: before finishing your answer, update the "Checkpoint" section of the memory file: last confirmed fact, current step, next step.',
  "A new recurring environment gotcha goes to your long-term gotchas file (for example env/cases.md). Never write secrets or personal data there.",
]

/** Keep only non-empty string rules. */
function sanitize(rules: unknown): string[] {
  if (!Array.isArray(rules)) return []
  return rules.filter((rule): rule is string => typeof rule === "string" && rule.trim().length > 0)
}

/**
 * memory-keeper: injects a short mandatory reminder into every agent-loop
 * request (session hook "context") so the model keeps file-based memory
 * up to date without being asked.
 */
export default Plugin.define({
  id: "memory-keeper",
  async setup(ctx) {
    const options = (ctx.options ?? {}) as MemoryKeeperOptions
    const file = typeof options.file === "string" && options.file.trim() !== "" ? options.file.trim() : "work.md"
    const rules = options.rules === undefined ? defaultRules : sanitize(options.rules)

    const reminder = [
      "Memory discipline (mandatory):",
      `- When a task status changes, update ${file} with a targeted edit (never rewrite the whole file).`,
      ...rules.map((rule) => `- ${rule}`),
    ].join("\n")

    const registration = await ctx.session.hook("context", (event) => {
      event.system.push({ type: "text", text: reminder })
    })
    return () => registration.dispose()
  },
})
