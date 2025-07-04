import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/lib/env";
import { S3 } from "@/lib/S3Client";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet";

const aj = arcjet.withRule(detectBot({
    mode: "LIVE",
    allow: [],
})).withRule(fixedWindow({
    mode: "LIVE",
    window: '1m',
    max: 5,
}));


export async function DELETE(request: Request) {
    const session = await requireAdmin()
    
    try {
        const decision = await aj.protect(request, {
            fingerprint: session?.user.id || request.headers.get("cf-connecting-ip") || "127.0.0.1"
        });

        if (decision.isDenied()) {
            return NextResponse.json({error: 'Blocked for Security Reasons'}, {status: 403})
        }
        
        const body = await request.json();
        const { key } = body;

        if (!key) {
            return NextResponse.json({error: "Key is required"}, { status: 400 });
        }

        const command = new DeleteObjectCommand({
            Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES,
            Key: key,
        })

        await S3.send(command)
        return NextResponse.json({message: "File deleted successfully"}, { status: 200 });

    } catch {
        return NextResponse.json({error: "Failed to delete file"}, { status: 500 });
    } 
}
