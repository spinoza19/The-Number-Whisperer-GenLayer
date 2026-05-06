// Mirrors CATEGORY_ORDER in contracts/number_whisperer.py
export const CATEGORY_ORDER = [
  "Crypto & Markets",
  "World Populations",
  "Science & Space",
  "Economy & Finance",
];

export const CAT_META = {
  "Crypto & Markets":  { icon: "₿", tone: "amber" },
  "World Populations": { icon: "◐", tone: "blue"  },
  "Science & Space":   { icon: "✦", tone: "green" },
  "Economy & Finance": { icon: "$", tone: "amber" },
};

export const categoryForWeek = (weekId) =>
  CATEGORY_ORDER[((weekId % CATEGORY_ORDER.length) + CATEGORY_ORDER.length) % CATEGORY_ORDER.length];
