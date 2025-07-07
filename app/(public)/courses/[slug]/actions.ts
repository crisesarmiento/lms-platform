"use server"
import { ApiResponse } from "@/lib/types";
import { requireUser } from "@/app/data/user/require-user";
import { prisma } from "@/lib/db";
import { preference } from "@/lib/mp";
import { redirect } from "next/navigation";
import { Enrollment } from "@/lib/generated/prisma";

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

        // Check for existing enrollment first
        const existingEnrollment = await prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    courseId,
                    userId: user.id
                }
            },
            select: {
                id: true,
                status: true,
            }
        });

        if (existingEnrollment?.status === "Approved") {
            return {
                status: "success",
                message: "You are already enrolled in this course"
            };
        }

        let enrollment: Enrollment;

        if (existingEnrollment) {
            // Update existing enrollment
            enrollment = await prisma.enrollment.update({
                where: {
                    id: existingEnrollment.id
                },
                data: {
                    amount: course.price * 100,
                    status: "Pending",
                    updatedAt: new Date()
                }
            });
        } else {
            // Create new enrollment
            enrollment = await prisma.enrollment.create({
                data: {
                    courseId,
                    userId: user.id,
                    amount: course.price * 100,
                    status: "Pending"
                }
            });
        }

        // Create MercadoPago preference
        const preferenceResult = await preference.create({
            body: {
                items: [{
                    id: courseId,
                    title: course.title,
                    unit_price: enrollment.amount / 100,
                    quantity: 1,
                }],
                back_urls: {
                    success: `${process.env.NEXT_PUBLIC_BASE_URL}/courses/${course.slug}/success`,
                    failure: `${process.env.NEXT_PUBLIC_BASE_URL}/courses/${course.slug}/failure`,
                    pending: `${process.env.NEXT_PUBLIC_BASE_URL}/courses/${course.slug}/pending`,
                },
                external_reference: enrollment.id,
                notification_url: `${process.env.NEXT_PUBLIC_BASE_URL}/api/webhooks/mercadopago`,
            }
        });

        // Redirect to MercadoPago checkout
        redirect(preferenceResult.init_point!);
            
    } catch {
        return {
            status: "error",
            message: "Something went wrong"
        }
    }
}

// Form action wrapper that doesn't return a value
export async function enrollCourseFormAction(courseId: string): Promise<void> {
    await enrollCourse(courseId);
}
