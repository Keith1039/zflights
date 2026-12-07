import {Navigate, Outlet, redirect} from "react-router";
import AuthedNavbar from "~/components/navbar/AuthedNavbar";
import type {Route} from "../../.react-router/types/app/routes/+types/_loggedin";
import api from "~/axios/api";
import {type AuthOutletContext, useAuth, userContext} from "~/auth/auth";
import {isAxiosError} from "axios";


export const authMiddleware: Route.ClientMiddlewareFunction = async ({context}) => {
    try {
        const res = await api.get("/user", {withCredentials: true})
        context.set(userContext, res.data)
    } catch (error) {
        if (isAxiosError(error)) {
            if (error.status === 401) {
                // only redirect on 401
                throw redirect("/login")
            }  else {
                throw error
            }
        }
    }
}

export const clientMiddleware: Route.ClientMiddlewareFunction[] = [
    authMiddleware,
];

export default function (){
    const { user, useSession } = useAuth()
    if (!user) {
        const [loading, authenticated] = useSession()
        if (loading) {
            return <div>loading...</div>
        }

    }
    return (
        <div className="flex flex-col min-w-dvh min-h-dvh bg-transparent">
            <AuthedNavbar/>
            <Outlet context={{user, useSession} as AuthOutletContext}/>
        </div>
    )
}