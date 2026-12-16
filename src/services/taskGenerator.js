/** Local task-analysis generator. Authored templates or fallback steps and visuals are suggestions, not clinical instructions. */
import { activityTemplates, fallbackEmojiRules } from "../data/activityTemplates.js";
import { createEmojiVisual } from "./imageProvider.js";
import { createId, normalizeTaskText, toDisplayLabel } from "../utils/formatters.js";

/** Find matching authored task template. */
function resolveTemplate(taskText) {
  const normalized = normalizeTaskText(taskText);
  const directMatch = Object.hasOwn(activityTemplates,normalized)?activityTemplates[normalized]:null;

  if (!directMatch) {
    return null;
  }

  if (directMatch.aliasOf) {
    return Object.hasOwn(activityTemplates,directMatch.aliasOf)?activityTemplates[directMatch.aliasOf]:null;
  }

  return directMatch;
}

/** Derive fallback visual from normalized task text. */
function guessEmoji(normalizedTaskText) {
  const tokens = normalizedTaskText.split(" ");

  const match = fallbackEmojiRules.find((rule) =>
    rule.includes.some((word) => tokens.includes(word) || normalizedTaskText.includes(word))
  );

  return match?.emoji ?? "⭐";
}

/** Construct fallback steps for unmatched task. */
function createFallbackSteps(taskText, emoji) {
  return [
    { label: `Get ready for ${taskText}`, emoji: "👀" },
    { label: `Start ${taskText}`, emoji },
    { label: "Keep going", emoji: "➡️" },
    { label: `Finish ${taskText}`, emoji: "✅" },
  ];
}

/**
 * Local task generator.
 *
 * This is shaped like an async AI call on purpose, so it can later be replaced
 * with a real backend AI endpoint without changing the React components.
 */

/** Preview the exact authored or fallback sequence without allocating IDs or writing records. */
export function previewTaskSteps(taskText){
 const normalized=normalizeTaskText(taskText);
 if(!normalized)return {kind:"empty",steps:[]};
 const template=resolveTemplate(normalized);
 const rows=template?.steps??createFallbackSteps(normalized,guessEmoji(normalized));
 return {kind:template?"template":"fallback",steps:rows.map(step=>({label:step.label,emoji:step.emoji}))};
}

/** Return generated activity; caller decides whether to add it. */
export async function generateActivityFromTask(taskText, options = {}) {
  const normalized = normalizeTaskText(taskText);

  if (!normalized) {
    throw new Error("Task text is required.");
  }

  const customStepLabels = Array.isArray(options.customSteps)
    ? options.customSteps
        .map((step) => String(step ?? "").trim())
        .filter(Boolean)
    : [];

  const template = resolveTemplate(normalized);
  const label = template?.label ?? toDisplayLabel(normalized);
  const emoji = template?.emoji ?? guessEmoji(normalized);
  const templateSteps = previewTaskSteps(normalized).steps;
  const steps =
    customStepLabels.length > 0
      ? customStepLabels.map((stepLabel, index) => ({
          label: stepLabel,
          emoji:
            (options.preserveSuggestedVisuals===true?templateSteps.find(row=>normalizeTaskText(row.label)===normalizeTaskText(stepLabel))?.emoji:null)??(index === customStepLabels.length - 1
              ? "✅"
              : guessEmoji(normalizeTaskText(stepLabel))),
        }))
      : templateSteps;
  const summary =
    customStepLabels.length > 0
      ? `Complete ${normalized} using student-created steps.`
      : template?.summary ?? `Complete ${normalized} using simple steps.`;

  return {
    id: createId("activity"),
    label,
    sourceText: normalized,
    summary,
    visual: createEmojiVisual(emoji, `${label} visual`),
    completed: false,
    steps: steps.map((step) => ({
      id: createId("step"),
      label: step.label,
      visual: createEmojiVisual(step.emoji, `${step.label} visual`),
      completed: false,
    })),
  };
}

/** Local discoverability for authored tasks. Never infers a procedure from partial text.
 * Returns canonical task names, preserving the exact generator's fallback behavior. */
export function suggestedTaskNames(text,limit=4){
 const query=normalizeTaskText(String(text??"")).trim();
 if(!query)return [];
 const tokens=query.split(/\s+/).filter(Boolean);
 const seen=new Set(),result=[];
 for(const [key,row] of Object.entries(activityTemplates)){
  const canonical=row.aliasOf??key;
  if(seen.has(canonical)||!tokens.every(token=>key.split(" ").some(word=>word.startsWith(token))))continue;
  if(!Object.hasOwn(activityTemplates,canonical))continue;
  seen.add(canonical);
  result.push({taskText:canonical,label:activityTemplates[canonical].label,emoji:activityTemplates[canonical].emoji});
 }
 return result.slice(0,Math.max(0,Math.min(8,Number.isInteger(limit)?limit:4)));
}

/** A small picture-first starter library, not a new permission or saved activity.
 * Every item resolves through the same exact authored template generator. */
export function memberStarterTasks(reduced=false){
 const keys=["brush teeth","wash hands","get dressed","make a snack","pack backpack","prepare my communication device"];
 return keys.slice(0,reduced===true?2:6).map(taskText=>{
  const template=resolveTemplate(taskText);
  return {taskText,emoji:template.emoji};
 });
}
