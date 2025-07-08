import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import crypto from "crypto";
import { env } from "@/lib/env";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-signature");
  const xRequestId = request.headers.get("x-request-id");
  const secret = env.MP_WEBHOOK_SECRET;

  if (!signature || !xRequestId || !secret) {
    return NextResponse.json({ error: "Missing headers or secret" }, { status: 400 });
  }

  // Parse the body to get data.id
  let dataId;
  try {
    const jsonBody = JSON.parse(body);
    dataId = jsonBody.data?.id;
    if (!dataId) {
      throw new Error("Missing data.id in body");
    }
  } catch (error) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  // Extract ts and v1 from x-signature
  const signatureParts = signature.split(",");
  const tsPart = signatureParts.find(part => part.startsWith("ts="));
  const v1Part = signatureParts.find(part => part.startsWith("v1="));
  if (!tsPart || !v1Part) {
    return NextResponse.json({ error: "Invalid signature format" }, { status: 400 });
  }
  const ts = tsPart.split("=")[1];
  const v1 = v1Part.split("=")[1];

  // Construct the string to hash
  const dataIdClean = dataId.toLowerCase().replace(/[^a-z0-9]/g, '');
  const stringToHash = `id:${dataIdClean};request-id:${xRequestId};ts:${ts};`;

  // Compute HMAC-SHA256
  const expectedHash = crypto
    .createHmac("sha256", secret)
    .update(stringToHash)
    .digest("hex");

  if (v1 !== expectedHash) {
    console.log("Signature mismatch:", { expectedHash, v1 });
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const data = JSON.parse(body);

  if (data.type === "payment") {
    const paymentId = data.data.id;

    // Consultar detalles del pago
    const paymentDetails = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: {
        Authorization: `Bearer ${env.MP_ACCESS_TOKEN}`,
      },
    }).then((res) => res.json());

    const enrollmentId = paymentDetails.metadata.enrollment_id;
    const status = paymentDetails.status;

    if (status === "approved") {
      await prisma.enrollment.update({
        where: { id: enrollmentId },
        data: { status: "Approved", mpPaymentId: paymentId },
      });
    } else if (status === "rejected" || status === "cancelled") {
      await prisma.enrollment.update({
        where: { id: enrollmentId },
        data: { status: "Rejected" },
      });
    }
  }

  return NextResponse.json({ received: true });
}