import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(_req: Request, { params }: { params: { id: string } }) {
  try {
    const body = await _req.json();
    const id = Number(params.id);
    const {
      title, status, notes, season, episode, totalSeasons, totalEpisodes, type,
    } = body;

    const data: any = {};
    if (title !== undefined) data.title = title;
    if (status !== undefined) data.status = status;
    if (notes !== undefined) data.notes = notes;
    if (type !== undefined) data.type = type;
    if (season !== undefined) data.season = Number(season);
    if (episode !== undefined) data.episode = Number(episode);
    if (totalSeasons !== undefined) data.totalSeasons = totalSeasons ? Number(totalSeasons) : null;
    if (totalEpisodes !== undefined) data.totalEpisodes = totalEpisodes ? Number(totalEpisodes) : null;
    if (body.currentHour !== undefined) data.currentHour = Number(body.currentHour);
    if (body.currentMinute !== undefined) data.currentMinute = Number(body.currentMinute);


    const updated = await prisma.mediaItem.update({ where: { id }, data });
    return NextResponse.json(updated);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    await prisma.mediaItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
