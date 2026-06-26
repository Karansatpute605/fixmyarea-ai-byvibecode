import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

app.use(express.json());

// JSON File DB setup
const ISSUES_FILE_PATH = path.join(process.cwd(), "issues.json");

const initialIssues = [
  {
    id: "issue-1",
    type: "Pothole",
    location: "Senapati Bapat Road, near Marriott Hotel, Pune",
    description: "A deep, dangerous pothole is in the middle of S.B. Road, causing vehicles to swerve suddenly. It is a major hazard during rush hour traffic.",
    status: "In Progress",
    severity: "High",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    aiSuggestedTags: ["Road Safety", "Traffic Hazard", "Pothole"],
    aiPriorityAnalysis: "High risk of collision and tire damage on a major high-speed urban artery.",
    aiRecommendedAction: "Fill with rapid-hardening asphalt compound and place warning barricades.",
    upvotes: 24
  },
  {
    id: "issue-2",
    type: "Garbage",
    location: "Koregaon Park, Lane 5, Pune",
    description: "An illegal garbage dump has piled up on the sidewalk near standard food stalls. It's attracting stray animals and generating a terrible smell.",
    status: "Pending",
    severity: "Medium",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    aiSuggestedTags: ["Sanitation", "Odor", "Public Health"],
    aiPriorityAnalysis: "Attracts pests and poses aesthetic and health concerns near food stalls.",
    aiRecommendedAction: "Deploy waste collection vehicle and clean/sanitize the sidewalk space.",
    upvotes: 12
  },
  {
    id: "issue-3",
    type: "Street Light",
    location: "FC Road, near Vaishali Restaurant, Pune",
    description: "Three consecutive streetlights are completely off. The pavement is extremely dark, making it unsafe for pedestrians and shoppers crossing the street.",
    status: "Resolved",
    severity: "Medium",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    aiSuggestedTags: ["Electrical", "Night Safety", "Pedestrian crossing"],
    aiPriorityAnalysis: "Compromises public safety and business security in high-density shopping area.",
    aiRecommendedAction: "Replace faulty LED drivers and check underground cable continuity.",
    upvotes: 45
  },
  {
    id: "issue-4",
    type: "Water Supply",
    location: "Viman Nagar, Datta Mandir Chowk, Pune",
    description: "Water pipeline leakage on Viman Nagar main road. Thousands of liters of drinking water is being wasted and the road is getting flooded.",
    status: "In Progress",
    severity: "High",
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
    updatedAt: new Date(Date.now() - 11 * 60 * 60 * 1000).toISOString(),
    aiSuggestedTags: ["Leakage", "Resource Waste", "Flooding"],
    aiPriorityAnalysis: "Severe clean water loss and potential localized pavement erosion.",
    aiRecommendedAction: "Isolate pipeline section, excavate and patch the fractured pipe.",
    upvotes: 18
  },
  {
    id: "issue-5",
    type: "Noise",
    location: "Kothrud, near Karve Statue, Pune",
    description: "Loud construction drilling and hammer noise continuing past 11:30 PM from a commercial complex, disturbing sleeping residents.",
    status: "Pending",
    severity: "Low",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    aiSuggestedTags: ["Noise Pollution", "Sleep Disturbance", "Commercial Violation"],
    aiPriorityAnalysis: "Violates local noise ordinances and affects residential health.",
    aiRecommendedAction: "Dispatch noise control officer to issue fine and halt night construction.",
    upvotes: 8
  }
];

