import React, { useState } from "react";
import { Sparkles, MapPin, Clipboard, AlertTriangle, Loader2, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { IssueType, IssueSeverity } from "../types";

interface ReportFormProps {
  onIssueCreated: (newIssue: any) => void;
  darkMode: boolean;
}

const PUNE_NEIGHBORHOODS = [
  "Senapati Bapat Road",
  "FC Road",
  "Koregaon Park",
  "Viman Nagar",
  "Kothrud",
  "Kalyani Nagar",
  "Baner",
  "Hadapsar",
  "Deccan Gymkhana",
  "Hinjewadi"
];

export default function ReportForm({ onIssueCreated, darkMode }: ReportFormProps) {
  // Form fields
  const [issueType, setIssueType] = useState<IssueType | "">("");
  const [location, setLocation] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<IssueSeverity>(IssueSeverity.MEDIUM);

  // AI-generated states to submit
  const [aiSuggestedTags, setAiSuggestedTags] = useState<string[]>([]);
  const [aiPriorityAnalysis, setAiPriorityAnalysis] = useState("");
  const [aiRecommendedAction, setAiRecommendedAction] = useState("");

  // UI Status
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [aiAnalyzedSuccessfully, setAiAnalyzedSuccessfully] = useState(false);

  // Trigger server-side Gemini API categorization
  const handleAiCategorize = async () => {
    if (!description.trim()) {
      setErrorMessage("Please enter a description of the issue first for AI to analyze.");
      return;
    }

    setIsAiAnalyzing(true);
    setErrorMessage("");
    setAiAnalyzedSuccessfully(false);

    try {
      const response = await fetch("/api/categorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description })
      });

      if (!response.ok) {
        throw new Error("Failed to connect to the Gemini API server.");
      }

      const data = await response.json();
      
      // Auto-fill form fields with AI suggestions
      if (data.type) setIssueType(data.type as IssueType);
      if (data.severity) setSeverity(data.severity as IssueSeverity);
      if (data.aiSuggestedTags) setAiSuggestedTags(data.aiSuggestedTags);
      if (data.aiPriorityAnalysis) setAiPriorityAnalysis(data.aiPriorityAnalysis);
      if (data.aiRecommendedAction) setAiRecommendedAction(data.aiRecommendedAction);
      
      setAiAnalyzedSuccessfully(true);
      
      // Attempt to extract Pune neighborhood if included in text
      const foundHood = PUNE_NEIGHBORHOODS.find(hood => 
        description.toLowerCase().includes(hood.toLowerCase())
      );
      if (foundHood && !location) {
        setLocation(foundHood);
      }
    } catch (error: any) {
      console.error(error);
      setErrorMessage("Gemini AI categorization failed. You can still fill the form manually.");
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!issueType) {
      setErrorMessage("Please select an Issue Type.");
      return;
    }
    if (!location.trim()) {
      setErrorMessage("Please provide a Location in Pune.");
      return;
    }
    if (!description.trim()) {
      setErrorMessage("Please enter a Description.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: issueType,
          location,
          description,
          severity,
          status: "Pending",
          aiSuggestedTags: aiSuggestedTags.length > 0 ? aiSuggestedTags : [issueType],
          aiPriorityAnalysis: aiPriorityAnalysis || "Normal municipal verification needed.",
          aiRecommendedAction: aiRecommendedAction || "Dispatch standard inspector to location."
        })
      });

      if (!response.ok) {
        throw new Error("Failed to submit civic report to server.");
      }

      const newIssue = await response.json();
      onIssueCreated(newIssue);
      
      setSuccessMessage("Civic issue successfully reported to Pune Municipal database!");
      
      // Reset form
      setIssueType("");
      setLocation("");
      setDescription("");
      setSeverity(IssueSeverity.MEDIUM);
      setAiSuggestedTags([]);
      setAiPriorityAnalysis("");
      setAiRecommendedAction("");
      setAiAnalyzedSuccessfully(false);
    } catch (error: any) {
      console.error(error);
      setErrorMessage("Failed to submit report. Please check server connections.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      id="report-issue-form-container"
      className={`rounded-2xl border p-5 md:p-6 shadow-sm transition-all duration-300 ${
        darkMode 
          ? "border-neutral-800 bg-neutral-900/50 text-neutral-100" 
          : "border-neutral-200 bg-white text-neutral-800"
      }`}
    >
      <div className="flex items-center gap-2 mb-4">
        <div className={`p-2 rounded-lg ${darkMode ? "bg-indigo-950/40 text-indigo-400" : "bg-indigo-50 text-indigo-600"}`}>
          <Clipboard className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-lg">Report New Civic Issue</h3>
          <p className={`text-xs ${darkMode ? "text-neutral-400" : "text-neutral-500"}`}>
            Describe standard issue, scan with Gemini AI, and file a public municipal ticket
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* RAW DESCRIPTION & AI SCAN TRIGGERS */}
        <div>
          <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
            darkMode ? "text-neutral-400" : "text-neutral-500"
          }`}>
            Issue Description *
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="e.g., A street light near Marriott Hotel on Senapati Bapat Road has been broken for 3 days and there's a big pile of uncollected garbage right under it..."
            className={`w-full text-sm px-3.5 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all resize-none ${
              darkMode 
                ? "border-neutral-800 bg-neutral-950/60 text-neutral-100 focus:ring-indigo-500/50 focus:border-indigo-500" 
                : "border-neutral-300 bg-white text-neutral-900 focus:ring-indigo-500/30 focus:border-indigo-600"
            }`}
            required
          />
          <div className="flex justify-end mt-1.5">
            <button
              type="button"
              disabled={isAiAnalyzing || isSubmitting || !description.trim()}
              onClick={handleAiCategorize}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl transition-all cursor-pointer ${
                description.trim() 
                  ? (darkMode 
                      ? "bg-indigo-950/40 text-indigo-300 border border-indigo-900 hover:bg-indigo-900/30" 
                      : "bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100/50")
                  : (darkMode ? "text-neutral-600 border border-neutral-800 bg-neutral-950/20 cursor-not-allowed" : "text-neutral-400 border border-neutral-200 bg-neutral-50 cursor-not-allowed")
              }`}
            >
              {isAiAnalyzing ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-500" />
                  Gemini AI Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  🪄 Analyze with Gemini AI
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI PREVIEW FEEDBACK */}
        <AnimatePresence>
          {aiAnalyzedSuccessfully && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-2 ${
                darkMode ? "bg-indigo-950/20 border-indigo-900/50 text-indigo-200" : "bg-indigo-50/50 border-indigo-100 text-indigo-900"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wide text-[10px]">
                <Sparkles className="h-3.5 w-3.5" />
                Gemini AI Diagnostics Completed
              </div>
              <div>
                <span className="font-semibold block text-[10px] uppercase text-neutral-400">Predicted Category:</span>
                <span className="font-medium">{issueType || "Determining..."} (Severity: {severity})</span>
              </div>
              <div>
                <span className="font-semibold block text-[10px] uppercase text-neutral-400">Suggested Action plan:</span>
                <span>{aiRecommendedAction}</span>
              </div>
              <div>
                <span className="font-semibold block text-[10px] uppercase text-neutral-400">Risk Priority assessment:</span>
                <span>{aiPriorityAnalysis}</span>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {aiSuggestedTags.map((tag, idx) => (
                  <span key={idx} className={`px-2 py-0.5 rounded-md font-mono text-[10px] ${
                    darkMode ? "bg-indigo-950 text-indigo-300 border border-indigo-800" : "bg-indigo-100/60 text-indigo-700"
                  }`}>
                    #{tag}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* TWO COLUMN SELECTOR FIELDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* ISSUE TYPE DROPDOWN */}
          <div>
            <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
              darkMode ? "text-neutral-400" : "text-neutral-500"
            }`}>
              Issue Type *
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value as IssueType)}
              className={`w-full text-sm px-3.5 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                darkMode 
                  ? "border-neutral-800 bg-neutral-950/60 text-neutral-100 focus:ring-indigo-500/50 focus:border-indigo-500" 
                  : "border-neutral-300 bg-white text-neutral-900 focus:ring-indigo-500/30 focus:border-indigo-600"
              }`}
              required
            >
              <option value="" disabled>Select category...</option>
              {Object.values(IssueType).map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {/* SEVERITY LEVEL */}
          <div>
            <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
              darkMode ? "text-neutral-400" : "text-neutral-500"
            }`}>
              Severity Rating
            </label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value as IssueSeverity)}
              className={`w-full text-sm px-3.5 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                darkMode 
                  ? "border-neutral-800 bg-neutral-950/60 text-neutral-100 focus:ring-indigo-500/50 focus:border-indigo-500" 
                  : "border-neutral-300 bg-white text-neutral-900 focus:ring-indigo-500/30 focus:border-indigo-600"
              }`}
            >
              {Object.values(IssueSeverity).map((sev) => (
                <option key={sev} value={sev}>{sev}</option>
              ))}
            </select>
          </div>
        </div>

        {/* LOCATION FIELD WITH PRESET SUGGESTIONS */}
        <div>
          <label className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
            darkMode ? "text-neutral-400" : "text-neutral-500"
          }`}>
            Location (Pune Area) *
          </label>
          <div className="relative">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Koregaon Park Lane 5 or Viman Nagar"
              className={`w-full text-sm pl-9 pr-3.5 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                darkMode 
                  ? "border-neutral-800 bg-neutral-950/60 text-neutral-100 focus:ring-indigo-500/50 focus:border-indigo-500" 
                  : "border-neutral-300 bg-white text-neutral-900 focus:ring-indigo-500/30 focus:border-indigo-600"
              }`}
              required
            />
            <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-neutral-400" />
          </div>

          {/* Preset Buttons for Quick Testing */}
          <div className="flex flex-wrap gap-1.5 mt-2">
            <span className={`text-[10px] self-center uppercase font-bold mr-1 ${darkMode ? "text-neutral-500" : "text-neutral-400"}`}>
              Quick Pune Areas:
            </span>
            {PUNE_NEIGHBORHOODS.slice(0, 5).map((hood) => (
              <button
                key={hood}
                type="button"
                onClick={() => setLocation(hood)}
                className={`text-[10px] px-2 py-1 rounded-md border transition-all cursor-pointer ${
                  location === hood
                    ? (darkMode ? "bg-indigo-900/40 text-indigo-300 border-indigo-700" : "bg-indigo-100 text-indigo-700 border-indigo-200")
                    : (darkMode ? "border-neutral-800 hover:bg-neutral-800 text-neutral-400" : "border-neutral-200 hover:bg-neutral-100 text-neutral-600")
                }`}
              >
                {hood}
              </button>
            ))}
          </div>
        </div>

        {/* FEEDBACK LABELS */}
        {errorMessage && (
          <div className="p-3 text-xs rounded-xl bg-red-100/10 text-red-500 border border-red-500/20 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="p-3 text-xs rounded-xl bg-emerald-100/10 text-emerald-500 border border-emerald-500/20 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={isSubmitting || isAiAnalyzing}
          className={`w-full py-3 rounded-xl font-display font-semibold text-sm shadow-sm transition-all text-white flex items-center justify-center gap-2 cursor-pointer ${
            isSubmitting || isAiAnalyzing
              ? "bg-neutral-700 cursor-not-allowed opacity-50"
              : "bg-indigo-600 hover:bg-indigo-500 active:scale-[0.98]"
          }`}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Civic Ticket...
            </>
          ) : (
            <>
              File Public Municipal Report
            </>
          )}
        </button>
      </form>
    </div>
  );
}
