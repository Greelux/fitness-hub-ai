import {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef,
    Fragment
} from "react";

import { Navigate, NavLink } from "react-router-dom";

import {
    login,
    getMe,
    refresh,
    logout as revokeSession
} from "../api/auth";

const AuthContext = createContext(null);

async function createSession(data) {
    const expiresAt = Date.now() + data.expires_in * 1000;
    const user = await getMe(data.access_token);

    return {
        token: data.access_token,
        user,
        expiresAt
    };
}

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null);
    const [ready, setReady] = useState(false);
    const [signingOut, setSigningOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const sessionVersion = useRef(0);

    // Restore session when the application starts

    useEffect(() => {
        let active = true;

        async function restoreSession() {
            try {
                const data = await refresh();
                const restored = await createSession(data);

                if (active) {
                    setSession(restored);
                }

            } catch {
                if (active) setSession(null);
            } finally {
                if (active) setReady(true);
            }
        }

        restoreSession();

        return () => {
            active = false;
        };
    }, []);

    // Automatically refresh the access token

    useEffect(() => {
        if (!session || signingOut) return;

        let active = true;
        let renewing = false;
        let timer;

        const version = sessionVersion.current;

        async function renew() {
            if (!active || renewing) return;

            renewing = true;

            try {
                const data = await refresh();
                const renewed = await createSession(data);

                if (
                    active &&
                    version === sessionVersion.current
                ) {
                    setSession(renewed);
                }

            } catch (err) {
                if (
                    !active ||
                    version !== sessionVersion.current
                ) return;

                if (
                    err.status === 401 ||
                    err.status === 403 ||
                    Date.now() >= session.expiresAt
                ) {
                    setSession(null);
                } else {
                    timer = setTimeout(renew, 10000);
                }

            } finally {
                renewing = false;
            }
        }

        const delay = Math.max(
            0,
            session.expiresAt - Date.now() - 60000
        );

        timer = setTimeout(renew, delay);

        function handleVisibility() {
            if (
                document.visibilityState === "visible" &&
                session.expiresAt - Date.now() <= 60000
            ) {
                clearTimeout(timer);
                renew();
            }
        }

        document.addEventListener(
            "visibilitychange",
            handleVisibility
        );

        return () => {
            active = false;

            clearTimeout(timer);

            document.removeEventListener(
                "visibilitychange",
                handleVisibility
            );
        };
    }, [session, signingOut]);

    async function signIn(email, password) {
        const data = await login(email, password);
        const newSession = await createSession(data);

        setSession(newSession);
    }

    async function logout() {
        if (signingOut) return;

        sessionVersion.current += 1;

        setSigningOut(true);
        setLogoutError("");

        try {
            await revokeSession();
            setSession(null);
        } catch {
            setLogoutError("Unable to sign out. Try again.");
        } finally {
            setSigningOut(false);
        }
    }

    return (
        <AuthContext.Provider value={{
            user: session?.user,
            token: session?.token,
            ready,
            signingOut,
            logoutError,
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
    const { user, ready } = useAuth();

    if (!ready) {
        return (
            <div className="auth-loading" role="status">
                Restoring session...
            </div>
        );
    }

    return user
        ? <Fragment key={user.id}>{children}</Fragment>
        : <Navigate to="/auth" replace />;
}

export function AuthControls() {
    const {
        user,
        logout,
        signingOut,
        logoutError
    } = useAuth();

    return user ? (
        <>
            <button
                type="button"
                onClick={logout}
                disabled={signingOut}
            >
                {signingOut ? "Signing out..." : "Sign out"}
            </button>

            {logoutError && (
                <small role="alert">{logoutError}</small>
            )}
        </>
    ) : (
        <NavLink className="navLink" to="/auth">
            Sign in
        </NavLink>
    );
}