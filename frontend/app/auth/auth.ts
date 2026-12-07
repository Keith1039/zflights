import {createContext, useOutletContext} from "react-router";
import type {User} from "~/models/user";

export type AuthOutletContext = {
    user: User
    useSession: () => [boolean, boolean]
    login: (username: string, password: string) => Promise<void>
    logout: () => Promise<void>
}

export const AuthContext = createContext<AuthOutletContext | null>(null);

export const userContext = createContext<User | null>(null)

export const useAuth = (): AuthOutletContext => {
    return useOutletContext<AuthOutletContext>()
}