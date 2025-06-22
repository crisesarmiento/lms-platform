"use client"

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/themeToggle";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface featurePros {
    title: string,
    description: string,
    icon: string
}


const fatures: featurePros[] = [
    {
        title: "Comprehensive Courses",
        description: "Access to wide range of carefully curated courses designed by industry experts.",
        icon: "📚"
    },
    {
        title: "Interactive Learning",
        description: "Engage with interactive content, quizzes, and assignments to enhance your learning experience.",
        icon: "🎮"
    },
    {
        title: "Progress Tracking",
        description: "Monitor your progress and achievements with detailed analytics and personalized dashboards.",
        icon: "📊"
    },
    {
        title: "Community Support",
        description: "Join a vibrant community of learners and instructions to collaborate and share knowledge.",
        icon: "👥"
    }
]

export default function Home() {

  const router = useRouter()

  const {
    data: session
  } = authClient.useSession()

  async function signOut() {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/")
          toast.success("Signed out successfully")
        },
        onError: () => {
          toast.error("Failed to sign out")
        }
      }
    })
  }

  return (
      <>
          <section className="relative py-20">
              <div className="flex flex-col items-center text-center space-y-8">
                  <Badge variant="outline">
                      The future of Online Education
                  </Badge>
                  <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
                      Elevate your learning Experience
                  </h1>   
                  <p className="max-w-[700px] text-muted-foreground md:text-xl">Discover a new way to learn with out modern, interactive learning management system. Access high-quality courses anytime, anywhere</p>
                  <div className="flex flex-col sm:flex-row gap-4 mt-8">
                      <Link href="/courses" className={buttonVariants({
                          size: 'lg'
                      })}>Explore Courses</Link>
                      <Link href="/login" className={buttonVariants({
                      size: 'lg', variant: 'outline'})}>Sign In</Link>
                  </div>
              </div>
          </section>
          <section className="grid grid-cols-1 md:grid-cols-2 lg-grid-cols-4 gap-6">
              {fatures.map((feature, index) => (
                  <Card key={index} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                          <div className="text-4xl mb-4">{feature.icon}</div>
                          <CardTitle>{feature.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                          <p className="text-muted-foreground">{feature.description}</p>
                      </CardContent>
                  </Card>
              ))}
          </section>
      </>
  );
}
