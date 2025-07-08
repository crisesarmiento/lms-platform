// actions.ts
"use server";
import { ApiResponse } from "@/lib/types";
import { requireUser } from "@/app/data/user/require-user";
import { prisma } from "@/lib/db";
import { createPreference } from "@/lib/mp";
import { Enrollment } from "@/lib/generated/prisma";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { request } from "@arcjet/next";
import { redirect } from "next/navigation";
import { env } from "@/lib/env";

const aj = arcjet.withRule(
  fixedWindow({
    mode: "LIVE",
    window: "1m",
    max: 5,
  })
);

export async function enrollCourse(courseId: string): Promise<ApiResponse> {
  const user = await requireUser();

  try {
    const req = await request();
    const decision = await aj.protect(req, {
      fingerprint: user.id,
    });

    if (decision.isDenied()) {
      return {
        status: "error",
        message: "Rate Limit Exceeded",
      };
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, title: true, price: true, slug: true },
    });

    if (!course) {
      return {
        status: "error",
        message: "Course not found",
      };
    }

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: { courseId, userId: user.id },
      },
      select: { id: true, status: true },
    });

    if (existingEnrollment?.status === "Approved") {
      return {
        status: "success",
        message: "You are already enrolled in this course",
      };
    }

    let enrollment: Enrollment;

    if (existingEnrollment) {
      enrollment = await prisma.enrollment.update({
        where: { id: existingEnrollment.id },
        data: { amount: course.price, status: "Pending", updatedAt: new Date() },
      });
    } else {
      enrollment = await prisma.enrollment.create({
        data: { courseId, userId: user.id, amount: course.price, status: "Pending" },
      });
    }

    // Crear preferencia de pago
    const preferenceResult = await createPreference({
      items: [
        {
          id: course.id,
          title: course.title,
          unit_price: course.price,
          quantity: 1,
        },
      ],
      back_urls: {
        success: `${env.BETTER_AUTH_URL}/payment/success`,
        failure: `${env.BETTER_AUTH_URL}/payment/cancel`,
      },
      notification_url: `${env.BETTER_AUTH_URL}/api/webhooks/mercadopago`,
      metadata: {
        userId: user.id,
        courseId: course.id,
        enrollmentId: enrollment.id,
      },
    });

    if (preferenceResult && preferenceResult.init_point) {
      // Opcional: Guardar el ID de la preferencia en la base de datos
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: { mpPreferenceId: preferenceResult.id },
      });
      redirect(preferenceResult.init_point);
    } else {
      redirect(`${env.BETTER_AUTH_URL}/payment/cancel`);
    }
  } catch (error) {
    redirect(`${env.BETTER_AUTH_URL}/payment/cancel`);
  }
}