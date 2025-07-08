"use server"

import { requireAdmin } from "@/app/data/admin/require-admin";
import { ApiResponse } from "@/lib/types";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { request } from "@arcjet/next";

const aj = arcjet.withRule(fixedWindow({
    mode: "LIVE",
    window: '1m',
    max: 5,
}));

export async function deleteCourse({ courseId }: { courseId: string }): Promise<ApiResponse> {
    const session = await requireAdmin()
    
    try {
        const req = await request()
        const decision = await aj.protect(req, {
            fingerprint: session?.user.id as string
        });

        if (decision.isDenied()) {
            if (decision.reason.isRateLimit()) {
                return {
                status: "error",
                message: "Rate Limit Exceeded"
            }
        } else {
            return {
                status: "error",
                message: "Blocked for Security Reasons"
            }
        }
    }

        await prisma.course.delete({
            where: {
                id: courseId,
            },
        });

        revalidatePath("/admin/courses")

        return {
            status: "success",
            message: "Course deleted successfully",
        };
    } catch (error) {
        return {
            status: "error",
            message: "An unexpected error occurred. Please try again later.",
        };
    }
}
