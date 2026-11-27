import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireUser } from '@/lib/auth';

const resourceSchema = z.object({
  name: z.string().trim().min(2),
  type: z.enum(['BOAT', 'MEDICAL', 'SUPPLIES', 'VEHICLE', 'SHELTER']),
  quantity: z.coerce.number().int().min(0),
  available: z.coerce.number().int().min(0),
  location: z.string().trim().min(2),
}).refine((data) => data.available <= data.quantity, {
  message: 'Available quantity cannot be greater than total quantity.',
  path: ['available'],
});

export async function GET() {
  try {
    await requireUser();
    const resources = await prisma.resource.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json({ resources });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    const data = resourceSchema.parse(await req.json());
    const resource = await prisma.resource.create({ data });
    return NextResponse.json({ resource }, { status: 201 });
  } catch (error) {
    const message = error instanceof z.ZodError ? error.issues[0]?.message : 'Unable to create resource.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const user = await requireUser();
    if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
    const { id } = await req.json();
    if (typeof id !== 'string' || !id) return NextResponse.json({ error: 'Resource ID is required.' }, { status: 400 });
    await prisma.resource.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unable to delete resource.' }, { status: 400 });
  }
}
