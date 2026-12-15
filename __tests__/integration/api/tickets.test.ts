import { NextRequest } from 'next/server';
import { GET, POST, PATCH, PUT } from '@/app/api/v1/tickets/route';
import { createAdminClient, createServerClient } from '@/lib/supabase/server';

jest.mock('@/lib/supabase/server', () => ({
  createAdminClient: jest.fn(),
  createServerClient: jest.fn(),
}));

const eventId = '380da0cb-96ef-41aa-a4b4-ec6cf914f3ab';
const ticketId = 'c76150b4-de02-4213-b002-ffd1245b53b1';
const evidence = { ticketId, eventId, targetStage: 1, lat: -27, lng: 26, accuracyM: 4 };
const rpc = jest.fn();
const getUser = jest.fn();

function request(body: unknown) {
  return new NextRequest('http://localhost/api/v1/tickets', {
    method: 'PATCH', body: JSON.stringify(body),
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  getUser.mockResolvedValue({ data: { user: { id: 'synthetic-technician' } }, error: null });
  jest.mocked(createServerClient).mockResolvedValue(
    { auth: { getUser }, rpc } as unknown as Awaited<ReturnType<typeof createServerClient>>
  );
});

it('rejects payment-related stages before opening a database client', async () => {
  expect((await PATCH(request({ ...evidence, targetStage: 3 }))).status).toBe(400);
  expect(createServerClient).not.toHaveBeenCalled();
});

it('returns the transaction acknowledgement with the original event ID', async () => {
  rpc.mockResolvedValue({ data: { eventId, replayed: true }, error: null });
  const response = await PATCH(request(evidence));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ eventId, replayed: true });
  expect(rpc).toHaveBeenCalledWith('record_field_stage', expect.objectContaining({ p_event_id: eventId }));
  expect(createAdminClient).not.toHaveBeenCalled();
});

it.each([['42501', 403], ['23505', 409], ['22023', 422], ['PGRST202', 503]])(
  'maps transaction error %s to %s', async (code, status) => {
    rpc.mockResolvedValue({ data: null, error: { code } });
    expect((await PATCH(request(evidence))).status).toBe(status);
  }
);

it('rejects an editable role before ticket creation', async () => {
  getUser.mockResolvedValue({ data: { user: { user_metadata: { role: 'admin' } } }, error: null });
  expect((await POST(request({}))).status).toBe(403);
  expect(createAdminClient).not.toHaveBeenCalled();
});
it.each(['invalid', '', 'OPEN&status=CLOSED'])('rejects status %s', async status => {
  const response = await GET(new NextRequest('http://localhost/api/v1/tickets?status=' + status));
  expect(response.status).toBe(400);
});

it('denies contractor approval before RPC', async () => {
  expect((await PUT(request({ ...evidence, targetStage: 3 }))).status).toBe(403);
  expect(rpc).not.toHaveBeenCalled();
});
it('submits supervisor approval through the checked RPC', async () => {
  getUser.mockResolvedValue({ data: { user: { app_metadata: { role: 'supervisor' } } }, error: null });
  rpc.mockResolvedValue({ data: { eventId }, error: null });
  expect((await PUT(request({ ...evidence, targetStage: 3 }))).status).toBe(200);
  expect(rpc).toHaveBeenCalledWith('record_field_stage', expect.objectContaining({ p_stage: 3 }));
});
