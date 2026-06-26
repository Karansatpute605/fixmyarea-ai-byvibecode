import React, { useState } from "react";
import { 
  Trash2, 
  ThumbsUp, 
  MapPin, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Hammer, 
  Trash, 
  Lightbulb, 
  Droplet, 
  Volume2, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  Wrench,
  Wrench as ToolIcon
} from "lucide-react";
import { CivicIssue, IssueType, IssueStatus, IssueSeverity } from "../types";

interface IssueCardProps {
  issue: CivicIssue;
  onUpdateIssue: (updated: CivicIssue) => void;
  onDeleteIssue: (id: string) => void;
  onSelectLocation: (loc: string) => void;
  darkMode: boolean;
}

// Icon mapper for different civic issue types
const getIssueIcon = (type: IssueType) => {
  switch (type) {
    case IssueType.POTHOLE:
      return Hammer;
    case IssueType.GARBAGE:
      return Trash2;
    case IssueType.STREET_LIGHT:
      return Lightbulb;
    case IssueType.WATER_SUPPLY:
      return Droplet;
    case IssueType.DRAINAGE:
      return Wrench;
    case IssueType.NOISE:
      return Volume2;
    default:
      return Activity;
  }
};

// Status badge styling
const getStatusBadgeStyles = (status: IssueStatus, darkMode: boolean) => {
  switch (status) {
    case IssueStatus.RESOLVED:
      return darkMode 
        ? "bg-emerald-950/40 text-emerald-400 border border-emerald-800/60" 
        : "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case IssueStatus.IN_PROGRESS:
      return darkMode 
        ? "bg-indigo-950/40 text-indigo-400 border border-indigo-800/60" 
        : "bg-indigo-50 text-indigo-700 border border-indigo-200";
    case IssueStatus.PENDING:
    default:
      return darkMode 
        ? "bg-amber-950/40 text-amber-400 border border-amber-800/60" 
        : "bg-amber-50 text-amber-700 border border-amber-200";
  }
};

// Severity badge styling
const getSeverityStyles = (severity: IssueSeverity, darkMode: boolean) => {
  switch (severity) {
    case IssueSeverity.CRITICAL:
      return "bg-rose-500 text-white font-semibold";
    case IssueSeverity.HIGH:
      return "bg-orange-500 text-white font-semibold";
    case IssueSeverity.MEDIUM:
      return darkMode ? "bg-amber-900/40 text-amber-300" : "bg-amber-100 text-amber-800";
    case IssueSeverity.LOW:
    default:
      return darkMode ? "bg-neutral-800 text-neutral-400" : "bg-neutral-100 text-neutral-600";
  }
};

