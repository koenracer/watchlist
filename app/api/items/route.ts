import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status'); // PLANNED | WATCHING | COMPLETED | null
  const type = searchParams.get('type');     // MOVIE | SHOW | null
  const q = searchParams.get('q')?.trim();

  const where: any = {};
  if (status) where.status = status;
  if (type) where.type = type;
  if (q) where.title = { contains: q, mode: 'insensitive' };

  const items = await prisma.mediaItem.findMany({
    where,
    orderBy: [{ status: 'asc' }, { updatedAt: 'desc' }],
  });

  return NextResponse.json(items);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      title,
      type, // 'MOVIE' | 'SHOW'
      notes,
      totalSeasons,
      totalEpisodes,
    } = body;

    if (!title || !type) {
      return NextResponse.json({ error: 'title en type zijn verplicht' }, { status: 400 });
    }

    const data: any = { title, type, status: 'PLANNED', notes };

    if (type === 'SHOW') {
      data.season = 1;
      data.episode = 1;
      if (totalSeasons) data.totalSeasons = Number(totalSeasons);
      if (totalEpisodes) data.totalEpisodes = Number(totalEpisodes);
    }
    
    const created = await prisma.mediaItem.create({ data });
    return NextResponse.json(created, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
