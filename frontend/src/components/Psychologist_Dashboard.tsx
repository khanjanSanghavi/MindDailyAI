import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

export interface User {
  id: number;
  name: string;
  email: string;
  severity?: string;
  gathered_data?: Record<string, any> | any;
}


const severityOrder = ["critical", "high", "medium", "low", "none"];

const badgeForSeverity = (s?: string) => {
  if (!s) return <span className="text-gray-400">-</span>;
  const key = s.toLowerCase();
  const map: Record<string, string> = {
    critical: "bg-red-600 text-white",
    high: "bg-orange-500 text-white",
    medium: "bg-yellow-500 text-black",
    low: "bg-emerald-600 text-white",
    none: "bg-gray-700 text-gray-200",
  };
  const cls = map[key] ?? "bg-gray-700 text-gray-200";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}
    >
      {s}
    </span>
  );
};

const smallNumberFormat = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);

const Psychologist_Dashboard: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [infoViewMode, setInfoViewMode] = useState<"manage" | "info">("manage");
  const [psychologist, setPsychologist] = useState({ name: "", email: "" });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  // fetch data
  useEffect(() => {
    setLoading(true);
    axios
      .get("http://127.0.0.1:8000/users/")
      .then((res) => setUsers(Array.isArray(res.data) ? res.data : []))
      .catch(() => {
        console.error("Failed to fetch users");
        toast({ title: "Failed to fetch users" });
      })
      .finally(() => setLoading(false));

    const id = localStorage.getItem("psychologistId");
    if (id) {
      axios
        .get(`http://127.0.0.1:8000/psychologist/${id}`)
        .then((res) =>
          setPsychologist({ name: res.data.name, email: res.data.email })
        )
        .catch(() => {
          console.error("Failed to fetch psychologist profile");
        });
    }

    toast({
      title: "Welcome back!",
      description: `Psychologist dashboard loaded.`,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Derived stats
  const stats = useMemo(() => {
    const total = users.length;
    const severityCounts: Record<string, number> = {
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      none: 0,
    };
    users.forEach((u) => {
      const s = (u.severity ?? "none").toLowerCase();
      if (severityCounts[s] !== undefined) severityCounts[s]++;
      else severityCounts.none++;
    });
    const topSeverity =
      Object.entries(severityCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ??
      "none";
    return { total, severityCounts, topSeverity };
  }, [users]);

  // Chart data arrays
  const donutData = useMemo(() => {
    const order = severityOrder;
    return order.map((k) => ({
      key: k,
      value: stats.severityCounts[k] ?? 0,
    }));
  }, [stats]);

  // small helpers for drawer
  const openDrawerFor = (user: User, mode: "manage" | "info" = "manage") => {
    setSelectedUser(user);
    setInfoViewMode(mode);
    setIsDrawerOpen(true);
    document.body.style.overflow = "hidden";
  };
  const closeDrawer = () => {
    setIsDrawerOpen(false);
    setSelectedUser(null);
    document.body.style.overflow = "";
  };

  // user actions (placeholders mirror previous behavior)
  const handleUpdateUser = async (u?: User) => {
    if (!u) return;
    try {
    const token = localStorage.getItem("accessToken"); 
    await axios.put(
      `http://127.0.0.1:8000/users/${u.id}`,
      {
        name: u.name,
        email: u.email,
        password: ""  
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    toast({ 
      title: "User updated successfully",
      description: `${u.name} profile updated`
    });
    
    // Refresh the users list
    setUsers((prev) =>
      prev.map((user) => (user.id === u.id ? u : user))
    );
    
    closeDrawer();
  } catch (error) {
    toast({ 
      title: "Failed to update user",
      description: error instanceof Error ? error.message : "Unknown error"
    });
  }
  };

  const handleDeleteUser = async (u?: User) => {
     if (!u) return;
  
  try {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      toast({ 
        title: "Authentication required",
        description: "Please log in again"
      });
      return;
    }

    await axios.delete(
      `http://127.0.0.1:8000/users/${u.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    
    toast({ 
      title: "User deleted successfully",
      description: `${u.name} has been removed`
    });
    
    // Remove from users list
    setUsers((prev) => prev.filter((user) => user.id !== u.id));
    
    closeDrawer();
  } catch (error) {
    toast({ 
      title: "Failed to delete user",
      description: error instanceof Error ? error.message : "Unknown error"
    });
  }
  };

  const handleUpdatePsychologist = async () => {
    const id = localStorage.getItem("psychologistId");
    if (!id) return;
    try {
      await axios.put(`http://127.0.0.1:8000/psychologist/${id}`, {
        id: id,
        name: psychologist.name,
        email: psychologist.email,
      });
      toast({ title: "Profile updated successfully" });
      setIsEditing(false);
    } catch {
      toast({ title: "Failed to update profile" });
    }
  };

  const handleDeletePsychologist = async () => {
    const id = localStorage.getItem("psychologistId");
    if (!id) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/psychologist/${id}`);
      toast({ title: "Profile deleted successfully" });
      navigate("/login");
    } catch {
      toast({ title: "Failed to delete profile" });
    }
  };

  const formatGatheredData = (data: any) => {
  if (!data) return "No gathered data available.";

  // If it's a JSON string, parse it
  if (typeof data === "string") {
    try {
      // Replace \n with actual new lines
      return data.replace(/\\n/g, "\n").replace(/\\"/g, '"');
    } catch {
      return data;
    }
  }

  // If it's an object → convert to readable lines
  if (typeof data === "object") {
    return Object.entries(data)
      .map(([key, value]) => `${key}: ${String(value)}`)
      .join("\n");
  }

  return String(data);
};


  // keyboard escape to close drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen) closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDrawerOpen]);

  // minimal loading skeleton component
  const SkeletonCard: React.FC = () => (
    <div className="animate-pulse bg-gray-800 rounded-lg p-4 min-h-[72px]"></div>
  );

  // SVG Donut Chart (simple)
  const DonutChart: React.FC<{ data: { key: string; value: number }[] }> = ({
    data,
  }) => {
    const total = data.reduce((s, d) => s + d.value, 0) || 1;
    const size = 120;
    const radius = size / 2;
    const strokeWidth = 18;
    let cumulative = 0;
    const colors: Record<string, string> = {
      critical: "#ef4444", // red-500
      high: "#fb923c", // orange-400
      medium: "#facc15", // yellow-400
      low: "#10b981", // emerald-500
      none: "#374151", // gray-700
    };
    

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <filter id="shadow">
            <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2" />
          </filter>
        </defs>
        <g transform={`translate(${radius},${radius})`} filter="url(#shadow)">
          {data.map((d, i) => {
            const value = d.value;
            const start = (cumulative / total) * Math.PI * 2;
            cumulative += value;
            const end = (cumulative / total) * Math.PI * 2;
            const large = end - start > Math.PI ? 1 : 0;
            const x1 = Math.cos(start) * (radius - strokeWidth / 2);
            const y1 = Math.sin(start) * (radius - strokeWidth / 2);
            const x2 = Math.cos(end) * (radius - strokeWidth / 2);
            const y2 = Math.sin(end) * (radius - strokeWidth / 2);
            const path = `M ${x1} ${y1} A ${radius - strokeWidth / 2} ${
              radius - strokeWidth / 2
            } 0 ${large} 1 ${x2} ${y2}`;
            const dashLength = (value / total) * Math.PI * 2 * (radius - strokeWidth / 2);
            return (
              <g key={d.key}>
                <path
                  d={path}
                  stroke={colors[d.key]}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  fill="none"
                  opacity={value === 0 ? 0.06 : 1}
                />
              </g>
            );
          })}
          <circle r={radius - strokeWidth - 2} fill="#0b1220" />
          <text
            x="0"
            y="-4"
            textAnchor="middle"
            className="text-xs"
            style={{ fill: "#cbd5e1", fontSize: 12 }}
          >
            {total}
          </text>
          <text
            x="0"
            y="12"
            textAnchor="middle"
            className="text-xs"
            style={{ fill: "#6b7280", fontSize: 11 }}
          >
            Patients
          </text>
        </g>
      </svg>
    );
  };

  // Simple bar chart for severity
  const BarChart: React.FC<{ data: { key: string; value: number }[] }> = ({
    data,
  }) => {
    const max = Math.max(...data.map((d) => d.value), 1);
    const colors: Record<string, string> = {
      critical: "#ef4444",
      high: "#fb923c",
      medium: "#facc15",
      low: "#10b981",
      none: "#374151",
    };
    return (
      <div className="w-full">
        <div className="flex items-end gap-3 h-28">
          {data.map((d) => {
            const h = Math.round((d.value / max) * 100);
            return (
              <div key={d.key} className="flex-1 flex flex-col items-center">
                <div
                  className="w-full rounded-md transition-all duration-500 ease-out"
                  style={{
                    height: `${Math.max(h, 6)}%`,
                    background: colors[d.key],
                    boxShadow: "0 4px 10px rgba(2,6,23,0.6)",
                  }}
                  title={`${d.key}: ${d.value}`}
                />
                <div className="text-xs mt-2 text-gray-300 capitalize">
                  {d.key}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 min-h-screen bg-black text-gray-100">
      {/* Top header */}
      <div className="max-w-[1200px] mx-auto">
        <header className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold">Psychologist Dashboard</h1>
            <p className="text-sm text-gray-400 mt-1">
              Welcome back — manage patients, sessions and reports.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 bg-gray-900 border border-gray-700 rounded-lg p-2">
              <div>
                <div className="text-xs text-gray-400">Signed in as</div>
                <div className="text-sm font-medium">{psychologist.name || "—"}</div>
              </div>
            </div>

            <button
              className="px-3 py-2 rounded-md bg-gray-800 border border-gray-700 text-gray-200 hover:scale-105 transform transition"
              onClick={() => {
                // quick sign out
                localStorage.removeItem("psychologistId");
                navigate("/login");
              }}
              title="Sign out"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Top cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 flex items-center gap-4 transform transition hover:scale-[1.01]">
            <div className="bg-gray-800 p-3 rounded-md">
              <svg className="w-6 h-6 text-gray-200" viewBox="0 0 24 24" fill="none">
                <path d="M12 12c2.5 0 4.5-2 4.5-4.5S14.5 3 12 3 7.5 5 7.5 7.5 9.5 12 12 12z" stroke="#cbd5e1" strokeWidth="1.2"/>
                <path d="M4 20.5c0-3.6 3.6-6.5 8-6.5s8 2.9 8 6.5" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
            </div>
            <div className="flex-1">
              <div className="text-sm text-gray-400">Total patients</div>
              <div className="text-2xl font-semibold">{smallNumberFormat(stats.total)}</div>
            </div>
            <div className="text-sm text-gray-400">{stats.topSeverity?.toUpperCase()}</div>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 flex items-center gap-4 transform transition hover:scale-[1.01]">
            <div className="bg-gray-800 p-3 rounded-md">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                <path d="M12 8v4l3 3" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M21 12A9 9 0 1 1 3 12a9 9 0 0 1 18 0z" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="text-sm text-gray-400">Active severity</div>
              <div className="text-2xl font-semibold">{stats.topSeverity}</div>
            </div>
            <div className="text-sm text-gray-400">{donutData.reduce((s, d) => s + d.value, 0)} total</div>
          </div>

          <div className="bg-gray-900 border border-gray-700 rounded-lg p-4 flex items-center gap-4 transform transition hover:scale-[1.01]">
            <div className="bg-gray-800 p-3 rounded-md">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                <path d="M3 7h18" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M6 11h12" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M9 15h6" stroke="#6b7280" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex-1">
              <div className="text-sm text-gray-400">Quick actions</div>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-3 py-1 rounded bg-blue-600 text-white text-sm hover:brightness-105 transform transition"
                >
                  Edit profile
                </button>
                <button
                  onClick={() => {
                    const stub = {
                      id: 0,
                      name: "Demo Patient",
                      email: "demo@example.com",
                      severity: "low",
                      gathered_data: {},
                    };
                    setUsers((prev) => [stub, ...prev]);
                    toast({ title: "Added demo patient (local only)" });
                  }}
                  className="px-3 py-1 rounded bg-gray-700 text-white text-sm hover:brightness-105 transform transition"
                >
                  Add demo
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Middle area: charts + patient list */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 bg-gray-900 border border-gray-700 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Patients</h2>
              <div className="text-sm text-gray-400">Manage your list</div>
            </div>

            <div className="overflow-x-auto rounded-md">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-800">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                      Severity
                    </th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-200 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-black divide-y divide-gray-700">
                  {loading ? (
                    <>
                      <tr><td colSpan={4} className="p-4"><SkeletonCard/></td></tr>
                      <tr><td colSpan={4} className="p-4"><SkeletonCard/></td></tr>
                    </>
                  ) : users.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-center text-gray-400">
                        No patients found.
                      </td>
                    </tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-900 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-gray-100">{user.name}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-gray-100">{user.email}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{badgeForSeverity(user.severity)}</td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex gap-2">
                            <button
                              onClick={() => openDrawerFor(user, "info")}
                              className="px-3 py-1 rounded bg-blue-500 text-white text-sm hover:brightness-105 transform transition"
                            >
                              More
                            </button>
                            <button
                              onClick={() => openDrawerFor(user, "manage")}
                              className="px-3 py-1 rounded bg-gray-700 text-white text-sm hover:brightness-105 transform transition"
                            >
                              Manage
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right column: charts */}
          <aside className="bg-gray-900 border border-gray-700 rounded-lg p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Severity Distribution</h3>
              <div className="text-xs text-gray-400">Live</div>
            </div>

            <div className="flex items-center gap-4">
              <div>
                <DonutChart data={donutData} />
              </div>
              <div className="flex-1">
                <BarChart data={donutData} />
              </div>
            </div>

            <div className="mt-2">
              <ul className="space-y-2">
                {donutData.map((d) => (
                  <li key={d.key} className="flex items-center justify-between text-sm text-gray-300">
                    <div className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full" style={{
                        background:
                          d.key === "critical" ? "#ef4444" :
                          d.key === "high" ? "#fb923c" :
                          d.key === "medium" ? "#facc15" :
                          d.key === "low" ? "#10b981" : "#374151"
                      }} />
                      <span className="capitalize">{d.key}</span>
                    </div>
                    <div className="font-medium">{d.value}</div>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        {/* Profile Card & Edit */}
        <section className="bg-gray-900 border border-gray-700 rounded-lg p-4 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center text-xl font-semibold text-gray-200">
                {psychologist.name ? psychologist.name.charAt(0).toUpperCase() : "P"}
              </div>
              <div>
                <div className="text-sm text-gray-400">Account</div>
                <div className="text-lg font-semibold">{psychologist.name || "—"}</div>
                <div className="text-sm text-gray-400">{psychologist.email || "—"}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isEditing ? (
                <>
                  <input
                    className="px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                    value={psychologist.name}
                    onChange={(e) => setPsychologist((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Name"
                  />
                  <input
                    className="px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                    value={psychologist.email}
                    onChange={(e) => setPsychologist((p) => ({ ...p, email: e.target.value }))}
                    placeholder="Email"
                  />
                  <button onClick={handleUpdatePsychologist} className="px-4 py-2 bg-green-600 rounded text-white">Save</button>
                  <button onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-700 rounded text-white">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={() => setIsEditing(true)} className="px-4 py-2 bg-blue-600 rounded text-white">Edit Profile</button>
                  <button onClick={handleDeletePsychologist} className="px-4 py-2 bg-red-600 rounded text-white">Delete Account</button>
                </>
              )}
            </div>
          </div>
        </section>

        {/* footer small */}
        <footer className="text-center text-xs text-gray-500 mt-6">
          Built with care • MindDaily
        </footer>
      </div>

      {/* Right-side sliding drawer */}
      <div
        aria-hidden={!isDrawerOpen}
        className={`fixed inset-y-0 right-0 z-50 w-full sm:w-[480px] transform transition-transform duration-400 ease-in-out pointer-events-auto ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* overlay */}
        <div
          className={`fixed inset-0 bg-black bg-opacity-60 transition-opacity duration-300 ${isDrawerOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={closeDrawer}
        />

        <div className="relative h-full ml-auto">
          <div className="h-full bg-gray-900 border-l border-gray-700 shadow-xl p-6 overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold">
                  {infoViewMode === "manage" ? "Manage profile" : "User details"}
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  {selectedUser ? selectedUser.name : "No user selected"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="px-3 py-1 rounded bg-gray-700 text-white"
                  onClick={() =>
                    selectedUser ? handleUpdateUser(selectedUser) : null
                  }
                >
                  Save
                </button>
                <button
                  className="px-3 py-1 rounded bg-gray-700 text-white"
                  onClick={closeDrawer}
                >
                  Close
                </button>
              </div>
            </div>

            <div className="mt-6">
              {infoViewMode === "info" ? (
                <>
                  <div className="space-y-3">
                    <div className="text-sm text-gray-400">Name</div>
                    <div className="text-base font-medium">{selectedUser?.name}</div>

                    <div className="text-sm text-gray-400 mt-3">Email</div>
                    <div className="text-base">{selectedUser?.email}</div>

                    <div className="text-sm text-gray-400 mt-3">Severity</div>
                    <div className="text-base">{selectedUser?.severity ?? "N/A"}</div>

                    <div className="text-sm text-gray-400 mt-3">Gathered Data</div>
                    {selectedUser?.gathered_data ? (
                     <div className="bg-gray-800 p-3 rounded text-sm text-gray-200 whitespace-pre-line leading-relaxed">
  {formatGatheredData(selectedUser?.gathered_data)}
</div>

                    ) : (
                      <div className="text-gray-400">No gathered data available</div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  {/* Manage mode: editable fields */}
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-gray-400">Name</label>
                      <input
                        className="w-full mt-2 px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                        value={selectedUser?.name ?? ""}
                        onChange={(e) =>
                          setSelectedUser((prev) =>
                            prev ? { ...prev, name: e.target.value } : prev
                          )
                        }
                      />
                    </div>

                    <div>
                      <label className="text-sm text-gray-400">Email</label>
                      <input
                        className="w-full mt-2 px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                        value={selectedUser?.email ?? ""}
                        onChange={(e) =>
                          setSelectedUser((prev) =>
                            prev ? { ...prev, email: e.target.value } : prev
                          )
                        }
                      />
                    </div>

                    <div>
                      <label className="text-sm text-gray-400">Severity</label>
                      <select
                        className="w-full mt-2 px-3 py-2 rounded bg-gray-800 border border-gray-700 text-white"
                        value={selectedUser?.severity ?? "none"}
                        onChange={(e) =>
                          setSelectedUser((prev) =>
                            prev ? { ...prev, severity: e.target.value } : prev
                          )
                        }
                      >
                        <option value="critical">critical</option>
                        <option value="high">high</option>
                        <option value="medium">medium</option>
                        <option value="low">low</option>
                        <option value="none">none</option>
                      </select>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleUpdateUser(selectedUser ?? undefined)}
                        className="px-4 py-2 bg-green-600 rounded text-white"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => handleDeleteUser(selectedUser ?? undefined)}
                        className="px-4 py-2 bg-red-600 rounded text-white"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => setInfoViewMode("info")}
                        className="px-4 py-2 bg-gray-700 rounded text-white"
                      >
                        Switch to Info
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Psychologist_Dashboard;
