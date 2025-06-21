'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, Loader } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { useTransition } from "react";


export default function LoginPage() {

    const [githubPending, startGithubTransition] = useTransition();

    async function signInWithGithub() {
        startGithubTransition(async () => {
        await authClient.signIn.social({
            provider: "github", 
            callbackURL: "/",
            fetchOptions: {
            onSuccess: () => {
             toast.success("Signed in successfully");   
            },
            onError: () => {
                toast.error("Failed to sign in");
            }   
            }
        })   
    })
    }
    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl">Welcome Back!</CardTitle>
                <CardDescription>Sign in to your account</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                <Button onClick={signInWithGithub} className="w-full" variant="outline" disabled={githubPending}>
                    {githubPending ? (
                        <>
                            <Loader className="size-4 animate-spin" />
                            <span className="sr-only">Loading...</span>
                        </>
                    ) : (
                        <>
                            <Github className="size-4"/>
                            Sign In with Github
                        </>
                    )}
                </Button>
                <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border ">
                    <span className="relative z-10 bg-card px-2 text-muted-foreground"> Or continue with</span>
                </div>
                <div className="grid gap-3">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email</Label>
                        <Input id="email" type="email" placeholder="email@example.com" />
                        <Button>Continue with Email</Button>
                    </div>
                </div>
            </CardContent>
        </Card> 
    );
}