import React, { useState } from "react";
import {
  Download,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  GraduationCap,
  Users,
  Trash2,
} from "lucide-react";
import { getLogs, getVisitors, clearAllLogs } from "../utils/storage";

export function GateActivityLogs({ refreshTrigger }) {
  const [logs, setLogs] = useState(getLogs());
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  React.useEffect(() => {
    setLogs(getLogs());
  }, [refreshTrigger]);

  const visitors = getVisitors();

  // Metrics
  const totalEntries = logs.filter((l) => l.type === "ENTRY").length;
  const totalExits = logs.filter((l) => l.type === "EXIT").length;
  const activeVisitorsInside = visitors.filter((v) => v.status === "INSIDE").length;
  const studentEntries = logs.filter((l) => l.category === "Student" && l.type === "ENTRY").length;

  const filteredLogs = logs.filter((log) => {
    const matchesCategory =
      filterCategory === "ALL" ? true : log.category.toUpperCase() === filterCategory;
    const matchesSearch =
      log.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.personId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.branch.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const exportToCSV = () => {
    const headers = [
      "Log ID",
      "Timestamp",
      "Person ID / Roll No",
      "Name",
      "Category",
      "Branch / Dept",
      "Movement Type",
      "Method",
      "Gate",
    ];
    const rows = filteredLogs.map((l) => [
      l.id,
      new Date(l.timestamp).toLocaleString(),
      l.personId,
      `"${l.name}"`,
      l.category,
      `"${l.branch}"`,
      l.type,
      l.method,
      `"${l.gate || "Gate No. 1"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `iet_davv_gate_security_log_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearLogs = () => {
    if (window.confirm("Are you sure you want to clear all gate activity logs?")) {
      clearAllLogs();
      setLogs([]);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5 pb-20 lg:pb-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Gate Entries</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{totalEntries}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Today's campus entries</p>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Students Verified</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700">{studentEntries}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Active B.Tech / M.Tech</p>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Active Visitors Inside</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-700">{activeVisitorsInside}</div>
          <p className="text-[11px] text-amber-600 font-medium mt-0.5">Currently on campus</p>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold">Total Campus Exits</span>
            <div className="p-2 rounded-xl bg-slate-100 text-slate-600">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-700">{totalExits}</div>
          <p className="text-[11px] text-slate-400 mt-0.5">Logged checkout records</p>
        </div>
      </div>

      {/* Table & Controls Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {/* Header Controls */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
              <button
                onClick={() => setFilterCategory("ALL")}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterCategory === "ALL" ? "bg-white text-slate-900 shadow-sm" : ""
                }`}
              >
                All Movements ({logs.length})
              </button>
              <button
                onClick={() => setFilterCategory("STUDENT")}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterCategory === "STUDENT" ? "bg-white text-slate-900 shadow-sm" : ""
                }`}
              >
                Students
              </button>
              <button
                onClick={() => setFilterCategory("VISITOR")}
                className={`px-3 py-1.5 rounded-lg transition-colors ${
                  filterCategory === "VISITOR" ? "bg-white text-slate-900 shadow-sm" : ""
                }`}
              >
                Visitors
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search log records..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 bg-slate-50"
              />
            </div>

            <button
              onClick={exportToCSV}
              className="flex items-center space-x-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-colors shrink-0"
              title="Download CSV Report"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            {logs.length > 0 && (
              <button
                onClick={handleClearLogs}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0"
                title="Clear Logs"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Log Entries Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Person Name</th>
                <th className="px-4 py-3">ID / Roll No</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Branch / Reason</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3 text-right">Gate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map((log) => {
                const isEntry = log.type === "ENTRY";
                const isStudent = log.category === "Student";
                const isVisitor = log.category === "Visitor";

                return (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900 whitespace-nowrap">
                      {log.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-blue-700 font-semibold whitespace-nowrap">
                      {log.personId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isStudent
                            ? "bg-blue-100 text-blue-800"
                            : isVisitor
                            ? "bg-amber-100 text-amber-800"
                            : "bg-purple-100 text-purple-800"
                        }`}
                      >
                        {log.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                      {log.branch}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center space-x-1 font-bold ${
                          isEntry ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {isEntry ? (
                          <ArrowDownLeft className="w-3.5 h-3.5" />
                        ) : (
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        )}
                        <span>{log.type}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap font-mono text-[11px]">
                      {log.method}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-400 whitespace-nowrap">
                      {log.gate || "Gate No. 1"}
                    </td>
                  </tr>
                );
              })}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No matching activity logs found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
