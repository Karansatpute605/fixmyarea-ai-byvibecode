import React from "react";
import { ClipboardList, CheckCircle2, AlertCircle, RefreshCw, BarChart2 } from "lucide-react";
import { CivicIssue, IssueStatus } from "../types";

interface DashboardStatsProps {
  issues: CivicIssue[];
  darkMode: boolean;
}

export default function DashboardStats({ issues, darkMode }: DashboardStatsProps) {
  const total = issues.length;
  const resolved = issues.filter((i) => i.status === IssueStatus.RESOLVED).length;
  const pending = issues.filter((i) => i.status === IssueStatus.PENDING).length;
  const inProgress = issues.filter((i) => i.status === IssueStatus.IN_PROGRESS).length;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;

  const cards = [
    {
      id: "stat-total",
      title: "Total Civic Reports",
      value: total,
      description: "Submitted in current session",
      icon: ClipboardList,
      color: "blue",
      darkBg: "bg-blue-950/30 text-blue-400 border-blue-900/40",
      lightBg: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      id: "stat-resolved",
      title: "Resolved Issues",
      value: resolved,
      description: `${resolutionRate}% civic closure rate`,
      icon: CheckCircle2,
      color: "green",
      darkBg: "bg-emerald-950/30 text-emerald-400 border-emerald-900/40",
      lightBg: "bg-emerald-50 text-emerald-600 border-emerald-100",
    },
    {
      id: "stat-pending",
      title: "Pending Attention",
      value: pending,
      description: "Awaiting municipal dispatch",
      icon: AlertCircle,
      color: "yellow",
      darkBg: "bg-amber-950/30 text-amber-400 border-amber-900/40",
      lightBg: "bg-amber-50 text-amber-600 border-amber-100",
    },
    {
      id: "stat-inprogress",
      title: "In Progress",
      value: inProgress,
      description: "Engineers on-ground",
      icon: RefreshCw,
      color: "indigo",
      darkBg: "bg-indigo-950/30 text-indigo-400 border-indigo-900/40",
      lightBg: "bg-indigo-50 text-indigo-600 border-indigo-100",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            id={card.id}
            key={card.title}
            className={`p-4 rounded-2xl border transition-all duration-300 hover:shadow-md hover:scale-[1.02] ${
              darkMode
                ? "bg-neutral-900/40 border-neutral-800 text-neutral-100"
                : "bg-white border-neutral-200 text-neutral-800"
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-xs font-semibold uppercase tracking-wider ${
                darkMode ? "text-neutral-400" : "text-neutral-500"
              }`}>
                {card.title}
              </span>
              <div className={`p-2 rounded-xl border ${darkMode ? card.darkBg : card.lightBg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl md:text-3xl font-display font-bold tracking-tight">
                {card.value}
              </span>
              <span className={`text-xs ${darkMode ? "text-neutral-500" : "text-neutral-400"}`}>
                reports
              </span>
            </div>

            <p className={`text-xs mt-1 font-medium ${
              card.color === "green" 
                ? (darkMode ? "text-emerald-400" : "text-emerald-600")
                : card.color === "yellow" 
                ? (darkMode ? "text-amber-400" : "text-amber-600")
                : (darkMode ? "text-neutral-400" : "text-neutral-500")
            }`}>
              {card.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
