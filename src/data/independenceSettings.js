/** Defaults and normalization for member schedule independence preferences. UI capabilities do not imply consent or replace staff authorization. */
export const defaultIndependenceSettings = {
  studentCanBuildSchedule: true,
  studentCanReorderSchedule: true,
  studentCanRemoveActivities: true,
  studentCanAddCustomActivities: true,
  studentCanClearSchedule: false,
};

export function getIndependenceSettings(profile) {
  return {
    ...defaultIndependenceSettings,
    ...(profile?.independenceSettings ?? {}),
  };
}
