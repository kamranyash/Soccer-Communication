import { NextRequest } from 'next/server';
import { Refusal, readBody, requireMember, respond } from '@/lib/api';
import { prisma } from '@/lib/db';
import { tournamentSchema } from '@/lib/schemas';
import { today } from '@/lib/tournament-dates';

type Context = { params: Promise<{ id: string }> };

const notYours = () => new Refusal(404, 'This tournament was deleted or belongs to someone else.');

export const PUT = (req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const user = await requireMember(true);
    const data = await readBody(req, tournamentSchema);
    if (data.ends < today()) throw new Refusal(400, 'Those days have already passed.');
    const { count } = await prisma.tournament.updateMany({ where: { id, coachId: user.id }, data });
    if (!count) throw notYours();
    return { id };
  });

export const DELETE = (_req: NextRequest, { params }: Context) =>
  respond(async () => {
    const { id } = await params;
    const user = await requireMember(true);
    const { count } = await prisma.tournament.deleteMany({ where: { id, coachId: user.id } });
    if (!count) throw notYours();
    await prisma.tournamentEntry.deleteMany({ where: { tournamentId: id } });
  });
