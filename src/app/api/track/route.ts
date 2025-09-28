import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const row = {
    ts: body.ts || new Date().toISOString(),
    client_id: body.client_id || 'unknown',
    route: body.route || '/',
    event: body.event || 'unknown',
    payload: body.payload || {}
  };
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/events`, {
    method: 'POST',
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY || '',
      Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY || ''}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify([row])
  });
  return NextResponse.json({ ok: r.ok });
}
