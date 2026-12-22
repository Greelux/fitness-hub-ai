const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            typeof data.detail === "string"
                ? data.detail
                : "Request failed"
        );
    }

    return data;
}

export function register(email, password) {
    return request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });
}

export function login(email, password) {
    return request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });
}

export function getMe(token) {
    return request("/auth/me", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}