import type { Appearance } from "@clerk/ui"

export const clerkAuthAppearance: Appearance = {
  variables: {
    colorPrimary: "var(--auth-primary)",
    colorPrimaryForeground: "white",
    colorBackground: "transparent",
    colorShadow: "transparent",
    colorForeground: "var(--auth-foreground)",
    colorMutedForeground: "var(--auth-muted)",
    colorMuted: "var(--auth-field)",
    colorBorder: "var(--auth-field-border)",
    colorInput: "var(--auth-field)",
    colorInputForeground: "var(--auth-foreground)",
    colorRing: "var(--auth-focus)",
    colorNeutral: "var(--auth-ink)",
    colorDanger: "var(--destructive)",
    colorSuccess: "var(--auth-primary)",
    borderRadius: "12px",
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
    cardBox: "w-full rounded-none border-0 bg-transparent p-0 shadow-none!",
    card: "m-0 w-full gap-0 rounded-none border-0 bg-transparent p-0 text-left shadow-none",
    logoBox: "hidden",
    logoImage: "hidden",
    main: "w-full p-0",
    form: "w-full p-0",
    header: "text-left",
    headerTitle:
      "mb-[7px] text-left text-[30px] leading-[1.1] font-bold tracking-[-0.03em] text-auth-foreground",
    headerSubtitle:
      "mb-[22px] text-left text-[13px] leading-[1.55] text-auth-muted",
    formFieldInput:
      "h-10 max-h-none rounded-[12px] border border-auth-field-border bg-auth-field! px-[13px] text-[13px] text-auth-foreground shadow-none transition-colors placeholder:text-auth-placeholder focus:border-auth-focus focus:ring-[3px] focus:ring-auth-focus-ring focus:outline-none",
    otpCodeFieldInput:
      "h-10 max-h-none rounded-[12px] border border-auth-field-border bg-auth-field! text-[15px] font-bold text-auth-foreground shadow-none transition-colors outline-none focus:border-auth-focus focus:ring-[3px] focus:ring-auth-focus-ring data-[focus-within=true]:border-auth-focus data-[focus-within=true]:ring-[3px] data-[focus-within=true]:ring-auth-focus-ring",
    otpCodeFieldInputs: "gap-2",
    formFieldLabel:
      "mb-[7px] text-[11px] leading-none font-bold text-auth-label",
    formFieldHintText: "text-[10px] text-auth-hint",
    formFieldErrorText: "text-[11px] text-destructive",
    formFieldInputShowPasswordButton:
      "text-auth-hint transition-colors hover:text-auth-foreground focus-visible:text-auth-foreground focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid",
    formButtonPrimary:
      "h-[42px] w-full rounded-[12px] bg-auth-primary text-[13px] font-bold text-white shadow-auth-primary transition-colors hover:bg-auth-primary-hover focus-visible:border-transparent focus-visible:ring-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid disabled:pointer-events-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-auth-primary",
    socialButtons: "grid-cols-1",
    socialButtonsBlockButton:
      "relative h-10 w-full rounded-[12px] border border-auth-field-border bg-auth-card text-[13px] font-semibold text-auth-foreground shadow-none transition-colors hover:border-auth-focus focus-visible:border-auth-focus focus-visible:ring-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid",
    socialButtonsBlockButtonText:
      "text-[13px] font-semibold text-auth-foreground",
    dividerRow: "bg-transparent ",
    dividerLine: "bg-auth-field-border ",
    dividerText: "text-[10px] text-auth-hint ",
    footer: "mt-[18px] border-0 bg-transparent p-0 shadow-none",
    footerAction: "bg-transparent p-0 text-[11px]",
    footerActionText: "text-[11px] text-auth-muted",
    footerActionLink:
      "text-[11px] font-bold text-auth-primary transition-colors hover:text-auth-primary-hover focus-visible:text-auth-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid",
    footerItem: "border-0 bg-transparent text-[11px] text-auth-muted ",
    identityPreview:
      "rounded-[12px] border border-auth-field-border bg-auth-field text-auth-foreground",
    identityPreviewText: "text-[13px] text-auth-foreground",
    identityPreviewEditButton:
      "text-auth-primary transition-colors hover:text-auth-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid",
    formResendCodeLink:
      "text-auth-primary transition-colors hover:text-auth-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid",
    backLink:
      "text-auth-muted transition-colors hover:text-auth-foreground focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid",
    formButtonReset:
      "text-auth-primary transition-colors hover:text-auth-primary-hover focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-auth-focus focus-visible:outline-solid",
    alert: "border-0 bg-transparent p-0",
    alertText: "text-[11px] text-destructive",
    lastAuthenticationStrategyBadge:
      "absolute top-0.5 right-3 z-10 rounded-full flex items-center bg-auth-ink px-2 py-0.5 text-[9px] leading-none font-bold text-white",
  },
}
