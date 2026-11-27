import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { createSession } from '@/lib/auth';
const schema = z.object({ name:z.string().min(2), email:z.email(), password:z.string().min(8) });
export async function POST(req: Request) {
  try { const data = schema.parse(await req.json()); const exists = await prisma.user.findUnique({where:{email:data.email}}); if (exists) return NextResponse.json({error:'Email is already registered.'},{status:409});
    const user = await prisma.user.create({data:{name:data.name,email:data.email,passwordHash:await bcrypt.hash(data.password,12)}}); await createSession(user); return NextResponse.json({user:{id:user.id,name:user.name,email:user.email,role:user.role}});
  } catch (e) { return NextResponse.json({error:e instanceof z.ZodError ? e.issues[0]?.message : 'Unable to register.'},{status:400}); }
}
