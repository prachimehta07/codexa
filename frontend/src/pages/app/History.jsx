import { useEffect, useState, useMemo } from "react";
import api from "../../api/axios.js";
import Card from "../../components/ui/Card.jsx";
import Loading from "../../components/ui/Loading.jsx";

const STATUS_COLORS = {
  Accepted: "bg-app-green",
  "Wrong Answer": "bg-app-orange",
  "Time Limit Exceeded": "bg-app-yellow",
  "Runtime Error": "bg-app-red",
  "Compilation Error": "bg-red-700",
  Rejected: "bg-gray-600",
  Pending: "bg-app-yellow"
};

const STATUS_LABELS = {
  Accepted: "Solved",
  "Wrong Answer": "Wrong Answer",
  "Time Limit Exceeded": "TLE",
  "Runtime Error": "Runtime Error",
  "Compilation Error": "Compilation Error",
  Rejected: "Rejected",
  Pending: "Pending"
};

function getLast12Months() {
  const months = [];
  const today = new Date();

  for (let i = 11; i >= 0; i--) {
    const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const year = date.getFullYear();
    const month = date.getMonth();
    const monthName = date.toLocaleString("default", { month: "short" });
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const weeks = [];
    let currentWeek = [];

    // Find the first day of the week (0 = Sunday)
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    for (let d = 0; d < firstDayOfMonth; d++) {
      currentWeek.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      currentWeek.push(dateStr);

      if (currentWeek.length === 7) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      while (currentWeek.length < 7) {
        currentWeek.push(null);
      }
      weeks.push(currentWeek);
    }

    months.push({ name: `${monthName} ${year}`, weeks, year, month });
  }

  return months;
}

export default function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      setLoading(true);
      try {
        const { data } = await api.get("/users/history");
        setHistory(data || []);
      } catch (error) {
        console.error("Failed to load history", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const historyMap = useMemo(() => {
    const map = {};
    for (const entry of history) {
      map[entry.date] = entry;
    }
    return map;
  }, [history]);

  const months = useMemo(() => getLast12Months(), []);

  if (loading) return <Loading label="Loading history" />;

  const totalSolved = history.filter(h => h.solved).length;
  const totalAttempts = history.length;

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-app-text">Submission History</h2>
          <p className="mt-1 text-sm text-app-muted">
            {totalSolved} solved / {totalAttempts} attempted
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        {Object.entries(STATUS_LABELS).map(([status, label]) => (
          <div key={status} className="flex items-center gap-1">
            <div className={`h-3 w-3 rounded-sm ${STATUS_COLORS[status] || "bg-app-border"}`} />
            <span className="text-app-muted">{label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1">
          <div className="h-3 w-3 rounded-sm bg-app-border" />
          <span className="text-app-muted">No submission</span>
        </div>
      </div>

      {history.length === 0 ? (
        <p className="mt-6 text-sm text-app-muted">
          No submissions yet. Solve today's problem to start your streak.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <div className="flex gap-4">
            <div className="flex flex-col justify-around py-1">
              <span className="text-xs text-app-muted"></span>
              <span className="text-xs text-app-muted">Mon</span>
              <span className="text-xs text-app-muted"></span>
              <span className="text-xs text-app-muted">Wed</span>
              <span className="text-xs text-app-muted"></span>
              <span className="text-xs text-app-muted">Fri</span>
              <span className="text-xs text-app-muted"></span>
            </div>
            <div className="flex gap-1">
              {months.map((month, idx) => (
                <div key={idx} className="flex flex-col gap-1">
                  <span className="text-xs text-app-muted">{month.name}</span>
                  <div className="flex flex-col gap-1">
                    {month.weeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex gap-1">
                        {week.map((dateStr, dIdx) => (
                          <div
                            key={dIdx}
                            className={`h-3 w-3 rounded-sm ${
                              dateStr
                                ? historyMap[dateStr]
                                  ? STATUS_COLORS[historyMap[dateStr].status] || "bg-app-green"
                                  : "bg-app-border"
                                : "bg-transparent"
                            }`}
                            title={
                              dateStr
                                ? historyMap[dateStr]
                                  ? `${dateStr} - ${historyMap[dateStr].problemTitle} (${STATUS_LABELS[historyMap[dateStr].status] || historyMap[dateStr].status})`
                                  : `${dateStr} - No submission`
                                : ""
                            }
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}