const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function sendMessage(messages, onUpdate, signal, token) {
    const response = await fetch(`${API_URL}/chat/stream`, {
        method: "POST",
        signal,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
            messages,
            model: "gpt-4o-mini",
            temperature: 0.7,
            max_output_tokens: 1500,
        })
    });

    if (!response.ok || !response.body) {
        throw new Error(`API error: ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let buffer = "";
    let text = "";

    try {
        while (true) {
            const { done, value } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });

            const events = buffer.split("\n\n");
            buffer = events.pop();

            for (const event of events) {
                if (!event.startsWith("data: ")) continue;

                const data = JSON.parse(event.slice(6));

                if (data.error) {
                    const error = new Error("Streaming failed");
                    error.code = data.code;
                    throw error;
                }

                if (data.done) return text;

                if (data.delta) {
                    text += data.delta;
                    onUpdate(text);
                }
            }
        }

        throw new Error("Stream ended unexpectedly");
    } finally {
        await reader.cancel();
        reader.releaseLock();
    }
}