import { NextResponse } from 'next/server';

import { db } from '@/db';
import { prodSalesTable } from '@/db/schema';
import { logger } from '@/lib/logger';

const log = logger.child({ module: 'api/cron/ping-db' });

export const dynamic = 'force-dynamic';

// Triggered by Vercel Cron (see vercel.json) to keep the database from pausing.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    log.error('CRON_SECRET is not set');
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    // Read a real table: a trivial `select 1` may not count as activity for
    // Supabase's free-tier pausing.
    await db
      .select({ id: prodSalesTable.id })
      .from(prodSalesTable)
      .limit(1);
    return NextResponse.json({ ok: true });
  } catch (error) {
    log.error(error, 'Database ping failed');
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