function readIssues(): any[] {
  try {
    if (!fs.existsSync(ISSUES_FILE_PATH)) {
      fs.writeFileSync(ISSUES_FILE_PATH, JSON.stringify(initialIssues, null, 2), "utf-8");
      return initialIssues;
    }
    const data = fs.readFileSync(ISSUES_FILE_PATH, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading issues.json", error);
    return initialIssues;
  }
}

function writeIssues(issues: any[]) {
  try {
    fs.writeFileSync(ISSUES_FILE_PATH, JSON.stringify(issues, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing issues.json", error);
  }
}

// REST APIs
app.get("/api/issues", (req, res) => {
  const issues = readIssues();
  res.json(issues);
});

app.post("/api/issues", (req, res) => {
  const { type, location, description, severity, status, aiSuggestedTags, aiPriorityAnalysis, aiRecommendedAction } = req.body;
  if (!type || !location || !description) {
    return res.status(400).json({ error: "Type, location and description are required" });
  }

  const issues = readIssues();
  const newIssue = {
    id: "issue-" + Date.now(),
    type,
    location,
    description,
    status: status || "Pending",
    severity: severity || "Medium",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiSuggestedTags: aiSuggestedTags || [type],
    aiPriorityAnalysis: aiPriorityAnalysis || "Standard manual entry, no AI analysis performed yet.",
    aiRecommendedAction: aiRecommendedAction || "Assign to local municipal inspector for ground verification.",
    upvotes: 0
  };

  issues.unshift(newIssue);
  writeIssues(issues);
  res.status(201).json(newIssue);
});

app.patch("/api/issues/:id", (req, res) => {
  const { id } = req.params;
  const { status, severity, upvote } = req.body;

  const issues = readIssues();
  const issueIdx = issues.findIndex((i) => i.id === id);
  if (issueIdx === -1) {
    return res.status(404).json({ error: "Issue not found" });
  }

  if (status !== undefined) {
    issues[issueIdx].status = status;
  }
  if (severity !== undefined) {
    issues[issueIdx].severity = severity;
  }
  if (upvote === true) {
    issues[issueIdx].upvotes = (issues[issueIdx].upvotes || 0) + 1;
  }
  issues[issueIdx].updatedAt = new Date().toISOString();

  writeIssues(issues);
  res.json(issues[issueIdx]);
});

app.delete("/api/issues/:id", (req, res) => {
  const { id } = req.params;
  const issues = readIssues();
  const filtered = issues.filter((i) => i.id !== id);
  writeIssues(filtered);
  res.json({ success: true });
});

// AI powered issue categorization using Gemini API
app.post("/api/categorize", async (req, res) => {
  const { description } = req.body;
  if (!description) {
    return res.status(400).json({ error: "Description is required for AI categorization." });
  }

  try {
    const prompt = `Analyze the following description of a civic/municipal issue:
"${description}"

Categorize the issue and extract detailed properties.
Select the single most relevant 'type' from the options: "Pothole", "Garbage", "Street Light", "Water Supply", "Drainage", "Noise".
Select the single most relevant 'severity' from: "Low", "Medium", "High", "Critical".
Extract 3 key tags representing the subcategory or details (such as 'Odor', 'Visual Hazard', 'Accident Risk', 'Resource Waste', 'Sound levels', 'Safety', 'Sanitation', etc.).
Provide a short professional analysis of priority/urgency (max 20 words).
Provide a short actionable recommended municipal action (max 15 words).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional civic engineer and AI municipal dispatcher. Output strictly valid JSON according to the schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: {
              type: Type.STRING,
              description: "One of the issue types: 'Pothole', 'Garbage', 'Street Light', 'Water Supply', 'Drainage', 'Noise'",
            },
            severity: {
              type: Type.STRING,
              description: "Severity of the issue: 'Low', 'Medium', 'High', or 'Critical'",
            },
            aiPriorityAnalysis: {
              type: Type.STRING,
              description: "Short sentence explaining the civic priority and risk analysis.",
            },
            aiRecommendedAction: {
              type: Type.STRING,
              description: "Immediate direct dispatcher action recommendation.",
            },
            aiSuggestedTags: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
              },
              description: "Exactly 3 distinct tag strings that refine the issue details.",
            }
          },
          required: ["type", "severity", "aiPriorityAnalysis", "aiRecommendedAction", "aiSuggestedTags"]
        }
      }
    });

    const resultText = response.text;
    const cleanJson = JSON.parse(resultText.trim());
    res.json(cleanJson);
  } catch (error: any) {
    console.error("Gemini AI Categorization Failed:", error);
    // Provide a fallback response so the UI degrades gracefully if API key is missing or model fails
    const fallbackResponse = {
      type: "Pothole",
      severity: "Medium",
      aiPriorityAnalysis: "Unable to process Gemini AI analysis. Defaulting to Medium priority safety scan.",
      aiRecommendedAction: "Send inspection officer to evaluate the site directly.",
      aiSuggestedTags: ["Municipal", "General Scan", "Awaiting Review"],
      error: error.message
    };
    res.json(fallbackResponse);
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FixMyArea AI server running on http://localhost:${PORT}`);
  });
}

startServer();
