import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Flame,
  Dumbbell,
  Scale,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import useRecords from "../hooks/useRecords";
import { useAuth } from "../context/AuthContext";
import { getProfile } from "../api/profile";

import "./Dashboard.css";

const mealColors = {
  breakfast: "#ff852e",
  lunch: "#ffc36b",
  dinner: "#549cff",
  snack: "#a575ed",
};

function formatNumber(value) {
  return Number(value).toLocaleString("en-US", {
    maximumFractionDigits: 1,
  });
}

export default function Home() {
  const { token } = useAuth();

  const workouts = useRecords("/workouts");
  const meals = useRecords("/meals");
  const progress = useRecords("/progress");

  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(false);

  useEffect(() => {
    let active = true;

    setProfile(null);
    setProfileError(false);

    getProfile(token)
      .then(data => {
        if (active) setProfile(data);
      })
      .catch(() => {
        if (active) setProfileError(true);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const now = new Date();

  const todayMeals = meals.items.filter(meal =>
    new Date(meal.createdAt).toDateString() === now.toDateString()
  );

  const totals = todayMeals.reduce(
    (acc, meal) => ({
      kcal: acc.kcal + Number(meal.kcal),
      p: acc.p + Number(meal.p),
      f: acc.f + Number(meal.f),
      c: acc.c + Number(meal.c),
    }),
    { kcal: 0, p: 0, f: 0, c: 0 }
  );

  const macros = [
    { label: "Protein", value: totals.p, color: "#54ccb4" },
    { label: "Carbs", value: totals.c, color: "#ffc36b" },
    { label: "Fat", value: totals.f, color: "#a575ed" },
  ];

  const totalMacros = totals.p + totals.f + totals.c;

  const mealBreakdown = Object.entries(mealColors).map(
    ([type, color]) => ({
      type,
      color,
      value: todayMeals
        .filter(meal => meal.type === type)
        .reduce((sum, meal) => sum + Number(meal.kcal), 0),
    })
  );

  let ringPosition = 0;

  const ringSegments = mealBreakdown
    .filter(meal => meal.value > 0)
    .map(meal => {
      const start = ringPosition;
      ringPosition += (meal.value / totals.kcal) * 100;

      return `${meal.color} ${start}% ${ringPosition}%`;
    });

  const ringBackground = totals.kcal > 0 && ringSegments.length
    ? `conic-gradient(${ringSegments.join(", ")})`
    : undefined;

  const sortedProgress = [...progress.items].sort(
    (a, b) =>
      a.date.localeCompare(b.date) || a.id - b.id
  );

  const latestWeight = sortedProgress.at(-1);
  const chartData = sortedProgress.slice(-14);

  const latestWorkout = [...workouts.items].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  )[0];

  const error = workouts.error || meals.error || progress.error;

  if (error) {
    return <p role="alert">Failed to load dashboard: {error}</p>;
  }

  if (!workouts.ready || !meals.ready || !progress.ready) {
    return <p>Loading dashboard...</p>;
  }

  return (
    <section className="dashboard">
      <div className="dashboardHeader">
        <div>
          <p className="dashboardMuted">
            {now.toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>

          <h1>
            Welcome back{profile?.display_name
              ? `, ${profile.display_name}`
              : ""}.
          </h1>

          {profileError && (
            <Link to="/profile" className="dashboardMuted">
              Profile unavailable. Open profile
            </Link>
          )}
        </div>

        <Link to="/nutrition" className="dashboardAction">
          + Log meal
        </Link>
      </div>

      <div className="dashboardGrid">

        {/* NUTRITION */}

        <article className="card gradient-orange">
          <div className="dashboardCardHeader">
            <h2><Flame size={20} /> Nutrition today</h2>

            <Link to="/nutrition" aria-label="Open nutrition">
              <ArrowUpRight size={20} />
            </Link>
          </div>

          <div className="nutritionOverview">
            <div
              className="calorieRing"
              style={{ background: ringBackground }}
            >
              <div className="calorieRingInner">
                <strong>{formatNumber(totals.kcal)}</strong>
                <span>kcal logged</span>
              </div>
            </div>

            <div className="dashboardMacros">
              <small className="dashboardMuted">
                Macro split by grams
              </small>

              {macros.map(macro => (
                <div key={macro.label}>
                  <div className="macroLabel">
                    <span>{macro.label}</span>
                    <b>{formatNumber(macro.value)} g</b>
                  </div>

                  <div className="macroTrack">
                    <div
                      style={{
                        width: totalMacros
                          ? `${macro.value / totalMacros * 100}%`
                          : "0%",
                        background: macro.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mealLegend">
            {mealBreakdown.map(meal => (
              <span key={meal.type}>
                <i style={{ background: meal.color }} />
                {meal.type}
              </span>
            ))}
          </div>

          <p className="dashboardMuted">
            {todayMeals.length} meals logged today
          </p>
        </article>

        {/* WEIGHT PROGRESS */}

        <article className="card gradient-blue">
          <div className="dashboardCardHeader">
            <h2><Scale size={20} /> Weight progress</h2>

            <Link to="/progress" aria-label="Open progress">
              <ArrowUpRight size={20} />
            </Link>
          </div>

          <div className="dashboardValue">
            {latestWeight
              ? `${formatNumber(latestWeight.weight)} kg`
              : "—"}
          </div>

          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={190}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient
                    id="weightGradient"
                    x1="0" y1="0" x2="0" y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="#549cff"
                      stopOpacity={0.35}
                    />

                    <stop
                      offset="100%"
                      stopColor="#549cff"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <XAxis
                  dataKey="date"
                  tickFormatter={date => date.slice(5)}
                  tick={{ fill: "var(--muted)", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                />

                <YAxis
                  domain={["dataMin - 1", "dataMax + 1"]}
                  tick={{ fill: "var(--muted)", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />

                <Tooltip
                  formatter={value => [`${value} kg`, "Weight"]}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                  }}
                  labelStyle={{ color: "var(--text)" }}
                />

                <Area
                  type="monotone"
                  dataKey="weight"
                  stroke="#549cff"
                  strokeWidth={3}
                  fill="url(#weightGradient)"
                  dot={{ r: 3 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="dashboardEmpty">
              No weight measurements yet.
              <Link to="/progress">Add measurement</Link>
            </div>
          )}
        </article>

        {/* LAST WORKOUT */}

        <article className="card">
          <div className="dashboardCardHeader">
            <h2><Dumbbell size={20} /> Last workout</h2>

            <Link to="/workouts" aria-label="Open workouts">
              <ArrowUpRight size={20} />
            </Link>
          </div>

          <div className="dashboardValue">
            {latestWorkout?.name || "No workouts yet"}
          </div>

          {latestWorkout && (
            <p className="dashboardMuted">
              {latestWorkout.type} · {latestWorkout.minutes} min
            </p>
          )}

          <div className="dashboardMuted">
            {workouts.items.length} total workouts
          </div>
        </article>

        {/* AI COACH */}

        <article className="card gradient-purple">
          <div className="dashboardCardHeader">
            <h2><Sparkles size={20} /> AI Coach</h2>
          </div>

          <h2 className="coachTitle">Train smarter.</h2>

          <p className="dashboardMuted">
            Get personalized insights about your workouts,
            nutrition and progress.
          </p>

          <Link to="/ai-coach" className="coachButton">
            Start conversation
            <ArrowUpRight size={18} />
          </Link>
        </article>
      </div>
    </section>
  );
}