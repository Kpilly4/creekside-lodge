import "server-only";

import { hostawayRequest } from "@/lib/hostaway/client";
import { stayNames, type StayKey } from "./booking-rules";
import { listingIds } from "./listings";

type RefundRule = {
  refundAmount: number | string;
  refundType: string;
  refundField: string;
  timeDelta: number | string;
  event: string;
};

type CancellationPolicy = {
  id: number | string;
  name: string;
  cancellationPolicyItem?: RefundRule[];
};

const checkoutMessage = "See the cancellation terms at checkout for the dates you’re booking.";
const requestOptions = { revalidate: 3600 };
const durationUnits = [[86400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]] as const;

function recordId(value: unknown) {
  const id = typeof value === "number" ? String(value) : value;
  return typeof id === "string" && /^[1-9]\d*$/.test(id) ? id : undefined;
}

// A missing deadline must never become a zero-second refund cutoff.
function policyNumber(value: unknown) {
  if (typeof value === "number") return value;
  return typeof value === "string" && /^-?\d+(?:\.\d+)?$/.test(value) ? Number(value) : NaN;
}

function parseRefund(rule: RefundRule) {
  const supported = rule.event === "arrival" && rule.refundType === "percentage" && rule.refundField === "totalPrice";
  const amount = policyNumber(rule.refundAmount);
  const seconds = -policyNumber(rule.timeDelta);
  const validPercentage = amount >= 0 && amount <= 100;
  const validDeadline = Number.isSafeInteger(seconds) && seconds >= 0;
  if (supported && validPercentage && validDeadline) return { amount, seconds };
}

function describePolicy({ cancellationPolicyItem }: CancellationPolicy) {
  const rules = cancellationPolicyItem?.map(parseRefund);
  if (!rules?.length || !rules.every((rule) => rule !== undefined)) return checkoutMessage;

  return rules.sort((a, b) => b.seconds - a.seconds).map(({ amount, seconds }, index) => {
    const [unitSeconds, unit] = durationUnits.find(([size]) => seconds % size === 0)!;
    const quantity = seconds / unitSeconds;
    const deadline = seconds ? `at least ${quantity} ${unit}${quantity === 1 ? "" : "s"} before arrival` : "before arrival";
    const refund = amount === 100 ? "a full refund" : `a refund of ${amount}% of the booking total`;
    const prefix = index ? "Otherwise, cancel" : "Cancel";
    return `${prefix} ${deadline} for ${refund}.`;
  }).join(" ");
}

export async function getCancellationSections() {
  const stays = Object.keys(stayNames) as StayKey[];
  const assignments = await Promise.all(stays.map(async (stay) => {
    // A missing seasonal policy affects only its own stay.
    const ids = await Promise.all(listingIds[stay].map(async (id) => {
      const { result } = await hostawayRequest<{ id: number | string; cancellationPolicyId?: number | string | null }>(`/listings/${id}`, requestOptions);
      const policyId = recordId(result?.cancellationPolicyId);
      if (recordId(result?.id) !== id || !policyId) throw new Error("Unverified direct booking cancellation policy.");
      return policyId;
    })).catch(() => []);
    return { stay, ids: [...new Set(ids)].sort() };
  }));

  const uniqueIds = [...new Set(assignments.flatMap(({ ids }) => ids))];
  const policies = new Map<string, { name: string; description: string }>();
  await Promise.all(uniqueIds.map(async (id) => {
    try {
      const { result } = await hostawayRequest<CancellationPolicy>(`/cancellationPolicies/${id}`, requestOptions);
      if (recordId(result?.id) !== id || !result.name) return;
      policies.set(id, { name: result.name, description: describePolicy(result) });
    } catch { /* Only the stays using this policy need the checkout fallback. */ }
  }));
  if (!policies.size) throw new Error("No cancellation policies could be verified.");

  const names = new Intl.ListFormat("en-CA");
  const shared = uniqueIds.length === 1 && assignments.every(({ ids }) => ids.length === 1);
  const sections = shared ? [{ heading: names.format(stays.map((stay) => stayNames[stay])), ids: uniqueIds }]
    : assignments.map(({ stay, ids }) => ({ heading: stayNames[stay], ids }));

  return sections.map(({ heading, ids }) => {
    if (!ids.length || ids.some((id) => !policies.has(id))) return { heading, body: checkoutMessage };
    const details = ids.map((id) => {
      const { name, description } = policies.get(id)!;
      return ids.length === 1 ? description : `${name}. ${description}`;
    });
    if (ids.length > 1) details.push("The policy that applies to your dates will be shown at checkout.");
    return { heading, body: details.join(" ") };
  });
}
