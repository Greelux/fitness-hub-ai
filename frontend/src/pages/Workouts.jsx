import { useState } from "react";
import { Dumbbell, Clock, Activity, Plus } from "lucide-react";

import useRecords from "../hooks/useRecords";
import WorkoutForm from "../components/WorkoutForm";
import WorkoutList from "../components/WorkoutList";

import "./Records.css";

export default function Workouts() {
    const [filter, setFilter] = useState("all");

    const {
        items: workouts,
        add: addWorkout,
        remove: deleteWorkout,
        error,
        ready,
        busy
    } = useRecords("/workouts");

    if (!ready) {
        return <p>{error || "Loading workouts..."}</p>;
    }

    const totalMinutes = workouts.reduce(
        (sum, workout) => sum + Number(workout.minutes),
        0
    );

    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);

    weekStart.setDate(
        weekStart.getDate() - (weekStart.getDay() + 6) % 7
    );

    const weeklyWorkouts = workouts.filter(
        workout => new Date(workout.createdAt) >= weekStart
    ).length;

    const filteredWorkouts = workouts.filter(
        workout => filter === "all" || workout.type === filter
    );

    const stats = [
        {
            label: "Total workouts",
            value: workouts.length,
            icon: Dumbbell
        },
        {
            label: "Total training time",
            value: `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`,
            icon: Clock
        },
        {
            label: "This week",
            value: weeklyWorkouts,
            icon: Activity
        }
    ];

    return (
        <section className="recordPage">
            <h1>Workouts</h1>

            <div className="recordStats">
                {stats.map(({ label, value, icon: Icon }) => (
                    <article
                        className="card recordStat gradient-orange"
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

            {error && (
                <p className="recordError" role="alert">
                    {error}
                </p>
            )}

            <div className="recordLayout">
                <article className="card">
                    <h2 className="recordTitle">
                        <Plus size={20} />
                        New workout
                    </h2>

                    <WorkoutForm
                        onAdd={addWorkout}
                        disabled={busy}
                    />
                </article>

                <article className="card">
                    <div className="recordHeader">
                        <h2 className="recordTitle">
                            Workout history
                        </h2>

                        <select
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                            aria-label="Filter workouts"
                        >
                            <option value="all">All types</option>
                            <option value="strength">Strength</option>
                            <option value="cardio">Cardio</option>
                            <option value="mobility">Mobility</option>
                        </select>
                    </div>

                    <WorkoutList
                        items={filteredWorkouts}
                        onDelete={deleteWorkout}
                        disabled={busy}
                    />
                </article>
            </div>
        </section>
    );
}