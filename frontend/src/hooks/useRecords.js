import { useEffect, useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { recordsRequest } from "../api/records";

export default function useRecords(resource) {
    const { token } = useAuth();

    const [items, setItems] = useState(null);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const pending = useRef(false);

    useEffect(() => {
        const controller = new AbortController();

        setError("");
        setItems(null);

        recordsRequest(resource, token, {
            signal: controller.signal
        })
            .then(data => {
                if (!controller.signal.aborted) {
                    setItems(data);
                }
            })
            .catch(err => {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            });

        return () => controller.abort();
    }, [resource, token]);

    async function add(data) {
        if (pending.current) return false;

        pending.current = true;
        setBusy(true);
        setError("");

        try {
            const record = await recordsRequest(resource, token, {
                method: "POST",
                body: JSON.stringify(data)
            });

            setItems(prev => [record, ...prev]);

            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    async function remove(id) {
        if (pending.current) return false;

        pending.current = true;
        setBusy(true);
        setError("");

        try {
            await recordsRequest(`${resource}/${id}`, token, {
                method: "DELETE"
            });

            setItems(prev => prev.filter(item => item.id !== id));

            return true;
        } catch (err) {
            setError(err.message);
            return false;
        } finally {
            pending.current = false;
            setBusy(false);
        }
    }

    return {
        items: items ?? [],
        ready: items !== null,
        add,
        remove,
        error,
        busy
    };
}