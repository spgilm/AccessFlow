/** Profile action factory. Receives the current selection and state setters; commands create, select, patch or delete profiles and reset the fictional demo. App remains the owner of records. */
import { createBlankProfile, starterProfiles } from "../data/starterProfiles.js";
import { starterTemplates } from "../data/starterTemplates.js";
import { getTodayDateKey } from "../utils/documentationHelpers.js";

export function useProfileActions({
  profiles,
  selectedProfileId,
  setProfiles,
  setTemplates,
  setSelectedProfileId,
  setSelectedActivityId,
  setDocumentationDate,
  clearPortableStatuses,
  setAnnouncement,
}) {

  /** Switch selected ID and activity context; clear stale portable messages. */
function handleSelectProfile(profileId) {
    const nextProfile = profiles.find((profile) => profile.id === profileId);
    setSelectedProfileId(profileId);
    setSelectedActivityId(nextProfile?.activities?.[0]?.id ?? null);
    clearPortableStatuses();
    setAnnouncement(`${nextProfile?.name ?? "Profile"} selected.`);
  }

  /** Create a new fictional profile from the supplied name. */
function handleAddProfile(name) {
    const profile = createBlankProfile(name);

    setProfiles((currentProfiles) => [...currentProfiles, profile]);
    setSelectedProfileId(profile.id);
    setSelectedActivityId(null);
    clearPortableStatuses();
    setAnnouncement(`${profile.name} profile added.`);
  }

  /** Patch the targeted stable profile ID rather than the currently visible row. */
function handleUpdateProfile(profileId, patch) {
    setProfiles((currentProfiles) =>
      currentProfiles.map((profile) =>
        profile.id === profileId ? { ...profile, ...patch } : profile
      )
    );
  }

  /** Remove the requested profile using the existing selection and reset rules. */
function handleDeleteProfile(profileId) {
    setProfiles((currentProfiles) => {
      if (currentProfiles.length <= 1) {
        return currentProfiles;
      }

      const nextProfiles = currentProfiles.filter((profile) => profile.id !== profileId);

      if (selectedProfileId === profileId) {
        setSelectedProfileId(nextProfiles[0]?.id ?? null);
        setSelectedActivityId(nextProfiles[0]?.activities?.[0]?.id ?? null);
      }

      return nextProfiles;
    });

    clearPortableStatuses();
    setAnnouncement("Profile deleted.");
  }

  /** Restore fictional starter data through the existing reset workflow. */
function handleResetDemo() {
    setProfiles(starterProfiles);
    setTemplates(starterTemplates);
    setSelectedProfileId(starterProfiles[0]?.id ?? null);
    setSelectedActivityId(starterProfiles[0]?.activities[0]?.id ?? null);
    setDocumentationDate(getTodayDateKey());
    clearPortableStatuses();
    setAnnouncement("Demo data reset.");
  }

  return {
    handleSelectProfile,
    handleAddProfile,
    handleUpdateProfile,
    handleDeleteProfile,
    handleResetDemo,
  };
}
