import {headers} from "next/headers";
import {auth} from "@/lib/auth";
import {redirect} from "next/navigation";

/**
 * @description This function checks if the user is authenticated. If not, it redirects to the sign-in page.
 * @returns {Promise<Session>} The session object if the user is authenticated.
 */
export async function requireAuth() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (!session) {
        redirect("/sign-in");
    }

    return session;
}

/**
 * @description This function checks if the user is not authenticated. If they are, it redirects to the home page.
 * @returns {Promise<Session>} The session object if the user is not authenticated.
 */
export async function requireUnAuth() {
    const session = await auth.api.getSession({
        headers: await headers()
    })

    if (session) {
        redirect("/");
    }

    return session;
}