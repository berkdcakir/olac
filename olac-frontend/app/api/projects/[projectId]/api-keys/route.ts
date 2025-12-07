import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { API_KEYS } from '@/lib/mockStore';

function generateSecret() {
  return `olac_live_${crypto.randomBytes(24).toString('hex')}`;
}

export async function GET(request: Request, { params }: { params: { projectId: string } }) {
  const username = request.headers.get('x-olac-user') || 'user';
  const plan = username === 'superuser' ? 'enterprise' : 'free';

  if (plan !== 'enterprise') {
    return NextResponse.json({ error: 'Enterprise plan required' }, { status: 403 });
  }

  const projectKeys = API_KEYS.filter(k => k.owner === username && k.projectId === params.projectId);
  return NextResponse.json({ plan, projectId: params.projectId, keys: projectKeys });
}

export async function POST(request: Request, { params }: { params: { projectId: string } }) {
  const username = request.headers.get('x-olac-user') || 'user';
  const plan = username === 'superuser' ? 'enterprise' : 'free';

  if (plan !== 'enterprise') {
    return NextResponse.json({ error: 'Enterprise plan required' }, { status: 403 });
  }

  let body;
  try {
      body = await request.json();
  } catch (e) {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { label } = body;
  if (!label || label.trim().length < 3) {
    return NextResponse.json({ error: 'Label too short' }, { status: 400 });
  }

  const secret = generateSecret();
  const newKey = {
    id: crypto.randomUUID(),
    owner: username,
    projectId: params.projectId,
    label: label.trim(),
    publicId: secret.substring(0, 16) + '••••',
    createdAt: new Date().toISOString(),
    revokedAt: null
  };

  API_KEYS.push(newKey);

  return NextResponse.json({ 
    message: 'Key created', 
    key: newKey,
    secret 
  }, { status: 201 });
}

