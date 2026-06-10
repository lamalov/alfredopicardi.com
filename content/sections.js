export const siteMeta = {
  name: "alfredopicardi",
  roles: ["director", "conceptual designer", "writer", "berlin"],
  status: "0545gmt+1. currently: meditating.",
};

export const heroCopy = {
  layout: "a",
  eyebrow: "Alfredo Picardi",
  blocks: [
    {
      id: "brand-disappears",
      lines: [
        { text: "A piece works when the audience", tone: "thin" },
        { text: "forgets a brand paid for it.", tone: "heavy" },
      ],
    },
    {
      id: "twelve-years",
      lines: [
        { text: "Twelve years of that —", tone: "thin" },
        {
          text: "spatial, cinematic, with architects, choreographers, designers, directors",
          tone: "small",
        },
      ],
    },
    {
      id: "machines",
      lines: [
        { text: "Started with brush and scissors.", tone: "heavy" },
        { text: "Now I bind creative workflows", tone: "thin" },
        { text: "to thinking machines.", tone: "heavy" },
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
