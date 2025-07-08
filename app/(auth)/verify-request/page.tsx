"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Loader } from "lucide-react";

export default function verifyRequest() {
    const [otp, setOtp] = useState("")

    const [emailPending, startEmailTransition] = useTransition()
    const params = useSearchParams()
    const email = params.get("email") as string
    const router = useRouter()

    async function verify() {
        startEmailTransition(async () => {
            await authClient.signIn.emailOtp({
                email: email,
                otp,
                fetchOptions: {
                    onSuccess: () => {
                        toast.success("Email verified successfully");
                        router.push("/");
                    },
                    onError: () => {
                        toast.error("Failed to verify email/OTP");
                    }
                }
            })
        })
    }

    return (
        <Card className="w-full mx-auto">
            <CardHeader className="text-center">
                <CardTitle className="text-xl">Verify your email</CardTitle>
                <CardDescription className="text-muted-foreground">Check your email for a verification code and paste the code below.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex flex-col items-center space-y-2">
                    <InputOTP maxLength={6} className='gap-2' value={otp} onChange={(value) => setOtp(value)}>
                        <InputOTPGroup>
                        <InputOTPSlot index={0}/>
                        <InputOTPSlot index={1}/>
                        <InputOTPSlot index={2}/>
                        </InputOTPGroup>
                        <InputOTPGroup>
                        <InputOTPSlot index={3}/>
                        <InputOTPSlot index={4}/>
                        <InputOTPSlot index={5}/>
                        </InputOTPGroup>
                    </InputOTP>
                    <p className="text-center text-sm text-muted-foreground">Enter the 6-digit code sent to your email</p>
                </div>
                <Button className="w-full" onClick={verify} disabled={emailPending || otp.length !== 6}>
                    {emailPending ? (
                        <>
                            <Loader className="size-4 animate-spin" />
                            <span className="sr-only">Loading...</span>
                        </>
                    ) : (
                        "Verify Account"
                    )}
                </Button>
            </CardContent>
        </Card>
    )
}