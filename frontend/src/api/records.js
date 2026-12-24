const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function recordsRequest(path, token, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        }
    });

    if (response.status === 401) {
        throw new Error("Session expired. Please sign in again.");
    }

    if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}