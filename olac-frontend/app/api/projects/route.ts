import { NextResponse } from 'next/server';
import { projectsDB } from '@/lib/mockStore';

export async function GET(request: Request) {
  const username = request.headers.get('x-olac-user') || 'user';
  
  const userProjects = projectsDB.filter(p => p.owner === username);
  const plan = username === 'superuser' ? 'enterprise' : 'free';

  return NextResponse.json({
    plan,
    projects: userProjects
  });
}

export async function POST(request: Request) {
  const username = request.headers.get('x-olac-user') || 'user';
  let body;
  try {
      body = await request.json();
  } catch (e) {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  
  const { name } = body;

  if (!name || name.trim().length < 3) {
    return NextResponse.json({ error: 'Proje adı en az 3 karakter olmalı.' }, { status: 400 });
  }

  const userProjects = projectsDB.filter(p => p.owner === username);
  
  const plan = username === 'superuser' ? 'enterprise' : 'free';
  
  let limit = 5; // Free
  if (plan === 'pro') limit = 20;
  if (plan === 'enterprise') limit = 9999;

  if (userProjects.length >= limit) {
    return NextResponse.json({ error: `Plan limitine ulaşıldı. (${limit} proje)` }, { status: 403 });
  }

  const newProject = {
    id: Math.random().toString(36).substring(2, 10),
    name: name.trim(),
    owner: username,
    smartAccount: "0x" + Math.random().toString(16).substring(2, 42),
    createdAt: new Date().toISOString(),
    status: 'active'
  };

  projectsDB.push(newProject);

  return NextResponse.json({ message: 'Proje oluşturuldu', project: newProject }, { status: 201 });
}
