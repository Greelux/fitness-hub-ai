import { useMemo } from "react";
import useRecords from "../hooks/useRecords";
import ProgressForm from "../components/ProgressForm";
import ProgressList from "../components/ProgressList";

export default function ProgressPage() {
    const {
        items: entries,
        add: addEntry,
        remove: deleteEntry,
        error,
        ready,
        busy
    } = useRecords("/progress");

    const stats = useMemo(() => {
        if (entries.length === 0) {
            return { last: null, diff: null };
        }

        const sorted = [...entries].sort(
            (a, b) => new Date(a.date) - new Date(b.date) || a.id - b.id
        );

        const last = sorted[sorted.length - 1];
        const prev = sorted.length >= 2
            ? sorted[sorted.length - 2]
            : null;

        const diff = prev
            ? +(last.weight - prev.weight).toFixed(1)
            : null;

        return { last, diff };
    }, [entries]);

    if (!ready) {
        return <p>{error || "Loading progress..."}</p>;
    }

    return (
        <div>
            <h2>Progress</h2>

            <p>
                <b>Last:</b>{" "}
                {stats.last
                    ? `${stats.last.weight} kg (${stats.last.date})`
                    : "—"}

                {" "}<b>Diff:</b>{" "}
                {stats.diff === null
                    ? "—"
                    : `${stats.diff > 0 ? "+" : ""}${stats.diff} kg`}
            </p>

            {error && <p role="alert">{error}</p>}

            <ProgressForm onAdd={addEntry} disabled={busy} />

            <ProgressList
                items={entries}
                onDelete={deleteEntry}
            />
        </div>
    );
}