import React, { useState, useEffect } from "react";
import { 
  MapPin, 
  Sparkles, 
  Sun, 
  Moon, 
  Search, 
  Filter, 
  SlidersHorizontal, 
  Plus, 
  RefreshCw, 
  ListFilter,
  CheckCircle,
  HelpCircle,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CivicIssue, IssueType, IssueStatus, IssueSeverity } from "./types";
import DashboardStats from "./components/DashboardStats";
import ReportForm from "./components/ReportForm";
import MapContainer from "./components/MapContainer";
import IssueCard from "./components/IssueCard";

export default function App() {
  // Main Issue State
  const [issues, setIssues] = useState<CivicIssue[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // Map focus state
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  // Theme state (checks local storage or defaults to dark mode)
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("darkMode");
    if (saved !== null) return saved === "true";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterSeverity, setFilterSeverity] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"recent" | "upvotes">("recent");

  // Fetch initial list of issues from our full-stack Express server
  const fetchIssues = async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/issues");
      if (!response.ok) {
        throw new Error("Could not retrieve civic reports from server.");
      }
      const data = await response.json();
      setIssues(data);
    } catch (error: any) {
      console.error(error);
      setErrorMessage("Error connecting to the civic database server.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, []);

  // Update theme classes on change
  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  // Callback to add a new issue locally after success report
  const handleIssueCreated = (newIssue: CivicIssue) => {
    setIssues((prev) => [newIssue, ...prev]);
    // Zoom map to the location of the newly reported issue!
    setSelectedLocation(newIssue.location);
  };

  // Callback to update an issue's attributes (upvote, status change, etc.)
  const handleUpdateIssue = (updated: CivicIssue) => {
    setIssues((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  // Callback to remove an issue locally after successful delete
  const handleDeleteIssue = (id: string) => {
    setIssues((prev) => prev.filter((item) => item.id !== id));
    if (selectedLocation) {
      setSelectedLocation(null);
    }
  };

  // User clicked location link on a card - centers map on it
  const handleSelectLocation = (loc: string) => {
    setSelectedLocation(loc);
    // Smooth scroll to map section for mobile
    const mapContainer = document.getElementById("map-section-container");
    if (mapContainer) {
      mapContainer.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Apply Search + Filter + Sort
  const processedIssues = issues
    .filter((issue) => {
      // Text Search matches location, description, or type
      const query = searchQuery.toLowerCase();
      const matchText = 
        issue.location.toLowerCase().includes(query) ||
        issue.description.toLowerCase().includes(query) ||
        issue.type.toLowerCase().includes(query);
      
      // Type Filter
      const matchType = filterType === "All" || issue.type === filterType;

      // Status Filter
      const matchStatus = filterStatus === "All" || issue.status === filterStatus;

      // Severity Filter
      const matchSeverity = filterSeverity === "All" || issue.severity === filterSeverity;

      return matchText && matchType && matchStatus && matchSeverity;
    })
    .sort((a, b) => {
      if (sortBy === "upvotes") {
        return (b.upvotes || 0) - (a.upvotes || 0);
      } else {
        // Sort by Date (Recent first)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode ? "bg-neutral-950 text-neutral-100" : "bg-neutral-50 text-neutral-800"
    }`}>
      {/* HEADER BAR */}
      <header className={`sticky top-0 z-50 border-b backdrop-blur-md transition-colors duration-300 ${
        darkMode ? "bg-neutral-950/80 border-neutral-800" : "bg-white/85 border-neutral-200"
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-sm shadow-indigo-500/20">
              <MapPin className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-black text-xl tracking-tight bg-gradient-to-r from-indigo-500 to-violet-400 bg-clip-text text-transparent">
                  FixMyArea
                </span>
                <span className="text-[10px] uppercase tracking-wider font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/20">
                  AI
                </span>
              </div>
              <span className={`text-[10px] font-medium hidden sm:block ${darkMode ? "text-neutral-400" : "text-neutral-500"}`}>
                Pune City Intelligent Citizen Care
              </span>
            </div>
          </div>

          {/* Right Header Navigation */}
          <div className="flex items-center gap-3">
            {/* Quick Manual Reload */}
            <button
              onClick={fetchIssues}
              title="Sync Public Database"
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                darkMode 
                  ? "border-neutral-800 hover:bg-neutral-800/60 text-neutral-400" 
                  : "border-neutral-200 hover:bg-neutral-100 text-neutral-500"
              }`}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin text-indigo-500" : ""}`} />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                darkMode 
                  ? "border-neutral-800 hover:bg-neutral-800 text-amber-400" 
                  : "border-neutral-200 hover:bg-neutral-100 text-indigo-600"
              }`}
              title={darkMode ? "Switch to Light Theme" : "Switch to Dark Theme"}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* DASHBOARD CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* HERO TITLE AREA */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display font-extrabold text-2xl md:text-3xl tracking-tight">
              Pune Municipal Dispatch Center
            </h1>
            <p className={`text-sm mt-1 ${darkMode ? "text-neutral-400" : "text-neutral-500"}`}>
              Cooperating with Pune Municipal Corporation (PMC) to analyze and triage infrastructure issues in real-time.
            </p>
          </div>
          <div className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs ${
            darkMode ? "bg-indigo-950/20 border-indigo-900/40 text-indigo-300" : "bg-indigo-50 border-indigo-100 text-indigo-800"
          }`}>
            <Sparkles className="h-4 w-4 text-indigo-500 shrink-0" />
            <span>
              Powered by <strong>Gemini 3.5 Flash</strong> for immediate risk classification & routing tags.
            </span>
          </div>
        </div>

        {/* METRICS DASHBOARD */}
        <DashboardStats issues={issues} darkMode={darkMode} />

        {/* SERVER CONNECTION ERROR ACCORDION */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-500 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
              </span>
              <p className="text-sm font-medium">{errorMessage}</p>
            </div>
            <button 
              onClick={fetchIssues}
              className="px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 text-xs font-semibold rounded-lg border border-red-500/30 cursor-pointer"
            >
              Retry Sync
            </button>
          </div>
        )}

        {/* TWO-COLUMN LAYOUT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT PANEL: FORM & MAP EMBED (Column Span: 5) */}
          <div className="lg:col-span-5 space-y-6">
            <ReportForm onIssueCreated={handleIssueCreated} darkMode={darkMode} />
            <MapContainer 
              selectedLocation={selectedLocation} 
              onResetLocation={() => setSelectedLocation(null)} 
              darkMode={darkMode} 
            />
          </div>

          {/* RIGHT PANEL: PUBLIC TRACKING FEED (Column Span: 7) */}
          <div className="lg:col-span-7 space-y-4">
            
            {/* SEARCH AND FILTERS CARD */}
            <div className={`rounded-2xl border p-4 shadow-sm transition-all duration-300 ${
              darkMode 
                ? "border-neutral-800 bg-neutral-900/40 text-neutral-100" 
                : "border-neutral-200 bg-white text-neutral-800"
            }`}>
              {/* Text Search Input */}
              <div className="relative mb-3.5">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search issues, streets, tags, descriptions..."
                  className={`w-full text-sm pl-10 pr-4 py-2.5 rounded-xl border focus:outline-none focus:ring-2 transition-all ${
                    darkMode 
                      ? "border-neutral-800 bg-neutral-950/60 focus:ring-indigo-500/50 text-neutral-100" 
                      : "border-neutral-300 bg-neutral-50 focus:ring-indigo-500/30 text-neutral-900"
                  }`}
                />
                <Search className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-neutral-400" />
              </div>

              {/* Advanced Controls Dropdowns */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                {/* Type Filter */}
                <div>
                  <label className={`block font-semibold mb-1 uppercase tracking-wider text-[10px] ${
                    darkMode ? "text-neutral-500" : "text-neutral-400"
                  }`}>
                    Issue Category
                  </label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className={`w-full p-2 rounded-lg border focus:outline-none ${
                      darkMode ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-white"
                    }`}
                  >
                    <option value="All">All Categories</option>
                    {Object.values(IssueType).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* Status Filter */}
                <div>
                  <label className={`block font-semibold mb-1 uppercase tracking-wider text-[10px] ${
                    darkMode ? "text-neutral-500" : "text-neutral-400"
                  }`}>
                    Incident Status
                  </label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className={`w-full p-2 rounded-lg border focus:outline-none ${
                      darkMode ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-white"
                    }`}
                  >
                    <option value="All">All Statuses</option>
                    <option value="Pending">Pending Dispatch</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                  </select>
                </div>

                {/* Severity Filter */}
                <div>
                  <label className={`block font-semibold mb-1 uppercase tracking-wider text-[10px] ${
                    darkMode ? "text-neutral-500" : "text-neutral-400"
                  }`}>
                    Hazard Rating
                  </label>
                  <select
                    value={filterSeverity}
                    onChange={(e) => setFilterSeverity(e.target.value)}
                    className={`w-full p-2 rounded-lg border focus:outline-none ${
                      darkMode ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-white"
                    }`}
                  >
                    <option value="All">All Severities</option>
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority</option>
                    <option value="Critical">Critical Priority</option>
                  </select>
                </div>

                {/* Sort By selector */}
                <div>
                  <label className={`block font-semibold mb-1 uppercase tracking-wider text-[10px] ${
                    darkMode ? "text-neutral-500" : "text-neutral-400"
                  }`}>
                    Sort Incidents
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as "recent" | "upvotes")}
                    className={`w-full p-2 rounded-lg border focus:outline-none ${
                      darkMode ? "border-neutral-800 bg-neutral-950" : "border-neutral-200 bg-white"
                    }`}
                  >
                    <option value="recent">Most Recent First</option>
                    <option value="upvotes">Highest Upvoted</option>
                  </select>
                </div>
              </div>
            </div>

            {/* TRACKER LIST HEADER */}
            <div className="flex items-center justify-between px-2">
              <h2 className="font-display font-bold text-lg flex items-center gap-2">
                <ListFilter className="h-5 w-5 text-indigo-500" />
                <span>Public Ticket Pipeline</span>
                <span className={`text-xs font-mono px-2 py-0.5 rounded-full font-semibold ${
                  darkMode ? "bg-neutral-900 text-neutral-400" : "bg-neutral-200/60 text-neutral-600"
                }`}>
                  {processedIssues.length} found
                </span>
              </h2>

              {/* Small loading indicator */}
              {isLoading && (
                <div className="flex items-center gap-1.5 text-xs text-indigo-500">
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  <span>Syncing...</span>
                </div>
              )}
            </div>

            {/* ISSUES FEED CONTAINER WITH TRANSITIONS */}
            {isLoading && issues.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-800">
                <RefreshCw className="h-10 w-10 text-indigo-500 animate-spin mb-3" />
                <h3 className="font-semibold text-base mb-1">Retrieving Public Records</h3>
                <p className={`text-xs max-w-xs ${darkMode ? "text-neutral-500" : "text-neutral-400"}`}>
                  Contacting the full-stack database and loading active incident pipeline files.
                </p>
              </div>
            ) : processedIssues.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-800">
                <Info className="h-10 w-10 text-neutral-400 mb-3" />
                <h3 className="font-semibold text-base mb-1">No Public Tickets Found</h3>
                <p className={`text-xs max-w-xs ${darkMode ? "text-neutral-500" : "text-neutral-400"}`}>
                  No reported issues match your current query filters. Try clearing standard search input or selectors.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {processedIssues.map((issue) => (
                    <motion.div
                      key={issue.id}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
                      layout
                    >
                      <IssueCard
                        issue={issue}
                        onUpdateIssue={handleUpdateIssue}
                        onDeleteIssue={handleDeleteIssue}
                        onSelectLocation={handleSelectLocation}
                        darkMode={darkMode}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className={`mt-16 border-t py-8 text-center text-xs transition-colors duration-300 ${
        darkMode ? "bg-neutral-950 border-neutral-900 text-neutral-500" : "bg-neutral-100 border-neutral-200 text-neutral-400"
      }`}>
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-medium text-neutral-400 dark:text-neutral-300">
            FixMyArea AI — Pune Smart-Gov Platform
          </p>
          <p className="max-w-md mx-auto leading-relaxed">
            A secure full-stack sandbox application demonstrating real-time Gemini LLM municipal diagnostics. 
            All submissions write directly to server-side memory records.
          </p>
        </div>
      </footer>
    </div>
  );
}
