/**
 * Clerk owns the actual OAuth/SSO flow and displays only providers enabled in
 * the Clerk Dashboard. This appearance layer does not advertise or simulate
 * Google SSO when the provider is not configured.
 */
export const djysClerkAppearance = {
  variables: {
    colorPrimary: "#ddba77",
    colorPrimaryForeground: "#151913",
    colorBackground: "#1b211b",
    colorForeground: "#f3f1e9",
    colorMutedForeground: "#b8c0b1",
    colorInput: "#131a13",
    colorInputForeground: "#f3f1e9",
    colorBorder: "#41493d",
    colorDanger: "#f08b7d",
    colorRing: "#e8c788",
    borderRadius: "12px",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none bg-transparent border-0",
    card: "w-full p-0 shadow-none bg-transparent border-0",
    header: "hidden",
    socialButtonsBlockButton: "min-h-12 rounded-xl border border-[#586150] bg-[#242d23] text-[#f3f1e9] hover:bg-[#303a2e]",
    formButtonPrimary: "min-h-12 rounded-xl font-semibold text-[#151913] bg-[#ddba77] hover:bg-[#f2d49d]",
    formFieldInput: "min-h-12 rounded-xl border border-[#505c4e] bg-[#131a13] text-[#f3f1e9]",
    footer: "bg-transparent",
    footerActionLink: "font-semibold text-[#ddba77] hover:text-[#f2d49d]",
    footerActionText: "text-[#b8c0b1]",
  },
} as const;
