export type PilotReadings = Record<string, string>;

const format = new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 2 });

export function summarisePilotReadings(id: string, readings: PilotReadings) {
  const read = (key: string) => {
    const input = readings[key]?.trim();
    if (!input) return undefined;
    const value = Number(input);
    return Number.isFinite(value) ? value : undefined;
  };

  if (id === 'district-baseline') {
    const before = read('baseline-loss');
    const after = read('comparison-loss');
    if (before === undefined || after === undefined) return [];
    return [`Baseline minus comparison: ${format.format(before - after)} m³/day. Confirm comparable operating conditions before attributing the change to repairs.`];
  }

  if (id === 'commissioning') {
    const low = read('minimum-limit');
    const high = read('maximum-limit');
    const observedLow = read('minimum-observed');
    const observedHigh = read('maximum-observed');
    if (low === undefined || high === undefined || observedLow === undefined || observedHigh === undefined) return [];
    if (low >= high || observedLow > observedHigh) {
      return ['Review the pressure ranges. The lower limit must be below the upper limit and the observed minimum cannot exceed the observed peak.'];
    }
    return [observedLow >= low && observedHigh <= high
      ? 'Recorded extremes fall within the entered envelope. Submit the traces for engineering review.'
      : 'Recorded pressure falls outside the entered envelope. Flag this event for engineering review.'];
  }

  if (id === 'contractor-claims') {
    const claimed = read('claimed-value');
    const unsupported = read('unsupported-value');
    const inspected = read('inspected-jobs');
    const discrepancies = read('discrepancies');
    if ((claimed !== undefined && unsupported !== undefined && unsupported > claimed)
      || (inspected !== undefined && discrepancies !== undefined && discrepancies > inspected)) {
      return ['Review the entries. Unsupported value and discrepancies cannot exceed their respective sample totals.'];
    }
    const summary: string[] = [];
    if (claimed && unsupported !== undefined) summary.push(`Unsupported claim value: ${format.format(100 * (unsupported / claimed))}% of the sample.`);
    if (inspected && discrepancies !== undefined) summary.push(`Jobs with discrepancies: ${format.format(100 * (discrepancies / inspected))}% of inspected jobs.`);
    return summary;
  }

  if (id === 'repair-followup') {
    const cohorts = [
      { id: 'nodig', label: 'No-dig' },
      { id: 'excavated', label: 'Excavated' },
    ];
    return cohorts.flatMap(({ id: cohort, label }) => {
      const attempted = read(`${cohort}-attempted`);
      const holding = read(`${cohort}-holding`);
      const cost = read(`${cohort}-cost`);
      if (attempted === undefined || holding === undefined || cost === undefined) return [];
      if (holding > attempted) return [`${label}: repairs still holding cannot exceed attempts.`];
      if (holding === 0) return [`${label}: no repairs recorded as holding at 90 days. Cost per durable repair is unavailable.`];
      return [`${label}: R ${format.format(cost / holding)} per repair still holding at 90 days (${holding}/${attempted}).`];
    });
  }

  return [];
}
