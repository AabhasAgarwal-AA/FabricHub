import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// In-memory session store: token -> userId
const sessions = new Map<string, string>();

export function getSessionStore(): Map<string, string> {
  return sessions;
}

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function getUserFromToken(token: string | null) {
  if (!token) return null;
  const userId = sessions.get(token);
  if (!userId) return null;
  return db.user.findUnique({
    where: { id: userId },
    include: { buyerProfile: true, supplierProfile: true },
  });
}

// POST /api/auth/register
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, email, name, password, role } = body;

    if (action === 'login') {
      return handleLogin(email, password);
    }

    if (action === 'logout') {
      const token = request.nextUrl.searchParams.get('token') || body.token;
      if (token) sessions.delete(token);
      return NextResponse.json({ message: 'Logged out successfully' });
    }

    // Default: register
    return handleRegister(email, name, password, role);
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

async function handleRegister(
  email: string,
  name: string,
  password: string,
  role: string
) {
  if (!email || !name || !password || !role) {
    return NextResponse.json(
      { error: 'Email, name, password, and role are required' },
      { status: 400 }
    );
  }

  if (!['buyer', 'supplier'].includes(role)) {
    return NextResponse.json(
      { error: 'Role must be buyer or supplier' },
      { status: 400 }
    );
  }

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: 'Email already registered' },
      { status: 409 }
    );
  }

  const hashed = await hashPassword(password);

  const user = await db.user.create({
    data: { email, name, password: hashed, role },
  });

  // Create profile based on role
  if (role === 'buyer') {
    await db.buyerProfile.create({ data: { userId: user.id } });
  } else {
    await db.supplierProfile.create({ data: { userId: user.id } });
  }

  const token = crypto.randomUUID();
  sessions.set(token, user.id);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isOnboarded: user.isOnboarded,
    },
    token,
  }, { status: 201 });
}

async function handleLogin(email: string, password: string) {
  if (!email || !password) {
    return NextResponse.json(
      { error: 'Email and password are required' },
      { status: 400 }
    );
  }

  const user = await db.user.findUnique({
    where: { email },
    include: { buyerProfile: true, supplierProfile: true },
  });

  if (!user) {
    return NextResponse.json(
      { error: 'Invalid email or password' },
      { status: 401 }
    );
  }

  const hashed = await hashPassword(password);
  if (user.password !== hashed) {
    return NextResponse.json(
      { error: 'Invalid email or password' },
      { status: 401 }
    );
  }

  const token = crypto.randomUUID();
  sessions.set(token, user.id);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isOnboarded: user.isOnboarded,
      buyerProfile: user.buyerProfile,
      supplierProfile: user.supplierProfile,
    },
    token,
  });
}

// GET /api/auth/me?token=xxx
export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token');
  const user = await getUserFromToken(token);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      isOnboarded: user.isOnboarded,
      buyerProfile: user.buyerProfile,
      supplierProfile: user.supplierProfile,
    },
  });
}
