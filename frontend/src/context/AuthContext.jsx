import { createContext, useContext, useState } from "react";
import { Navigate, NavLink } from "react-router-dom";
import { login, getMe } from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null);

    async function signIn(email, password) {
        const data = await login(email, password);
        const user = await getMe(data.access_token);

        setSession({
            token: data.access_token,
            user
        });
    }

    function logout() {
        setSession(null);
    }

    return (
        <AuthContext.Provider value={{
            user: session?.user,
            token: session?.token,
            signIn,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

export function RequireAuth({ children }) {
    const { user } = useAuth();

    return user
        ? children
        : <Navigate to="/auth" replace />;
}

export function AuthControls() {
    const { user, logout } = useAuth();

    return user ? (
        <button type="button" onClick={logout}>
            Sign out
        </button>
    ) : (
        <NavLink className="navLink" to="/auth">
            Sign in
        </NavLink>
    );
}