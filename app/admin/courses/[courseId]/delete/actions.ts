"use server"

import { requireAdmin } from "@/app/data/admin/require-admin";
import { ApiResponse } from "@/lib/types";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function deleteCourse({ courseId }: { courseId: string }): Promise<ApiResponse> {
    await requireAdmin();

    try {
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
