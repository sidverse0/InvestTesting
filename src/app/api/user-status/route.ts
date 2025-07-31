
import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { User } from '@/lib/types';

export const dynamic = 'force-dynamic'; // Defaults to auto

// This is a simplified example. In a real app, you'd use a secure session/token
// to identify the user, not just an email in the query params.
export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const email = searchParams.get('email')

  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }

  try {
    const user = db.getUserByEmail(email);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // We don't want to send the password to the client
    const { password, ...userToReturn } = user;

    return NextResponse.json(userToReturn);
  } catch (error) {
    console.error('Error fetching user status:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
