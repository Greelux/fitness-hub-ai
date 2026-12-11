const API_URL = import.meta.env.VITE_API_URL 
    || "http://localhost:8000";

export async function sendMessage(messages) {
    const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            messages,
            model: "gpt-4o-mini",
            temperature: 0.7,
            max_output_tokens: 500,
            instructions: "You are a professional fitness coach."
        })
    });

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    return data.text;
}