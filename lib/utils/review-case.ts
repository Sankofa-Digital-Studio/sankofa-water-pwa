import { REVIEW_SCENARIO as scenario, avoidedHours } from '../constants/review-scenario';

export const incident = scenario.flowKlPerHour * avoidedHours;
export const monthly = incident * scenario.monthlyIncidents;
export const fields = [
  ['Water value (R/kL)', 10, 10000],
  ['Avoidable share (%)', 25, 100],
  ['Separate repair costs avoided (R/month)', 0, 1000000],
  ['Operating cost (R/month)', 2000, 1000000],
  ['Setup fee (R)', 30000, 10000000],
  ['Annual discount (%)', 10, 100],
] as const;

export function estimate(values: string[]) {
  if (values.length !== fields.length || fields.some(([, , max], i) => {
    const raw = values[i] ?? '';
    return !/^\d{1,8}(\.\d{1,2})?$/.test(raw) || Number(raw) > max;
  })) return null;
  const [price, share, repairs, costs, fee, rate] = values.map(Number) as [number, number, number, number, number, number];
  const gross = monthly * price;
  const cash = gross * share / 100;
  const net = cash + repairs - costs;
  let npv = -fee;
  for (let month = 1; month <= 12; month++) npv += net / (1 + rate / 100) ** (month / 12);
  return { gross, cash, net, npv, roi: fee ? (12 * net - fee) * 100 / fee : null,
    payback: net > 0 && fee > 0 ? fee / net : null };
}

export function readStage(raw: string | null) {
  return raw && /^[0-5]$/.test(raw) ? Number(raw) : 0;
}
