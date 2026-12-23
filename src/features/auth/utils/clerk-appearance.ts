import type { Appearance } from "@clerk/ui"

export const clerkAuthAppearance: Appearance = {
  variables: {
    colorPrimary: "var(--ob-primary)",
    colorPrimaryForeground: "white",
    colorBackground: "transparent",
    colorShadow: "transparent",
    colorForeground: "var(--ob-foreground)",
    colorMutedForeground: "var(--ob-muted)",
    colorMuted: "var(--ob-field)",
    colorBorder: "var(--ob-field-border)",
    colorInput: "var(--ob-field)",
    colorInputForeground: "var(--ob-foreground)",
    colorRing: "var(--ob-focus)",
    colorNeutral: "var(--ob-foreground)",
    colorDanger: "var(--destructive)",
    colorSuccess: "var(--ob-primary)",
    borderRadius: "11px",
    fontFamily: "var(--font-sans)",
    fontSize: "13px",
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    },
  },
  elements: {
    rootBox: "w-full border-0 bg-transparent p-0 shadow-none",
    cardBox: "w-full border-0 bg-transparent p-0 shadow-none",
    card: "w-full border-0 bg-transparent p-0 shadow-none",
    logoBox: "hidden",
    logoImage: "hidden",
    main: "w-full p-0",
    form: "w-full p-0",
    headerTitle:
      "mb-[7px] text-[24px] font-bold tracking-[-0.6px] text-ob-foreground",
    headerSubtitle: "mb-[23px] text-[13px] leading-[1.55] text-ob-muted",
    formFieldInput:
      "h-11 rounded-[11px] border border-ob-field-border bg-ob-field px-[13px] text-[13px] text-ob-foreground transition-colors placeholder:text-ob-placeholder focus:border-ob-focus focus:ring-[3px] focus:ring-ob-focus-ring focus:outline-none dark:bg-ob-field",
    otpCodeFieldInput:
      "h-11 rounded-[11px] border border-ob-field-border bg-ob-field text-[15px] font-bold text-ob-foreground transition-colors focus:border-ob-focus focus:ring-[3px] focus:ring-ob-focus-ring focus:outline-none",
    otpCodeFieldInputs: "gap-2",
    formFieldLabel: "mb-[7px] text-[11px] leading-none font-bold text-ob-label",
    formFieldHintText: "text-[10px] text-ob-hint",
    formFieldErrorText: "text-[11px] text-destructive",
    formFieldInputShowPasswordButton:
      "text-ob-hint transition-colors hover:text-ob-foreground focus-visible:text-ob-foreground focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid",
    formButtonPrimary:
      "h-[46px] w-full rounded-[12px] bg-ob-primary text-[13px] font-bold text-white transition-colors hover:bg-ob-primary-hover focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-ob-primary",
    socialButtonsBlockButton:
      "h-11 w-full rounded-[11px] border border-ob-field-border bg-ob-field text-[13px] font-semibold text-ob-foreground transition-colors hover:border-ob-focus focus-visible:border-ob-focus focus-visible:ring-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid",
    socialButtonsBlockButtonText:
      "text-[13px] font-semibold text-ob-foreground",
    dividerRow: "bg-transparent",
    dividerLine: "bg-ob-field-border",
    dividerText: "text-[10px] text-ob-hint",
    footer: "mt-[18px] border-0 bg-transparent p-0 shadow-none",
    footerAction: "bg-transparent p-0",
    footerActionText: "text-[11px] text-ob-muted",
    footerActionLink:
      "font-bold text-ob-primary transition-colors hover:text-ob-primary-hover focus-visible:text-ob-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid",
    footerItem: "p-0 text-[11px] text-ob-muted",
    identityPreview:
      "rounded-[11px] border border-ob-field-border bg-ob-field text-ob-foreground",
    identityPreviewText: "text-[13px] text-ob-foreground",
    identityPreviewEditButton:
      "text-ob-primary transition-colors hover:text-ob-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid",
    formResendCodeLink:
      "text-ob-primary transition-colors hover:text-ob-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid",
    backLink:
      "text-ob-muted transition-colors hover:text-ob-foreground focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid",
    formButtonReset:
      "text-ob-primary transition-colors hover:text-ob-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-ob-focus focus-visible:outline-solid",
    alert: "border-0 bg-transparent p-0",
    alertText: "text-[11px] text-destructive",
  },
}
