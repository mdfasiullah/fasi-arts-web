export type CurrencyCode = "INR" | "USD";

export function formatPrice(amount: number, currency: CurrencyCode): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getArtworkPrice(
  artwork: { priceInr: number; priceUsd: number },
  currency: CurrencyCode
): number {
  return currency === "USD" ? artwork.priceUsd : artwork.priceInr;
}

export function getPrintPrice(
  printSize: { priceInr: number; priceUsd: number },
  currency: CurrencyCode
): number {
  return currency === "USD" ? printSize.priceUsd : printSize.priceInr;
}

// Lowest print price across active sizes — used for "From ₹X" card labels.
export function getLowestPrintPrice(
  printSizes: Array<{ priceInr: number; priceUsd: number }>,
  currency: CurrencyCode
): number {
  if (printSizes.length === 0) return 0;
  const prices = printSizes.map((p) =>
    currency === "USD" ? p.priceUsd : p.priceInr
  );
  return Math.min(...prices);
}
