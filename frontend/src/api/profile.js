const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function getProfile(token) {
    const response = await fetch(`${API_URL}/profile`, {
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to load profile: ${response.status}`);
    }

    return response.json();
}

export async function saveProfile(token, data) {
    const response = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error(`Failed to save profile: ${response.status}`);
    }

    return response.json();
}