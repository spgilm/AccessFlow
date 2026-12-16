/** Fixed optional communication repair vocabulary. Choices are member messages,
 * not assessments or instructions to staff. Existing IDs and ordering stay stable.
 */
export const repairMessages = Object.freeze([
  { id: "not-mean", label: "That is not what I meant", emoji: "↩️", icon: "repeat" },
  { id: "try-again", label: "Try again", emoji: "🔁", icon: "repeat" },
  { id: "ask-yes-no", label: "Ask me yes/no", emoji: "✅", icon: "check" },
  { id: "give-choices", label: "Give me choices", emoji: "🧩", icon: "comment" },
  { id: "different-word", label: "I need a different word", emoji: "💬", icon: "comment" },
  { id: "dont-know", label: "I don't know how to say it", emoji: "❓", icon: "question" },
  { id: "wait", label: "Wait", emoji: "✋", icon: "clock" },
  { id: "show-me", label: "Show me", emoji: "👀", icon: "eye" },
  { id: "time-to-answer", label: "Give me time to answer", emoji: "⏳", icon: "clock" },
  { id: "slower-please", label: "Speak more slowly", emoji: "🐢", icon: "comment" },
  { id: "write-it", label: "Write it down for me", emoji: "📝", icon: "comment" },
  { id: "use-pictures", label: "Use pictures", emoji: "🖼️", icon: "eye" },
].map(Object.freeze));
