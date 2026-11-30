type Metric = {
  id: string;
  label: string;
  unit: string;
  min?: number;
  max?: number;
  whole?: boolean;
};

type PilotWorkstream = {
  id: string;
  title: string;
  evidence: string;
  commercial: string;
  sources: { label: string; href: string }[];
  checks: { id: string; label: string }[];
  metrics: Metric[];
};

export const PILOT_WORKSTREAMS: PilotWorkstream[] = [
  {
    id: 'district-baseline',
    title: 'District water-loss baseline',
    evidence: 'DBSA’s four-municipality transaction-adviser tender listed 27 November 2026 as its closing date and covered feasibility and procurement preparation. The notice does not establish awards or achieved water savings.',
    commercial: 'Price the baseline as a fixed-fee deliverable. Agree how savings will be adjusted for supply interruptions, pressure and changes in demand before pricing a performance fee.',
    sources: [{ label: 'DBSA tender RFP 178/2026', href: 'https://www.dbsa.org/procurement' }],
    checks: [
      { id: 'boundary', label: 'District boundary and bulk meter coverage agreed' },
      { id: 'comparison', label: 'Baseline period, comparison period and adjustment method agreed' },
      { id: 'service-limit', label: 'Minimum service pressure and independent review agreed' },
    ],
    metrics: [
      { id: 'data-completeness', label: 'Bulk meter data completeness', unit: '%', min: 0, max: 100 },
      { id: 'baseline-loss', label: 'Baseline physical losses', unit: 'm³/day', min: 0 },
      { id: 'comparison-loss', label: 'Comparable physical losses', unit: 'm³/day', min: 0 },
      { id: 'supply-hours', label: 'Average daily supply', unit: 'h/day', min: 0, max: 24 },
      { id: 'minimum-service-pressure', label: 'Minimum observed service pressure', unit: 'kPa', min: 0 },
    ],
  },
  {
    id: 'commissioning',
    title: 'Main restart and surge verification',
    evidence: 'On 27 November 2026 eThekwini reported that the Wiggins-area pipeline was back in service while reservoir recovery continued. The update did not publish surge readings. Sydney Water documents how to validate transient models with high-frequency field measurements.',
    commercial: 'Scope commissioning verification for one planned restart. Compare recorded extremes with the engineer-approved pressure envelope and track downstream service recovery.',
    sources: [
      { label: 'eThekwini restart update', href: 'https://nsm.durban.gov.za/press-statement/update-watermain-relocation-works-completed-and-water-supply-system-recovery-underway' },
      { label: 'Sydney Water transient analysis guideline', href: 'https://urbanplunge.sydneywater.com.au/content/dam/sydneywater/documents/transient-analysis-guideline.pdf' },
    ],
    checks: [
      { id: 'trace-review', label: 'Engineer reviewed pressure traces and pump and valve event logs' },
      { id: 'pipeline-return', label: 'Pipeline return-to-service sign-off recorded' },
      { id: 'service-restoration', label: 'Downstream service stabilisation sign-off recorded' },
    ],
    metrics: [
      { id: 'minimum-limit', label: 'Engineer-approved lower pressure limit', unit: 'kPa gauge' },
      { id: 'maximum-limit', label: 'Engineer-approved upper pressure limit', unit: 'kPa gauge' },
      { id: 'minimum-observed', label: 'Observed minimum pressure', unit: 'kPa gauge' },
      { id: 'maximum-observed', label: 'Observed peak pressure', unit: 'kPa gauge' },
      { id: 'refill-hours', label: 'Reservoir refill time', unit: 'h', min: 0 },
      { id: 'restoration-hours', label: 'Time to restore downstream service', unit: 'h', min: 0 },
    ],
  },
  {
    id: 'contractor-claims',
    title: 'Contractor claim verification',
    evidence: 'On 10 November 2026 the Hawks reported allegations that invoices for unperformed wastewater maintenance in Moqhaka were certified as complete. The matter was at the court-appearance stage.',
    commercial: 'Pilot line-item verification on one contract. Use independent inspection and a payment exception log for missing evidence and disputed quantities.',
    sources: [{ label: 'Hawks statement on Moqhaka', href: 'https://www.saps.gov.za/newsroom/msspeechdetail.php?nid=72374' }],
    checks: [
      { id: 'job-match', label: 'Sampled invoice lines matched to asset and work order records' },
      { id: 'dated-evidence', label: 'Claimed quantities checked against dated field evidence' },
      { id: 'independent-acceptance', label: 'Independent acceptance and field inspection sample recorded' },
    ],
    metrics: [
      { id: 'claimed-value', label: 'Sampled claim value', unit: 'R', min: 0 },
      { id: 'unsupported-value', label: 'Unsupported value in sample', unit: 'R', min: 0 },
      { id: 'inspected-jobs', label: 'Jobs independently inspected', unit: 'jobs', min: 0, whole: true },
      { id: 'discrepancies', label: 'Inspected jobs with discrepancies', unit: 'jobs', min: 0, whole: true },
      { id: 'approval-hours', label: 'Average approval turnaround', unit: 'h', min: 0 },
    ],
  },
  {
    id: 'repair-followup',
    title: '90-day leak repair follow-up',
    evidence: 'South Staffs Water reported about 70% early success for stopping leaks without excavation in its trial that ended in September 2026. The utility was reviewing the trial. Long-term durability is unconfirmed.',
    commercial: 'Compare eligible no-dig repairs with similar excavated repairs. Include failed attempts and follow-up excavation in the total cost of the original cohort.',
    sources: [{ label: 'South Staffs Water accountability plan', href: 'https://www.south-staffs-water.co.uk/media/10efyyql/accountabilty-plan.pdf' }],
    checks: [
      { id: 'cohorts', label: 'Cohorts matched by pipe and leak characteristics' },
      { id: 'followup', label: '90-day follow-up complete for both cohorts' },
      { id: 'full-cost', label: 'Failed attempts, repeat visits and follow-up excavation included in costs' },
    ],
    metrics: [
      { id: 'nodig-attempted', label: 'No-dig repairs attempted', unit: 'repairs', min: 0, whole: true },
      { id: 'nodig-holding', label: 'No-dig repairs still holding at 90 days', unit: 'repairs', min: 0, whole: true },
      { id: 'nodig-cost', label: 'No-dig cohort total cost', unit: 'R', min: 0 },
      { id: 'nodig-visits', label: 'No-dig repeat visits', unit: 'visits', min: 0, whole: true },
      { id: 'nodig-outage', label: 'No-dig customer outage exposure', unit: 'customer-hours', min: 0 },
      { id: 'excavated-attempted', label: 'Excavated repairs attempted', unit: 'repairs', min: 0, whole: true },
      { id: 'excavated-holding', label: 'Excavated repairs still holding at 90 days', unit: 'repairs', min: 0, whole: true },
      { id: 'excavated-cost', label: 'Excavated cohort total cost', unit: 'R', min: 0 },
      { id: 'excavated-visits', label: 'Excavated repeat visits', unit: 'visits', min: 0, whole: true },
      { id: 'excavated-outage', label: 'Excavated customer outage exposure', unit: 'customer-hours', min: 0 },
    ],
  },
];
