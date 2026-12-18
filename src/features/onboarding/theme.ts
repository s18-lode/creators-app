import type { ThemeColor, ThemeFont } from "@/types/domain";

export const THEME_COLORS: { value: ThemeColor; label: string; hex: string }[] = [
  { value: "purple", label: "Purple", hex: "#5b3df5" },
  { value: "black", label: "Black", hex: "#18171d" },
  { value: "orange", label: "Orange", hex: "#f26b1d" },
  { value: "red", label: "Red", hex: "#e5484d" },
];

// Poppins, DM Sans and Urbanist are only loaded on the onboarding routes.
export const THEME_FONTS: { value: ThemeFont; label: string; family: string }[] = [
  { value: "inter", label: "Inter", family: '"Inter Variable", sans-serif' },
  { value: "poppins", label: "Poppins", family: '"Poppins", sans-serif' },
  { value: "dm-sans", label: "DM Sans", family: '"DM Sans Variable", sans-serif' },
  { value: "urbanist", label: "Urbanist", family: '"Urbanist Variable", sans-serif' },
];

export const themeColorHex = (color: ThemeColor) =>
  THEME_COLORS.find((c) => c.value === color)!.hex;
export const themeFontFamily = (font: ThemeFont) =>
  THEME_FONTS.find((f) => f.value === font)!.family;
