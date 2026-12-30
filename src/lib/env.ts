export const publicConfig = {
  siteName: process.env.NEXT_PUBLIC_SITE_NAME || "Fasi Arts",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  whatsappNumber: (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919876543210").replace(/\D/g, ""),
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "hello@fasiarts.example",
  instagramHandle: process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE || "@fasiarts",
  studioCity: process.env.NEXT_PUBLIC_STUDIO_CITY || "Chennai & Worldwide Shipping",
  usdToInrRate: Number(process.env.NEXT_PUBLIC_USD_TO_INR_RATE || "84") || 84,
} as const;
