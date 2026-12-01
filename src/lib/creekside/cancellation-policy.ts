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
  name: string;
  cancellationPolicyItem?: RefundRule[];
};

const checkoutMessage = "See the cancellation terms at checkout for the dates you’re booking.";
const requestOptions = { revalidate: 3600 };
const durationUnits = [[86400, "day"], [3600, "hour"], [60, "minute"], [1, "second"]] as const;

function describePolicy({ cancellationPolicyItem }: CancellationPolicy) {
  const rules = cancellationPolicyItem?.map((rule) => ({
    ...rule,
    amount: Number(rule.refundAmount),
    seconds: -Number(rule.timeDelta),
  }));
  if (!rules?.length || rules.some(({ event, refundType, refundField, amount, seconds }) =>
    event !== "arrival" || refundType !== "percentage" || refundField !== "totalPrice"
    || !Number.isFinite(amount) || amount < 0 || amount > 100 || !Number.isInteger(seconds) || seconds < 0
  )) return checkoutMessage;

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
    const ids = await Promise.all(listingIds[stay].map(async (id) => {
      const { result } = await hostawayRequest<{ cancellationPolicyId?: number | string | null }>(`/listings/${id}`, requestOptions);
      const policyId = String(result?.cancellationPolicyId ?? "");
      if (!/^[1-9]\d*$/.test(policyId)) throw new Error("Missing direct booking cancellation policy.");
      return policyId;
    }));
    return { stay, ids: [...new Set(ids)].sort() };
  }));

  const uniqueIds = [...new Set(assignments.flatMap(({ ids }) => ids))];
  const policies = new Map(await Promise.all(uniqueIds.map(async (id) => {
    const { result } = await hostawayRequest<CancellationPolicy>(`/cancellationPolicies/${id}`, requestOptions);
    if (!result?.name) throw new Error("Missing cancellation policy details.");
    return [id, result] as const;
  })));

  const names = new Intl.ListFormat("en-CA");
  const shared = uniqueIds.length === 1;
  const sections = shared ? [{ heading: names.format(stays.map((stay) => stayNames[stay])), ids: uniqueIds }]
    : assignments.map(({ stay, ids }) => ({ heading: stayNames[stay], ids }));

  return sections.map(({ heading, ids }) => ({
    heading,
    body: ids.map((id) => {
      const policy = policies.get(id)!;
      const description = describePolicy(policy);
      return ids.length === 1 ? description : `${policy.name}. ${description}`;
    }).join(" ") + (ids.length > 1 ? " The policy that applies to your dates will be shown at checkout." : ""),
  }));
}