export default function IssueCard({
  issue,
  onUpdateIssue,
  onDeleteIssue,
  onSelectLocation,
  darkMode
}: IssueCardProps) {
  const [showAiDiagnostics, setShowAiDiagnostics] = useState(false);
  const [isUpvoting, setIsUpvoting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const IssueIcon = getIssueIcon(issue.type);
  const formattedDate = new Date(issue.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

  // Handle live upvoting via Express PATCH API
  const handleUpvote = async () => {
    if (isUpvoting) return;
    setIsUpvoting(true);
    try {
      const response = await fetch(`/api/issues/${issue.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upvote: true })
      });
      if (response.ok) {
        const updated = await response.json();
        onUpdateIssue(updated);
      }
    } catch (err) {
      console.error("Upvote failed:", err);
    } finally {
      setIsUpvoting(false);
    }
  };

  // Change issue status via Express PATCH API
  const handleStatusChange = async (newStatus: IssueStatus) => {
    if (isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    try {
      const response = await fetch(`/api/issues/${issue.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        const updated = await response.json();
        onUpdateIssue(updated);
      }
    } catch (err) {
      console.error("Status update failed:", err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Delete issue via Express DELETE API
  const handleDelete = async () => {
    if (isDeleting) return;
    if (!window.confirm("Are you sure you want to permanently delete this public report?")) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/issues/${issue.id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        onDeleteIssue(issue.id);
      }
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      id={`issue-card-${issue.id}`}
      className={`rounded-2xl border p-5 transition-all duration-300 hover:shadow-md ${
        darkMode 
          ? "border-neutral-800 bg-neutral-900/30 text-neutral-100" 
          : "border-neutral-200 bg-white text-neutral-800"
      }`}
    >
      {/* Top Header Row */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          {/* Issue Type Circle Indicator */}
          <div className={`p-2.5 rounded-xl border ${
            darkMode 
              ? "bg-neutral-800 border-neutral-700 text-indigo-400" 
              : "bg-indigo-50 border-indigo-100/50 text-indigo-600"
          }`}>
            <IssueIcon className="h-5 w-5" />
          </div>
          
          <div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-display font-bold text-base tracking-tight leading-none">
                {issue.type}
              </span>
              <span className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded ${getSeverityStyles(issue.severity, darkMode)}`}>
                {issue.severity}
              </span>
            </div>
            
            <button
              onClick={() => onSelectLocation(issue.location)}
              className={`flex items-center gap-1 text-xs mt-1 font-medium transition-all ${
                darkMode ? "text-neutral-400 hover:text-amber-400" : "text-neutral-500 hover:text-indigo-600"
              }`}
            >
              <MapPin className="h-3 w-3 text-amber-500 shrink-0" />
              <span className="truncate max-w-[180px] md:max-w-xs block text-left">
                {issue.location}
              </span>
            </button>
          </div>
        </div>

        {/* Status Badge */}
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold shrink-0 select-none ${getStatusBadgeStyles(issue.status, darkMode)}`}>
          {issue.status}
        </span>
      </div>

      {/* Main Issue Content */}
      <p className={`text-sm leading-relaxed mb-4 ${darkMode ? "text-neutral-300" : "text-neutral-600"}`}>
        {issue.description}
      </p>

      {/* Extra details (Upvotes + collapsable AI block) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-300/10 mb-3">
        <div className="flex items-center gap-2">
          {/* Upvote Button */}
          <button
            onClick={handleUpvote}
            disabled={isUpvoting}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
              darkMode 
                ? "border-neutral-800 bg-neutral-800/40 hover:bg-neutral-800 text-neutral-300" 
                : "border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-600"
            }`}
          >
            <ThumbsUp className={`h-3.5 w-3.5 ${isUpvoting ? "animate-bounce" : ""}`} />
            <span>Upvote ({issue.upvotes || 0})</span>
          </button>

          {/* Date Submitted */}
          <div className={`flex items-center gap-1 text-[11px] ${darkMode ? "text-neutral-500" : "text-neutral-400"}`}>
            <Clock className="h-3 w-3" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* AI diagnostic Toggle Button */}
        <button
          onClick={() => setShowAiDiagnostics(!showAiDiagnostics)}
          className={`flex items-center gap-1 text-xs px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
            showAiDiagnostics
              ? (darkMode ? "bg-indigo-950/40 border-indigo-900/60 text-indigo-300" : "bg-indigo-50 border-indigo-200 text-indigo-700")
              : (darkMode ? "border-neutral-800 bg-neutral-900/40 hover:bg-neutral-800 text-indigo-400" : "border-neutral-200 bg-white hover:bg-neutral-50 text-indigo-600")
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>AI Insights</span>
          {showAiDiagnostics ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* AI Collapsible Diagnostic Block */}
      {showAiDiagnostics && (
        <div className={`p-4 rounded-xl border text-xs leading-relaxed mb-4 space-y-2 animate-fadeIn ${
          darkMode ? "bg-neutral-950/40 border-indigo-950/80 text-indigo-200" : "bg-indigo-50/20 border-indigo-100/60 text-indigo-900"
        }`}>
          <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide text-[10px]">
            <Sparkles className="h-3.5 w-3.5" />
            Gemini AI Incident Diagnosis
          </div>
          <div>
            <span className="font-semibold block text-[10px] uppercase text-neutral-400 dark:text-neutral-500">
              Dispatched Priority / Severity Analysis:
            </span>
            <span>{issue.aiPriorityAnalysis}</span>
          </div>
          <div>
            <span className="font-semibold block text-[10px] uppercase text-neutral-400 dark:text-neutral-500">
              On-Ground Recommended Action:
            </span>
            <span className="font-medium text-neutral-800 dark:text-neutral-100">{issue.aiRecommendedAction}</span>
          </div>
          
          {/* Subtags */}
          <div className="flex flex-wrap gap-1 pt-1">
            {issue.aiSuggestedTags?.map((tag, idx) => (
              <span 
                key={idx} 
                className={`px-2 py-0.5 rounded-md font-mono text-[10px] ${
                  darkMode ? "bg-indigo-950/40 border border-indigo-900 text-indigo-300" : "bg-indigo-100/50 text-indigo-800"
                }`}
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Municipal Workflow Controls for testing & interactive completeness */}
      <div className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2.5 ${
        darkMode ? "bg-neutral-950/20 border-neutral-800/80" : "bg-neutral-50 border-neutral-100"
      }`}>
        <span className={`text-[10px] uppercase font-bold tracking-wider ${darkMode ? "text-neutral-500" : "text-neutral-400"}`}>
          Municipal Workflow:
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          {issue.status !== IssueStatus.PENDING && (
            <button
              onClick={() => handleStatusChange(IssueStatus.PENDING)}
              disabled={isUpdatingStatus}
              className="text-[10px] font-semibold px-2 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/20 transition-all cursor-pointer"
            >
              Revert Pending
            </button>
          )}
          {issue.status !== IssueStatus.IN_PROGRESS && (
            <button
              onClick={() => handleStatusChange(IssueStatus.IN_PROGRESS)}
              disabled={isUpdatingStatus}
              className="text-[10px] font-semibold px-2 py-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-500 border border-indigo-500/20 transition-all cursor-pointer"
            >
              Set In-Progress
            </button>
          )}
          {issue.status !== IssueStatus.RESOLVED && (
            <button
              onClick={() => handleStatusChange(IssueStatus.RESOLVED)}
              disabled={isUpdatingStatus}
              className="text-[10px] font-semibold px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 transition-all cursor-pointer"
            >
              Mark Resolved
            </button>
          )}
          
          <div className="h-4 w-[1px] bg-neutral-300/20 mx-1"></div>

          {/* Delete civic ticket */}
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-[10px] font-semibold px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 transition-all ml-auto cursor-pointer"
            title="Delete public ticket"
          >
            <Trash className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
