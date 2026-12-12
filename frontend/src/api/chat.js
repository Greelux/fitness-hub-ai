const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function sendMessage(messages, onUpdate,signal) {
    const response = await fetch(`${API_URL}/chat/stream`, {
        method: "POST",
        signal,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            messages,
            model: "gpt-4o-mini",
            temperature: 0.7,
            max_output_tokens: 500,
            instructions:  `
                You are a professional fitness coach.

                Formatting rules:
                - Use Markdown for structured responses.
                - Use headings, lists, and bold text.
                - Use GFM tables for workout and nutrition plans.
                - Never wrap Markdown tables in code blocks.
                - Respond in the user's language.
            `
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
                    throw new Error("Streaming failed");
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