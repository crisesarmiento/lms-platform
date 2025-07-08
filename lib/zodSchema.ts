import { z } from "zod";

export const courseLevels = ["Beginner", "Intermediate", "Advanced"] as const;
export const courseStatus = ["Draft", "Published", "Archived"] as const;
export const courseCategories = ["Development", "Business", "Finance", "IT & Software", "Office Productivity", "Personal Development", "Design", "Marketing", "Health & Fitness", "Music", "Teaching & Academics"] as const;

export const courseSchema = z.object({
    title: z.string().min(3, "Title must be at least 3 characters long").max(100, "Title must be at most 100 characters long"),
    description: z.string().min(3, "Description must be at least 3 characters long"),
    fileKey: z.string().min(1, "File key is required"),
    price: z.coerce.number().min(1, "Price must be at least 1"),
    duration: z.coerce.number().min(1, "Duration must be at least 1").max(500, "Duration must be at most 500"),
    level: z.enum(courseLevels,{message: "Level is required"}),
    category: z.enum(courseCategories,{message: "Category is required"}),
    smallDescription: z.string().min(3, "Small description must be at least 3 characters long").max(200, "Small description must be at most 200 characters long"),
    slug: z.string().min(3, "Slug must be at least 3 characters long"),
    status: z.enum(courseStatus,{message: "Status is required"}),
});

export const chapterSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters long"),
    courseId: z.string().uuid({ message: "Course ID is invalid" }), 
})

export const lessonSchema = z.object({
    name: z.string().min(3, "Name must be at least 3 characters long"),
    courseId: z.string().uuid({ message: "Course ID is invalid" }), 
    chapterId: z.string().uuid({ message: "Chapter ID is invalid" }),
    description: z.string().min(3, "Description must be at least 3 characters long").optional(),
    thumbnailKey: z.string().min(1, "Thumbnail key is required").optional(),
    videoKey: z.string().min(1, "Video key is required").optional(),
})


export type CourseSchemaType = z.infer<typeof courseSchema>;
export type ChapterSchemaType = z.infer<typeof chapterSchema>;
export type LessonSchemaType = z.infer<typeof lessonSchema>;
