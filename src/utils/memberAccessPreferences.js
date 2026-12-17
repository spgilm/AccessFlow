/** Profile display preferences. Reads tolerate older backups; writes validate the requested field. */
import { validDwellDelay } from "./dwellSelection.js";

export const scanSpeedOptions = Object.freeze([
  { value: 4000, label: "Extra slow" },
  { value: 2200, label: "Slow" },
  { value: 1500, label: "Medium" },
  { value: 900, label: "Fast" },
].map(Object.freeze));

export const partnerOptions = Object.freeze([
  { value: "unset", label: "No preference set" },
  { value: "time", label: "Give me time to answer" },
  { value: "slow", label: "Speak more slowly" },
  { value: "write", label: "Write it down" },
  { value: "pictures", label: "Use pictures" },
].map(Object.freeze));

export const additionalPartnerOptions = Object.freeze([
  ...partnerOptions.filter(option => option.value !== "unset"),
  { value: "one-step", label: "One thing at a time" },
  { value: "quiet", label: "Less noise" },
  { value: "light", label: "Less light" },
  { value: "space", label: "More space" },
].map(Object.freeze));

/**
 * Return known selections in display order without modifying the saved profile.
 * @param {object} [settings] Profile display settings.
 * @returns {string[]}
 */
export function additionalPartnerPreferences(settings) {
  const saved = settings?.additionalPartnerPreferences;
  if (!Array.isArray(saved)) return [];

  return additionalPartnerOptions
    .filter(option => saved.includes(option.value))
    .map(option => option.value);
}

/** Combine the primary preference from older profiles with additional selections. */
export function combinedPartnerPreferences(settings) {
  const primary = memberAccessPreferences(settings).communicationPartnerPreference;
  const additional = additionalPartnerPreferences(settings);
  return [...new Set([...(primary === "unset" ? [] : [primary]), ...additional])];
}

/** Return a new selection list after one checkbox changes. */
export function toggleAdditionalPartnerPreference(settings, value, checked) {
  const current = additionalPartnerPreferences(settings);
  if (!additionalPartnerOptions.some(option => option.value === value) ||
      typeof checked !== "boolean") {
    return current;
  }

  const next = checked ? [...current, value] : current.filter(item => item !== value);
  return additionalPartnerPreferences({ additionalPartnerPreferences: next });
}

/** Supply safe defaults for the original single-value preference fields. */
export function memberAccessPreferences(settings) {
  return {
    switchScanSpeed: scanSpeedOptions.some(option => option.value === settings?.switchScanSpeed)
      ? settings.switchScanSpeed : 1500,
    switchManualOnly: settings?.switchManualOnly === true,
    easyReadCommunication: settings?.easyReadCommunication === true,
    communicationPartnerPreference: partnerOptions.some(
      option => option.value === settings?.communicationPartnerPreference
    ) ? settings.communicationPartnerPreference : "unset",
  };
}

/** Restrict member-mode changes to display preferences, not staff or record fields. */
function isValidPreference(key, value) {
  switch (key) {
    case "additionalPartnerPreferences":
      return Array.isArray(value) &&
        value.length <= additionalPartnerOptions.length &&
        new Set(value).size === value.length &&
        value.every(item => additionalPartnerOptions.some(option => option.value === item));
    case "switchDwellMs":
      return validDwellDelay(value);
    case "switchScanSpeed":
      return scanSpeedOptions.some(option => option.value === value);
    case "communicationPartnerPreference":
      return partnerOptions.some(option => option.value === value);
    case "singleStepByDefault":
    case "showSpokenStepInstructions":
    case "memberLargeText":
    case "memberSpaciousLayout":
    case "switchManualOnly":
    case "easyReadCommunication":
      return typeof value === "boolean";
    default:
      return false;
  }
}

/**
 * Update one member by stable ID. Preserve untouched profile references and
 * return the original array for a no-op so React can skip unnecessary updates.
 * @param {object[]} profiles
 * @param {string} profileId
 * @param {string} key
 * @param {unknown} value
 * @returns {object[]}
 */
export function updateMemberAccessPreference(profiles, profileId, key, value) {
  if (!profileId || !isValidPreference(key, value)) return profiles;

  const nextValue = key === "additionalPartnerPreferences"
    ? additionalPartnerPreferences({ additionalPartnerPreferences: value })
    : value;
  let changed = false;

  const updated = profiles.map(profile => {
    if (profile.id !== profileId) return profile;

    const previous = profile.displaySettings?.[key];
    if (previous === value ||
        (Array.isArray(previous) && Array.isArray(nextValue) &&
          previous.length === nextValue.length &&
          previous.every((item, index) => item === nextValue[index]))) {
      return profile;
    }

    changed = true;
    return {
      ...profile,
      displaySettings: { ...profile.displaySettings, [key]: nextValue },
    };
  });

  return changed ? updated : profiles;
}
