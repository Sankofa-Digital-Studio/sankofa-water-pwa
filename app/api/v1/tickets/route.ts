import { z } from 'zod';
import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, createAdminClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/v1/tickets
 * Lists repair tickets. Requires authenticated user.
 */
export async function GET(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: authentication required to view tickets', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const wardParam = searchParams.get('ward');
    const statusParam = searchParams.get('status');

    const status = z.enum(['OPEN','STAGE_1_EXCAVATED','STAGE_2_REPAIRED','AUTHORIZED_FOR_PAYMENT','CLOSED']).nullable().safeParse(statusParam);
    if (!status.success || searchParams.getAll('status').length > 1) {
        return NextResponse.json({ code: 'INVALID_STATUS' }, { status: 400 });
    }
    let query = supabase
      .from('repair_tickets')
      .select(`
        *,
        ticket_stage_completions (*)
      `)
      .order('created_at', { ascending: false });

    if (wardParam) {
      const wardId = parseInt(wardParam, 10);
      if (!isNaN(wardId)) {
        query = query.eq('ward_id', wardId);
      }
    }

    if (status.data) query = query.eq('status', status.data);

    const { data, error } = await query;

    if (error) {
      return NextResponse.json(
        { error: error.message, code: 'FETCH_TICKETS_ERROR' },
        { status: 500 }
      );
    }

    return NextResponse.json({ actor: user.id, role: user.app_metadata?.role, tickets: data || [], total: (data || []).length }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return NextResponse.json(
      { error: (err instanceof Error && err.message) || 'Unexpected server error', code: 'TICKETS_INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/v1/tickets
 * Creates a new repair ticket. Requires authenticated user with role 'admin' or 'supervisor' or 'engineer'.
 */
export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized: authentication required to create tickets', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    // Role check: admin, supervisor, engineer
    const userRole = (user.app_metadata?.role as string) || '';
    const allowedRoles = ['admin', 'supervisor', 'engineer'];

    if (!allowedRoles.includes(userRole.toLowerCase())) {
      return NextResponse.json(
        {
          error: `Forbidden: role '${userRole}' is not authorized to create repair tickets`,
          code: 'FORBIDDEN',
        },
        { status: 403 }
      );
    }

    const input = z.object({
      wardId: z.number().int().positive(),
      suburb: z.string().trim().min(1).max(150),
      pipeSpec: z.string().max(250).nullable().optional(),
      estimatedFlowKlHr: z.number().nonnegative().max(99999.999).nullable().optional(),
      source: z.enum(['LORA_TDOA','UAV_NDVI','SAR_POI','MANUAL']).optional(),
      assignedTo: z.string().uuid(),
      targetLat: z.number().min(-90).max(90),
      targetLng: z.number().min(-180).max(180),
    }).strict().safeParse(await req.json().catch(() => null));
    if (!input.success) return NextResponse.json({ code: 'BAD_REQUEST' }, { status: 400 });
    const { wardId, suburb, pipeSpec, estimatedFlowKlHr, source, assignedTo, targetLat, targetLng } = input.data;

    const adminSupabase = createAdminClient();
    const { data, error } = await adminSupabase.from('repair_tickets')
      .insert({
        ward_id: wardId,
        suburb,
        pipe_spec: pipeSpec || null,
        estimated_flow_kl_hr: estimatedFlowKlHr ?? null,
        source: source || 'MANUAL',
        status: 'OPEN',
        assigned_to: assignedTo,
        field_target_lat: targetLat,
        field_target_lng: targetLng,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message, code: 'CREATE_TICKET_ERROR' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ticket: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: (err instanceof Error && err.message) || 'Unexpected server error', code: 'CREATE_TICKET_INTERNAL_ERROR' },
      { status: 500 }
    );
  }
}


const stageEvidence = z.object({
  ticketId: z.string().uuid(),
  eventId: z.string().uuid(),
  targetStage: z.union([z.literal(1), z.literal(2)]),
  lat: z.number().finite().min(-90).max(90),
  lng: z.number().finite().min(-180).max(180),
  accuracyM: z.number().finite().min(0).max(15),
});

export function PATCH(req: NextRequest) {
  return submitEvidence(req, false);
}

// Approval has its own verb and is independently authorised inside the RPC.
export function PUT(req: NextRequest) {
  return submitEvidence(req, true);
}

async function submitEvidence(req: NextRequest, approval: boolean) {
  const headers = { 'Cache-Control': 'no-store' };
  const schema = approval ? stageEvidence.extend({ targetStage: z.literal(3) }) : stageEvidence;
  const payload = schema.safeParse(await req.json().catch(() => null));
  if (!payload.success) {
    return NextResponse.json({ code: 'INVALID_FIELD_EVIDENCE' }, { status: 400, headers });
  }

  try {
    const supabase = await createServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ code: 'FIELD_AUTH_REQUIRED' }, { status: 401, headers });
    }
    const actor = req.headers.get('X-Field-Actor');
    if (actor && actor !== user.id) return NextResponse.json({ code: 'SESSION_CHANGED' }, { status: 403, headers });
    const { ticketId, eventId, targetStage, lat, lng, accuracyM } = payload.data;
    if (targetStage === 3 && !['admin','supervisor'].includes(user.app_metadata?.role)) {
      return NextResponse.json({ code: 'FIELD_ACCESS_DENIED' }, { status: 403, headers });
    }
    const { data, error } = await supabase.rpc('record_field_stage', {
      p_ticket_id: ticketId, p_event_id: eventId, p_stage: targetStage,
      p_lat: lat, p_lng: lng, p_accuracy: accuracyM,
    });
    if (error) {
      if (error.code === '42501') return NextResponse.json({ code: 'FIELD_ACCESS_DENIED' }, { status: 403, headers });
      if (error.code === '23505') return NextResponse.json({ code: 'FIELD_CONFLICT' }, { status: 409, headers });
      if (error.code === '22023') return NextResponse.json({ code: 'FIELD_EVIDENCE_REJECTED' }, { status: 422, headers });
      return NextResponse.json({ code: 'FIELD_WRITES_UNAVAILABLE' }, { status: 503, headers });
    }
    return NextResponse.json(data, { headers });
  } catch {
    return NextResponse.json({ code: 'FIELD_WRITES_UNAVAILABLE' }, { status: 503, headers });
  }
}
