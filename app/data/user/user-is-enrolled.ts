import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export async function checkIfCourseBought(courseId:string):Promise<boolean> {
    const session = await auth.api.getSession({
        headers: await headers()
    })  

    if (!session?.user) {
        return false
    }

    const enrollment = await prisma.enrollment.findUnique({
        where: {
            userId_courseId: {
                courseId,
                userId: session.user.id
            }
        },
        select: {
            status: true,
        }
    });

    return enrollment?.status === "Approved" ? true : false 
}