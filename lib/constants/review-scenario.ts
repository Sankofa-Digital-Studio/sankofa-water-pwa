// Shared fictional incident, never a live municipal record.
export const REVIEW_SCENARIO = {
 id:'DEMO-WLK-001', location:'Jan Hofmeyer Road near the Matjhabeng Civic Centre, Welkom', locationSource:'https://matjhabeng.co.za/contact', beforeBar:4, afterBar:1, sensors:2,
 flowKlPerHour:28, baselineHours:36, interventionHours:12, proximityMeters:15, monthlyIncidents:3,
 proofs:['Photo of the exposed damaged pipe','Photo of the repair and pressure-test result','Photo of the restored road or ground'],
} as const;
export const avoidedHours=REVIEW_SCENARIO.baselineHours-REVIEW_SCENARIO.interventionHours;

