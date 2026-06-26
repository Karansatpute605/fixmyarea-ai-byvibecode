import React from "react";
import { MapPin, Navigation, Map as MapIcon, RotateCcw } from "lucide-react";

interface MapContainerProps {
  selectedLocation: string | null;
  onResetLocation: () => void;
  darkMode: boolean;
}

export default function MapContainer({
  selectedLocation,
  onResetLocation,
  darkMode
}: MapContainerProps) {
  // Construct a safe, clean maps embed URL using the location string.
  // We center on Pune City by default, or the specific location inside Pune if selected.
  const baseQuery = "Pune, Maharashtra, India";
  const query = selectedLocation 
    ? `${selectedLocation}, Pune, India` 
    : "Pune City, Maharashtra, India";
    
  const embedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=${selectedLocation ? "16" : "12"}&ie=UTF8&iwloc=&output=embed`;

  // Standard locations for quick overview
  const quickLocations = [
    "Koregaon Park",
    "FC Road",
    "Viman Nagar",
    "Kothrud",
    "Senapati Bapat Road"
  ];

  return (
    <div 
      id="map-section-container"
      className={`rounded-2xl border p-5 shadow-sm transition-all duration-300 ${
        darkMode 
          ? "border-neutral-800 bg-neutral-900/50 text-neutral-100" 
          : "border-neutral-200 bg-white text-neutral-800"
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${darkMode ? "bg-amber-950/40 text-amber-400" : "bg-amber-50 text-amber-600"}`}>
            <MapIcon className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-lg">Pune Civic GIS Map</h3>
            <p className={`text-xs ${darkMode ? "text-neutral-400" : "text-neutral-500"}`}>
              {selectedLocation ? "Showing focus location coordinates" : "Pune city general municipal view"}
            </p>
          </div>
        </div>
        {selectedLocation && (
          <button
            onClick={onResetLocation}
            className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
              darkMode 
                ? "border-neutral-800 bg-neutral-800 hover:bg-neutral-700 text-neutral-300" 
                : "border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-600"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Zoom
          </button>
        )}
      </div>

      {/* Map Embed Iframe */}
      <div className="relative w-full aspect-video md:h-80 rounded-xl overflow-hidden border border-neutral-300/10 shadow-inner bg-neutral-100 dark:bg-neutral-950">
        <iframe
          src={embedUrl}
          width="100%"
          height="100%"
          style={{ border: 0, filter: darkMode ? "grayscale(0.3) invert(0.9) contrast(1.2)" : "none" }}
          allowFullScreen={false}
          loading="lazy"
          title="Google Maps Pune Civic Map"
          className="w-full h-full"
        ></iframe>
      </div>

      {/* Focus Indicator / Current Coordinates Details */}
      <div className={`mt-4 p-3 rounded-xl border text-sm flex items-start gap-2.5 ${
        selectedLocation
          ? (darkMode ? "bg-amber-950/20 border-amber-800/40 text-amber-300" : "bg-amber-50/50 border-amber-100 text-amber-800")
          : (darkMode ? "bg-neutral-800/30 border-neutral-800 text-neutral-400" : "bg-neutral-50 border-neutral-100 text-neutral-500")
      }`}>
        <MapPin className={`h-4 w-4 shrink-0 mt-0.5 ${selectedLocation ? "text-amber-500 animate-bounce" : ""}`} />
        <div className="flex-1 min-w-0">
          <span className="font-semibold block text-xs uppercase tracking-wider mb-0.5">
            Active GIS Target:
          </span>
          <span className="font-mono text-xs truncate block">
            {selectedLocation ? `${selectedLocation}, Pune, India` : "Pune Central Municipal Jurisdiction (Center)"}
          </span>
        </div>
      </div>
    </div>
  );
}
