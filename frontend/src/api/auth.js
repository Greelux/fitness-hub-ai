const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

let authQueue = Promise.resolve();
let refreshPromise = null;

async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    const data = response.status === 204
        ? null
        : await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(
            typeof data?.detail === "string"
                ? data.detail
                : "Request failed"
        );

        error.status = response.status;
        throw error;
    }

    return data;
}

function runAuthAction(action) {
    const result = authQueue.then(() => {
        if (navigator.locks) {
            return navigator.locks.request(
                "fitness-hub-auth",
                action
            );
        }

        return action();
    });

    authQueue = result.catch(() => {});

    return result;
}

export function register(email, password) {
    return request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ email, password })
    });
}

export function login(email, password) {
    return runAuthAction(() =>
        request("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password })
        })
    );
}

export function getMe(token) {
    return request("/auth/me", {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
}

export function refresh() {
    if (!refreshPromise) {
        refreshPromise = runAuthAction(() =>
            request("/auth/refresh", {
                method: "POST"
            })
        ).finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
}

export function logout() {
    return runAuthAction(() =>
        request("/auth/logout", {
            method: "POST"
        })
    );
}