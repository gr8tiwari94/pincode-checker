import { json } from "@remix-run/node";

const METRO_PINCODES = new Set([
  "110001", "400001", "600001", "700001", "500001", "560001",
  "380001", "411001", "226001", "302001",
]);

function getDeliveryEstimate(pincode, daysOffset = 0) {
  const isMetro = METRO_PINCODES.has(pincode);
  const baseDays = isMetro ? 2 : 5;
  const totalDays = baseDays + daysOffset;

  const today = new Date();
  const deliveryDate = new Date(today);
  deliveryDate.setDate(today.getDate() + totalDays);

  if (deliveryDate.getDay() === 0) deliveryDate.setDate(deliveryDate.getDate() + 1);

  return {
    days: totalDays,
    isMetro,
    dateLabel: deliveryDate.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    }),
  };
}

export async function action({ request }) {
  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders() });
  }

  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON" }, { status: 400, headers: corsHeaders() });
  }

  const { pincode, shop } = body;

  if (!pincode || !/^\d{6}$/.test(pincode)) {
    return json(
      { serviceable: false, message: "Please enter a valid 6-digit pincode." },
      { status: 400, headers: corsHeaders() }
    );
  }

  const estimate = getDeliveryEstimate(pincode);
  const isMetro = METRO_PINCODES.has(pincode);

  const result = {
    serviceable: true,
    pincode,
    courier: "Standard Delivery",
    isCOD: true,
    deliveryDays: estimate.days,
    deliveryDate: estimate.dateLabel,
    isMetro: estimate.isMetro,
    message: `Delivery by ${estimate.dateLabel}`,
  };

  return json(result, { headers: corsHeaders() });
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };
}