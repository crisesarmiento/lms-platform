"user server"

import { ApiResponse } from "@/lib/types";
import { requireUser } from "@/app/data/user/require-user";
import { prisma } from "@/lib/db";
import { mp } from "@/lib/mp";

export async function enrollCourse(courseId:string): Promise<ApiResponse> {
    const user = await requireUser()
    
    try 
    {

        const course = await prisma.course.findUnique({
            where: {
                id: courseId
            },
            select: {
                id: true,
                title: true,
                price: true,
                slug: true
            }
        })

        if (!course) {
            return {
                status: "error",
                message: "Course not found"
            }
        }

        let mpCustomerId:string

        const userWithMpCustomerId = await prisma.user.findUnique({
            where: {
                id: user.id
            },
            select: {
                mpCustomerId: true
            }
        })

        if (userWithMpCustomerId?.mpCustomerId) {
            mpCustomerId = userWithMpCustomerId.mpCustomerId
        } else {
            const customer = await mp.customer.create({
                email: user.email,
                name: user.name,
                metadata: {
                    userId: user.id
                }
            })
            mpCustomerId = customer.id

            await prisma.user.update({
                where: {
                    id: user.id
                },
                data: {
                    mpCustomerId: customer.id
                }
            })
        }

    

        const enrollment = await prisma.enrollment.create({
            data: {
                courseId,
                userId: user.id,
                amount: course.price,
                status: "Pending"
            }
        })

        return {
            status: "success",
            message: "Course enrolled successfully"
        }
    } catch {
        return {
            status: "error",
            message: "Failed to enroll in course"
        }
    }
}
