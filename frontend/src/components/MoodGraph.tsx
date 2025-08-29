import { useEffect, useState } from "react";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from "recharts";

interface MoodEntry {
  day: string;
  mood: number;
  sentiment: number;
}

export function MoodGraph() {
  const [data, setData] = useState<MoodEntry[]>(() => {
    const saved = localStorage.getItem("moodData");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    // Function to add new mood data dynamically
    const addMoodPoint = () => {
      const today = new Date().toLocaleDateString("en-US", { weekday: "short" });
      const moodScore = Math.floor(Math.random() * 4) + 6; // 6–9 mood
      const newEntry = {
        day: today,
        mood: moodScore,
        sentiment: moodScore * 10,
      };

      const updated = [...data, newEntry];
      if (updated.length > 7) updated.shift(); // keep last 7 days

      setData(updated);
      localStorage.setItem("moodData", JSON.stringify(updated));
    };

    // Run every 5 seconds (simulate new data)
    const interval = setInterval(addMoodPoint, 5000);

    return () => clearInterval(interval);
  }, [data]);

  return (
    <div className="therapy-card">
      <h3 className="text-lg font-semibold mb-4 text-foreground">Weekly Mood Trends</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            />
            <YAxis
              domain={[0, 10]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
            />
            <Line
              type="monotone"
              dataKey="mood"
              stroke="hsl(var(--primary))"
              strokeWidth={3}
              dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex justify-between text-xs text-muted-foreground mt-2">
        <span>
          Current: {data.length ? data[data.length - 1].mood.toFixed(1) : "--"}/10
        </span>
        <span>
          7-day average:{" "}
          {data.length
            ? (data.reduce((acc, d) => acc + d.mood, 0) / data.length).toFixed(1)
            : "--"}/10
        </span>
      </div>
    </div>
  );
}
