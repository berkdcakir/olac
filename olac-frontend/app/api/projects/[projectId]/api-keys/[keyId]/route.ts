import { NextResponse } from 'next/server';
import { API_KEYS } from '@/lib/mockStore';

export async function DELETE(request: Request, { params }: { params: { projectId: string, keyId: string } }) {
  const username = request.headers.get('x-olac-user') || 'user';
  const plan = username === 'superuser' ? 'enterprise' : 'free';

  if (plan !== 'enterprise') {
    return NextResponse.json({ error: 'Enterprise plan required' }, { status: 403 });
  }

  const index = API_KEYS.findIndex(k => 
      k.id === params.keyId && 
      k.owner === username && 
      k.projectId === params.projectId
  );

  if (index === -1) {
    return NextResponse.json({ error: 'API key not found' }, { status: 404 });
  }

  // Soft delete (revoke)
  API_KEYS[index].revokedAt = new Date().toISOString();

  return NextResponse.json({ message: 'API key revoked' });
}

