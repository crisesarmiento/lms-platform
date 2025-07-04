import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { v4 as uuidv4 } from "uuid";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3 } from "@/lib/S3Client"
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet"
import { requireAdmin } from "@/app/data/admin/require-admin";

export const fileUploadSchema = z.object({
    fileName: z.string().min(1, {message: "File name is required"}),
    contentType: z.string().min(1, {message: "Content type is required"}),
    size: z.number().min(1, {message: "File size is required"}),
}); 

const aj = arcjet.withRule(detectBot({
    mode: "LIVE",
    allow: [],

})).withRule(fixedWindow({
    mode: "LIVE",
    window: 60,
    max: 5,
}));

export async function POST(req: Request) {

    const session = await requireAdmin()
    
    try {

        const decision = await aj.protect(req, {
            fingerprint: session?.user.id as string,
        });

        if (decision.isDenied()) {
            return NextResponse.json({error: 'Blocked for Security Reasons'}, {status: 403})
        }

        const body = await req.json();
        const validation = fileUploadSchema.safeParse(body);

        if (!validation.success) {
            return NextResponse.json({error: 'Invalid Request Body'}, {status: 400})
        }

        const { fileName, contentType, size } = validation.data;

        const uniqueKey = `${uuidv4()}.${fileName}`

        const command = new PutObjectCommand({
            Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES,
            ContentType: contentType,
            ContentLength: size,
            Key: uniqueKey,

        })

        const presignedUrl = await getSignedUrl(S3, command, {
            expiresIn: 360, // URL expires in 6 minutes
            
        })

        return NextResponse.json({
            presignedUrl,
            key: uniqueKey
        })
    } catch {
        return NextResponse.json({error: 'Failed to generate presigned URL'}, {status: 500})
    }
}
