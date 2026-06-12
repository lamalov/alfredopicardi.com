export const siteMeta = {
  name: "Alfredo Picardi",
  roles: ["::Director", "::Conceptual Designer", "::Writer", "::Berlin"],
  status: ">>> Currently Meditating",
};

export const heroCopy = {
  layout: "a",
  eyebrow: "Alfredo Picardi",
  blocks: [
    {
      id: "rooms",
      lines: [
        { text: "Film, sound, light — shaped into rooms,", tone: "heavy" },
        { text: "virtual and real, for people", tone: "heavy" },
        { text: "to inhabit and feel.", tone: "heavy" },
        { text: "To make them forget what they came for.", tone: "heavy" },
      ],
    },
    {
      id: "trades",
      lines: [
        { text: "I build these rooms with architects,", tone: "heavy" },
        { text: "choreographers, designers, directors,", tone: "heavy" },
        { text: "people of many other trades.", tone: "heavy" },
      ],
    },
    {
      id: "love",
      lines: [
        { text: "That’s what I love.", tone: "heavy" },
      ],
    },
  ],
};

export const sections = [
  {
    id: "hero",
    type: "particleHero",
    enabled: true,
  },
  {
    id: "threshold",
    type: "statement",
    enabled: true,
    kicker: "01 / after the face",
    title: "The page becomes a chain of fragments, not a catalogue.",
    body: "Each section below can be moved, removed, or replaced without touching the hero. The story stays linear; the modules stay loose.",
  },
  {
    id: "work-signal",
    type: "imageStatement",
    enabled: true,
    label: "selected work / spatial media",
    title: "Images first. Explanation only where it earns its place.",
    body: "This is the slot for a portfolio piece, a moving still, a synthetic image, a quote, or a compressed note from production.",
  },
  {
    id: "ai-practice",
    type: "statement",
    enabled: true,
    kicker: "02 / machines",
    title: "AI is not a department. It is a material inside the workflow.",
    body: "The site should show that directly: generated studies, splat portraits, motion fragments, and authored language living in the same scroll.",
  },
];
