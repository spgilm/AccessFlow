/**
 * Feature map for v40 release candidate.
 */
export const staffFeatureMap = [
  {
    group: "Student setup",
    tab: "Members", route: "students",
    features: [
      "Feature presets",
      "Profile and display settings",
      "Independence settings",
      "Transition supports",
      "Regulation plan",
      "Reinforcement settings",
      "Communication supports",
      "Self-advocacy supports",
          "AAC expansion settings",
      "Life skills supports",
          "Alternative access supports",
    ],
  },
  {
    group: "Choices and communication",
    tab: "Activities & AAC", route: "choices",
    features: [
      "Student activity choices",
      "AAC / choice board",
      "Visual library",
      "First/Then board",
      "Activity search",
    ],
  },
  {
    group: "Daily schedule",
    tab: "Schedule", route: "schedule",
    features: [
      "Schedule by date",
      "Daily templates",
      "Activity editing",
      "Step editing",
      "Print schedule",
      "Review queue",
    ],
  },
  {
    group: "Documentation",
    tab: "Daily notes", route: "notes",
    features: [
      "Daily notes",
      "Progress goals",
      "Event log",
      "Accessibility review",
    ],
  },
  {group:"Residential care",tab:"Residential care",route:"care",features:["Care observations","Member reports","Shift and bed-check planning"]},
  {group:"Forms and tracking",tab:"Forms & tracking",route:"forms",features:["Conditional forms","Designer drafts","Measurements","Timers and counters"]},
  {group:"Reports",tab:"Reports",route:"reports",features:["Weekly progress","Communication history","Goal-aware recommendations","Caregiver handoff"]},
  {group:"Staff operations",tab:"Staff assignments",route:"assignments",features:["Future and weekly assignment plans","Overlap warnings","Cancellation history"]},
  {group:"Staff learning",tab:"Training & assessments",route:"training",features:["External video links","Module authoring","Version-pinned assignments","Assessment scoring and history"]},
  {
    group: "Data and backend",
    tab: "Settings & data", route: "save",
    features: [
      "Prototype warning",
      "Supabase snapshot sync",
      "Backup import/export",
      "Data health",
      "Normalized backend readiness",
      "Compliance readiness",
      "Staff security prototype",
      "Role permissions prototype",
    ],
  },
];

export const studentFeatureMap = [
  {
    group: "Today",
    features: [
      "Current schedule",
      "First/Then",
      "Check-in",
      "Rewards",
      "Help tools",
          "Calm screen",
          "Communication repair",
          "Core words",
          "Quick phrases",
          "Feelings intensity",
          "Social scripts",
      "Communication tools",
      "Self-advocacy tools",
      "Life skills tools",
    ],
  },
  {
    group: "Choose",
    features: [
      "Guided schedule builder",
      "Approved activity choices",
    ],
  },
  {
    group: "Make",
    features: [
      "Student-created activities",
      "Custom steps",
    ],
  },
  {
    group: "Board",
    features: [
      "AAC / choice board",
      "Message strip",
      "Say message",
    ],
  },
];
