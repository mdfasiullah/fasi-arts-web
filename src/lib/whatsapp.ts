import { publicConfig } from "./env";
import { formatPrice, type CurrencyCode } from "./currency";
import type { OrderItem } from "@/db/schema";

export function buildWhatsAppUrl(message: string, phone = publicConfig.whatsappNumber): string {
  const cleanPhone = phone.replace(/\D/g, "") || publicConfig.whatsappNumber;
  const trimmed = message.slice(0, 1500);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(trimmed)}`;
}

function describeItem(item: OrderItem): string {
  if (item.variant === "print") {
    return `${item.title} (${item.catalogNumber}) — ${item.printLabel ?? "Print"} Edition`;
  }
  return `${item.title} (${item.catalogNumber}) — Original`;
}

export function formatOrderMessage(params: {
  orderRef: string;
  customerName: string;
  customerCity?: string;
  currency: CurrencyCode;
  items: OrderItem[];
  total: number;
  note?: string;
}): string {
  const lines = [
    `*${publicConfig.siteName} — New Order*`,
    `Order Ref: *${params.orderRef}*`,
    ``,
    `*Selected Works (${params.items.length}):*`,
    ...params.items.map(
      (item, idx) =>
        `${idx + 1}. ${describeItem(item)} — ${formatPrice(item.price, params.currency)}`
    ),
    ``,
    `*Estimated Total:* ${formatPrice(params.total, params.currency)} (${params.currency})`,
    `*Collector:* ${params.customerName}`,
  ];
  if (params.customerCity) lines.push(`*Location:* ${params.customerCity}`);
  if (params.note) lines.push(`*Note:* ${params.note}`);
  lines.push(``, `Please confirm availability, payment & shipping details.`);
  return lines.join("\n");
}
