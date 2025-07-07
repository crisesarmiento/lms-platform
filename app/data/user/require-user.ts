import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

export async function requireUser() {
    const session = await auth.api.getSession({
        headers: await headers()
      });

    if (!session?.user) {
        return redirect("/login")
    }

    return session.user
}
