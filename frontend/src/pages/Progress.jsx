import { useMemo, useState } from "react";
import { Scale, Activity, CalendarDays, Plus } from "lucide-react";

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import useRecords from "../hooks/useRecords";
import ProgressForm from "../components/ProgressForm";
import ProgressList from "../components/ProgressList";

import "./Records.css";

function localDateKey(date) {
    return new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 10);
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        timeZone: "UTC"
    });
}

export default function ProgressPage() {
    const [period, setPeriod] = useState("all");

    const {
        items: entries,
        add: addEntry,
        remove: deleteEntry,
        error,
        ready,
        busy
    } = useRecords("/progress");

    const sorted = useMemo(() => {
        return [...entries].sort(
            (a, b) => a.date.localeCompare(b.date) || a.id - b.id
        );
    }, [entries]);

    const last = sorted.at(-1);
    const prev = sorted.at(-2);

    const diff = last && prev
        ? +(last.weight - prev.weight).toFixed(1)
        : null;

    const today = new Date();
    const cutoff = new Date();

    if (period !== "all") {
        cutoff.setDate(cutoff.getDate() - Number(period) + 1);
    }

    const chartData = sorted
        .filter(entry =>
            period === "all" ||
            (
                entry.date >= localDateKey(cutoff) &&
                entry.date <= localDateKey(today)
            )
        )
        .map(entry => ({
            ...entry,
            timestamp: Date.parse(`${entry.date}T00:00:00Z`),
            weight: Number(entry.weight)
        }));

    const firstTime = chartData[0]?.timestamp;
    const lastTime = chartData.at(-1)?.timestamp;

    const xDomain = chartData.length === 0
        ? [0, 1]
        : firstTime === lastTime
            ? [firstTime - 86400000, lastTime + 86400000]
            : [firstTime, lastTime];

    const stats = [
        {
            label: "Latest weight",
            value: last ? `${last.weight.toFixed(1)} kg` : "—",
            icon: Scale
        },
        {
            label: "Change since previous",
            value: diff === null
                ? "—"
                : `${diff > 0 ? "+" : ""}${diff.toFixed(1)} kg`,
            icon: Activity
        },
        {
            label: "Measurements",
            value: entries.length,
            icon: CalendarDays
        }
    ];

    if (!ready) {
        return <p>{error || "Loading progress..."}</p>;
    }

    return (
        <section className="recordPage progressPage">
            <h1>Progress</h1>

            <div className="recordStats">
                {stats.map(({ label, value, icon: Icon }) => (
                    <article
                        className="card recordStat gradient-blue"
                        key={label}
                    >
                        <div className="recordStatIcon">
                            <Icon size={22} />
                        </div>

                        <span className="recordMuted">{label}</span>
                        <strong className="recordValue">{value}</strong>
                    </article>
                ))}
            </div>

            <article className="card gradient-blue progressChart">
                <div className="recordHeader">
                    <h2 className="recordTitle">
                        <Activity size={20} />
                        Weight history
                    </h2>

                    <select
                        value={period}
                        onChange={e => setPeriod(e.target.value)}
                        aria-label="Chart period"
                    >
                        <option value="7">7 days</option>
                        <option value="30">30 days</option>
                        <option value="all">All time</option>
                    </select>
                </div>

                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient
                                    id="progressGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#549cff"
                                        stopOpacity={0.4}
                                    />

                                    <stop
                                        offset="100%"
                                        stopColor="#549cff"
                                        stopOpacity={0}
                                    />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                stroke="var(--border)"
                                strokeDasharray="4 4"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="timestamp"
                                type="number"
                                scale="time"
                                domain={xDomain}
                                tickFormatter={formatDate}
                                tick={{
                                    fill: "var(--muted)",
                                    fontSize: 11
                                }}
                                tickLine={false}
                                axisLine={false}
                                minTickGap={20}
                            />

                            <YAxis
                                domain={["dataMin - 1", "dataMax + 1"]}
                                tick={{
                                    fill: "var(--muted)",
                                    fontSize: 11
                                }}
                                tickLine={false}
                                axisLine={false}
                                width={40}
                            />

                            <Tooltip
                                labelFormatter={formatDate}
                                formatter={value => [
                                    `${value} kg`,
                                    "Weight"
                                ]}
                                contentStyle={{
                                    background: "var(--surface)",
                                    border: "1px solid var(--border)",
                                    borderRadius: 12
                                }}
                                labelStyle={{
                                    color: "var(--text)"
                                }}
                            />

                            <Area
                                type="linear"
                                dataKey="weight"
                                stroke="#549cff"
                                strokeWidth={3}
                                fill="url(#progressGradient)"
                                dot={{ r: 4, fill: "#549cff" }}
                                activeDot={{ r: 6 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="recordEmpty">
                        <Scale size={36} />
                        <p>No measurements in this period.</p>
                    </div>
                )}
            </article>

            {error && (
                <p className="recordError" role="alert">
                    {error}
                </p>
            )}

            <div className="recordLayout">
                <article className="card">
                    <h2 className="recordTitle">
                        <Plus size={20} />
                        New measurement
                    </h2>

                    <ProgressForm
                        onAdd={addEntry}
                        disabled={busy}
                    />
                </article>

                <article className="card">
                    <h2 className="recordTitle">
                        Measurement history
                    </h2>

                    <ProgressList
                        items={entries}
                        onDelete={deleteEntry}
                        disabled={busy}
                    />
                </article>
            </div>
        </section>
    );
}