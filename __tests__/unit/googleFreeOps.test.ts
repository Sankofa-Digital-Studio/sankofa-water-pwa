import {
  buildCrewDispatchDirectionsUrl,
  buildIncidentEmbedMapUrl,
  buildWaterIncidentFcmPayload,
  createMapsEssentialsGuard,
} from "../lib/googleFreeOps";

describe("Matjhabeng Water PWA — free Google Maps & FCM helpers", () => {
  it("builds GPS directions URLs and unlimited $0 Maps Embed URLs", () => {
    const dir = buildCrewDispatchDirectionsUrl({ latitude: -27.9778, longitude: 26.7353 });
    expect(dir).toContain("https://www.google.com/maps/dir/?api=1");
    expect(dir).toContain("-27.977800%2C26.735300");

    const embed = buildIncidentEmbedMapUrl({ embedApiKey: "test-key", latitude: -27.9778, longitude: 26.7353 });
    expect(embed).toContain("https://www.google.com/maps/embed/v1/view?");
  });

  it("enforces hard free-tier Maps Essentials stopper and builds free FCM alert payloads", () => {
    const guard = createMapsEssentialsGuard(2);
    expect(guard.consume(2).allowed).toBe(true);
    expect(guard.consume(1).allowed).toBe(false);

    const fcm = buildWaterIncidentFcmPayload({ ticketId: "MW-104", ward: "12", severity: "critical" });
    expect(fcm.title).toContain("CRITICAL Pipe Burst");
    expect(fcm.data.channel).toBe("fcm-free-spark");
  });
});
