import { useState } from "react";
import { Navigate } from "react-router-dom";
import { register } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function Auth() {
    const { user, signIn } = useAuth();

    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (isRegister) {
                await register(email, password);
            }

            await signIn(email, password);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    if (user) {
        return <Navigate to="/ai-coach" replace />;
    }

    return (
        <section style={{ maxWidth: 400, margin: "40px auto" }}>
            <h1>{isRegister ? "Create account" : "Sign in"}</h1>

            <form
                onSubmit={handleSubmit}
                style={{ display: "grid", gap: 16 }}
            >
                <input
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Password"
                    aria-label="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    minLength={isRegister ? 15 : 1}
                    maxLength={128}
                    required
                />

                {error && <p style={{ color: "red" }}>{error}</p>}

                <button disabled={loading}>
                    {loading
                        ? "Please wait..."
                        : isRegister ? "Register" : "Sign in"}
                </button>

                <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                        setIsRegister(!isRegister);
                        setError("");
                    }}
                >
                    {isRegister
                        ? "Already have an account?"
                        : "Create an account"}
                </button>
            </form>
        </section>
    );
}