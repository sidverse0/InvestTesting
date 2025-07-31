
import { NextRequest, NextResponse } from 'next/server';
import { handleTransaction } from '@/app/actions';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { transactionId, status, secret } = await request.json();

    // 1. Authenticate the request
    if (secret !== process.env.ADMIN_API_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Validate the input
    if (!transactionId || !status || !['success', 'failed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    // 3. Call the server action
    const result = await handleTransaction(transactionId, status);

    if (result.success) {
      return NextResponse.json({ message: result.message }, { status: 200 });
    } else {
      // The action itself will throw an error which is caught below
      return NextResponse.json({ error: 'Failed to handle transaction' }, { status: 500 });
    }

  } catch (error: any) {
    console.error('Error in handle-transaction API:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
