import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { Payment } from 'mercadopago';
import { env } from '@/lib/env';
import crypto from 'crypto';
import { client } from "@/lib/mp"

export async function POST(request: NextRequest) {
  try {
      const body = await request.json();
      const signature = request.headers.get('x-signature');
      const requestId = request.headers.get('x-request-id');
      
      // 🔐 VERIFY WEBHOOK SIGNATURE
    const webhookSecret = env.MP_WEBHOOK_SECRET;
    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(`${requestId}${body}`)
      .digest('hex');
    
    if (signature !== `v1=${expectedSignature}`) {
      return Response.json({ error: 'Invalid signature' }, { status: 401 });
    }
      
    const data = JSON.parse(body);
    
    if (data.type === 'payment') {
      const payment = new Payment(client);
      const paymentData = await payment.get({ id: data.data.id });
      
      if (paymentData.external_reference) {
        await prisma.enrollment.update({
          where: { id: paymentData.external_reference },
          data: {
            status: paymentData.status === 'approved' ? 'Approved' : 'Rejected'
          }
        });
      }
    }
    
    return Response.json({ received: true });
  } catch (error) {
    return Response.json({ error: 'Webhook failed' }, { status: 400 });
  }
}