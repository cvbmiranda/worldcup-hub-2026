export interface GroupTheme {
  accent: string;
  textOnAccent: string;
  label: string;
}

const GROUP_THEMES: Record<string, GroupTheme> = {
  A: { accent: "#00AEEF", textOnAccent: "#06113C", label: "Ciano" },
  B: { accent: "#00B140", textOnAccent: "#06113C", label: "Verde Copa" },
  C: { accent: "#E30613", textOnAccent: "#FFFFFF", label: "Vermelho" },
  D: { accent: "#7C3AED", textOnAccent: "#FFFFFF", label: "Roxo" },
  E: { accent: "#FF5A5F", textOnAccent: "#06113C", label: "Coral" },
  F: { accent: "#1D4ED8", textOnAccent: "#FFFFFF", label: "Azul Royal" },
  G: { accent: "#F97316", textOnAccent: "#06113C", label: "Laranja" },
  H: { accent: "#9CE600", textOnAccent: "#06113C", label: "Verde Lima" },
  I: { accent: "#00AEEF", textOnAccent: "#06113C", label: "Ciano" },
  J: { accent: "#00B140", textOnAccent: "#06113C", label: "Verde Copa" },
  K: { accent: "#E30613", textOnAccent: "#FFFFFF", label: "Vermelho" },
  L: { accent: "#7C3AED", textOnAccent: "#FFFFFF", label: "Roxo" },
};

const DEFAULT_THEME: GroupTheme = {
  accent: "#1D4ED8",
  textOnAccent: "#FFFFFF",
  label: "Azul Royal",
};

export function getGroupTheme(groupName?: string | null): GroupTheme {
  if (!groupName) return DEFAULT_THEME;
  const key = groupName.trim().toUpperCase().replace("GRUPO", "").trim();
  return GROUP_THEMES[key] || DEFAULT_THEME;
}
