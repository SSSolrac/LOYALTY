import { labelToCanonicalOrderType, labelToCanonicalPaymentMethod } from "../constants/canonical.js";

export async function validateCheckout(orderPayload) {
  const errors = {};

  if (!orderPayload.items?.length) errors.items = "Your cart is empty.";
  if (!orderPayload.customer?.name?.trim()) errors.name = "Name is required.";
  if (!orderPayload.customer?.phone?.trim()) errors.phone = "Phone number is required.";

  const orderType = labelToCanonicalOrderType(orderPayload.orderType);
  if (orderType === "delivery" && !orderPayload.customer?.address?.trim()) {
    errors.address = "Delivery address is required before payment.";
  }

  const paymentMethod = labelToCanonicalPaymentMethod(orderPayload.paymentMethod || orderPayload.payment);
  if (!["qrph", "gcash", "maribank", "bdo", "cash"].includes(paymentMethod || "")) {
    errors.paymentMethod = "Select a valid payment method.";
  }

  if (paymentMethod !== "cash") {
    if (!String(orderPayload.receiptImageUrl || "").trim()) {
      errors.receipt = "Receipt upload is required.";
    }
  }

  const missingCode = (orderPayload.items || []).some((item) => !String(item.code || "").trim());
  if (missingCode) errors.items = "Menu item code is missing. Refresh the menu and try again.";

  return { isValid: Object.keys(errors).length === 0, errors };
}

