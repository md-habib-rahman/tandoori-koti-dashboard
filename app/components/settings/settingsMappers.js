import {
  Truck,
  Percent,
  Calculator,
  CircleDollarSign,
  UtensilsCrossed,
  Baby,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

export const INITIAL_SETTINGS = {
  isEnableDelivery: false,
  isDeliveryFee: false,
  deliveryFee: "",
  isVat: false,
  VatAmount: "",
  isTax: false,
  taxAmount: "",
  isServiceCharge: false,
  serviceChargeAmount: "",
  lunchBuffetPrice: "",
  lunchChildPrice: "",
  luchTakewayPrice: "",
  lunchBuffetPriceWeekend: "",
};

export const CHARGES = [
  {
    key: "delivery",
    title: "Delivery Fee",
    description: "Delivery charge applied to customer delivery orders.",
    enabledField: "isDeliveryFee",
    amountField: "deliveryFee",
    unitLabel: "EUR (€)",
    placeholder: "e.g. 4.90",
    icon: Truck,
  },
  {
    key: "vat",
    title: "VAT",
    description: "Value-added tax percentage or amount applied to orders.",
    enabledField: "isVat",
    amountField: "VatAmount",
    unitLabel: "Rate / Amount",
    placeholder: "e.g. 14",
    icon: Percent,
  },
  {
    key: "tax",
    title: "Tax",
    description: "Additional tax applied to an order.",
    enabledField: "isTax",
    amountField: "taxAmount",
    unitLabel: "Rate / Amount",
    placeholder: "e.g. 0",
    icon: Calculator,
  },
  {
    key: "service",
    title: "Service Charge",
    description: "Service fee applied to an order.",
    enabledField: "isServiceCharge",
    amountField: "serviceChargeAmount",
    unitLabel: "EUR (€)",
    placeholder: "e.g. 1.50",
    icon: CircleDollarSign,
  },
];

export const BUFFET_PRICES = [
  {
    key: "weekdayAdult",
    title: "Weekday Lunch Buffet (Mon–Sat)",
    description: "Standard adult dine-in buffet price per person.",
    field: "lunchBuffetPrice",
    placeholder: "e.g. 13.90",
    icon: UtensilsCrossed,
  },
  {
    key: "weekendAdult",
    title: "Weekend Special Buffet (Sunday)",
    description: "Sunday special buffet dine-in price per person.",
    field: "lunchBuffetPriceWeekend",
    placeholder: "e.g. 16.90",
    icon: Sparkles,
  },
  {
    key: "child",
    title: "Child Lunch Buffet",
    description: "Discounted buffet price for children.",
    field: "lunchChildPrice",
    placeholder: "e.g. 8.90",
    icon: Baby,
  },
  {
    key: "takeaway",
    title: "Lunch Takeaway Box",
    description: "Takeaway lunch buffet box price.",
    field: "luchTakewayPrice",
    placeholder: "e.g. 12.50",
    icon: ShoppingBag,
  },
];

export function normalizeSettingsFromApi(data = {}) {
  return {
    isEnableDelivery: Boolean(data.isEnableDelivery),
    isDeliveryFee: Boolean(data.isDeliveryFee),
    deliveryFee: data.deliveryFee ?? "",
    isVat: Boolean(data.isVat),
    VatAmount: data.VatAmount ?? "",
    isTax: Boolean(data.isTax),
    taxAmount: data.taxAmount ?? "",
    isServiceCharge: Boolean(data.isServiceCharge),
    serviceChargeAmount: data.serviceChargeAmount ?? "",
    lunchBuffetPrice: data.lunchBuffetPrice ?? "",
    lunchChildPrice: data.lunchChildPrice ?? "",
    luchTakewayPrice: data.luchTakewayPrice ?? "",
    lunchBuffetPriceWeekend: data.lunchBuffetPriceWeekend ?? "",
  };
}

export function buildSettingsPayload(settings) {
  const toNullableFloat = (val) =>
    val === "" || val === null || val === undefined ? null : Number(val);

  return {
    isEnableDelivery: Boolean(settings.isEnableDelivery),
    isDeliveryFee: Boolean(settings.isDeliveryFee),
    deliveryFee: toNullableFloat(settings.deliveryFee),
    isVat: Boolean(settings.isVat),
    VatAmount: toNullableFloat(settings.VatAmount),
    isTax: Boolean(settings.isTax),
    taxAmount: toNullableFloat(settings.taxAmount),
    isServiceCharge: Boolean(settings.isServiceCharge),
    serviceChargeAmount: toNullableFloat(settings.serviceChargeAmount),
    lunchBuffetPrice: toNullableFloat(settings.lunchBuffetPrice),
    lunchChildPrice: toNullableFloat(settings.lunchChildPrice),
    luchTakewayPrice: toNullableFloat(settings.luchTakewayPrice),
    lunchBuffetPriceWeekend: toNullableFloat(settings.lunchBuffetPriceWeekend),
  };
}
