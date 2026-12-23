/** Clerk's screens in YourPlace colors and type. The roles come from app/globals.css. */
export const clerkLook = {
  variables: {
    colorPrimary: "#f94a15", colorPrimaryForeground: "#181d31", colorForeground: "#181d31", colorMutedForeground: "#4b4f60",
    colorInputForeground: "#181d31", colorBackground: "#ffffff", colorDanger: "#b63d1d", colorRing: "#181d31", colorNeutral: "#181d31",
    fontFamily: "var(--font-atkinson), sans-serif", fontSize: "1rem", borderRadius: "0.6rem",
  },
  elements: {
    cardBox: { width: "100%", maxWidth: "28rem", boxShadow: "none", border: "1px solid #dcdde0" },
    rootBox: { width: "100%" },
    headerTitle: { fontFamily: "var(--font-montserrat), sans-serif", fontSize: "1.5rem" },
    formButtonPrimary: { minHeight: "3rem", borderRadius: "999px", boxShadow: "none", backgroundImage: "none", fontFamily: "var(--font-montserrat), sans-serif", fontWeight: 600, fontSize: "1rem", "&::after": { display: "none" } },
    formFieldInput: { minHeight: "3rem", "&&": { borderWidth: "2px", borderStyle: "solid", borderColor: "#7b7d88" } },
    socialButtonsBlockButton: { minHeight: "3rem" },
    footerActionLink: { color: "#181d31", fontWeight: 600, textDecoration: "underline" },
  },
};

/** Shorter titles, because the page heading already says where you are. */
export const clerkWords = {
  signIn: { start: { title: "Log in", subtitle: "Use Google or your email address", actionText: "No account yet?", actionLink: "Create one" } },
  signUp: { start: { title: "Your details", subtitle: "Use Google or your email address", actionText: "Already have an account?", actionLink: "Log in" } },
};
