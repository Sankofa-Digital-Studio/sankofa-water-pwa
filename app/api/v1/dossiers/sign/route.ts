import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerClient, createAdminClient } from '@/lib/supabase/server';
import { hashIp, generateRefCode } from '@/lib/utils/hmac.utils';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const client = await createServerClient();
    const { data: identity, error: authError } = await client.auth.getUser();
    if (authError || !identity.user) return NextResponse.json({ code: 'UNAUTHORIZED' }, { status: 401 });
    if (!['admin', 'supervisor', 'engineer'].includes(identity.user.app_metadata?.role)) {
      return NextResponse.json({ code: 'FORBIDDEN' }, { status: 403 });
    }
    const parsed = z.object({
      dossierCode: z.string().regex(/^(?:DOS_0[1-5]|DSR-2024-WW-00[1-5])$/),
      signatoryName: z.string().trim().min(1).max(120),
      signatoryRole: z.string().trim().min(1).max(120).optional(),
    }).strict().safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      const code = parsed.error.issues.some(issue => issue.path[0] === 'signatoryName')
        ? 'INVALID_SIGNATORY_NAME' : 'INVALID_DOSSIER_PAYLOAD';
      return NextResponse.json({ code, error: 'Check the signature details' }, { status: 400 });
    }
    const { dossierCode, signatoryName, signatoryRole } = parsed.data;

    // Extract client IP from headers (x-forwarded-for, x-real-ip)
    const forwarded = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const rawIp = forwarded ? (forwarded.split(',')[0]?.trim() || '127.0.0.1') : realIp || '127.0.0.1';

    // POPIA Compliance: Hash IP address using SHA-256 before storage
    const ipHash = hashIp(rawIp);

    // Generate unique verifiable reference code
    const refCode = generateRefCode(dossierCode);
    const role = signatoryRole && typeof signatoryRole === 'string' ? signatoryRole.trim() : 'Authorized Signatory';

    // Migration 004 permits only service-role inserts.
    const supabase = createAdminClient();
    const { data, error } = await supabase.from('dossier_signatures')
      .insert({
        dossier_code: dossierCode.trim().toUpperCase(),
        signatory_name: signatoryName.trim(),
        signatory_role: role,
        ref_code: refCode,
        ip_hash: ipHash,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        {
          error: 'Failed to record signature',
          code: 'DATABASE_INSERT_ERROR',
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        signature: {
          id: data.id,
          dossierCode: data.dossier_code,
          signatoryName: data.signatory_name,
          signatoryRole: data.signatory_role,
          refCode: data.ref_code,
          signedAt: data.signed_at,
          ipHash: data.ip_hash,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        error: 'An unexpected error occurred while signing dossier',
        code: 'SIGN_DOSSIER_INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }
}
