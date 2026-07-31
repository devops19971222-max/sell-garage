import type { Appearance } from "@stripe/stripe-js";
import type { PortalTheme } from "@/lib/portal-theme";

const sharedVariables = {
  colorPrimary: "#e06b2e",
  borderRadius: "10px",
  fontFamily: "inherit",
} as const;

const lightAppearance: Appearance = {
  theme: "stripe",
  variables: {
    ...sharedVariables,
    colorText: "#161616",
    colorTextSecondary: "#525252",
    colorBackground: "#ffffff",
    colorDanger: "#b42318",
  },
};

const darkAppearance: Appearance = {
  theme: "night",
  variables: {
    ...sharedVariables,
    colorText: "#f3f1ec",
    colorTextSecondary: "#a8b0b8",
    colorBackground: "#1c2228",
    colorDanger: "#f07178",
    colorPrimaryText: "#ffffff",
  },
  rules: {
    ".Tab": {
      backgroundColor: "#151a1f",
      border: "1px solid #2d353d",
      boxShadow: "none",
    },
    ".Tab:hover": {
      backgroundColor: "#222a32",
      color: "#f3f1ec",
    },
    ".Tab--selected": {
      backgroundColor: "#1c2228",
      borderColor: "#e06b2e",
      color: "#f3f1ec",
      boxShadow: "0 0 0 1px #e06b2e",
    },
    ".TabIcon--selected": {
      color: "#e06b2e",
    },
    ".Input": {
      backgroundColor: "#151a1f",
      border: "1px solid #2d353d",
      color: "#f3f1ec",
      boxShadow: "none",
    },
    ".Input:focus": {
      borderColor: "#e06b2e",
      boxShadow: "0 0 0 1px #e06b2e",
    },
    ".Label": {
      color: "#a8b0b8",
    },
    ".Block": {
      backgroundColor: "#151a1f",
      border: "1px solid #2d353d",
      boxShadow: "none",
    },
    ".CheckboxInput": {
      backgroundColor: "#151a1f",
      borderColor: "#2d353d",
    },
    ".DropdownItem": {
      backgroundColor: "#1c2228",
      color: "#f3f1ec",
    },
    ".DropdownItem--highlight": {
      backgroundColor: "#222a32",
    },
  },
};

export function getStripePaymentAppearance(theme: PortalTheme): Appearance {
  return theme === "dark" ? darkAppearance : lightAppearance;
}
