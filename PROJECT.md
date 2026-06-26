# Community Hero - Hyperlocal Problem Solver (FixMyArea AI)

This document contains the project overview, workflow diagrams, and architectural details for **FixMyArea AI**, a hyperlocal civic issue solver designed to empower community members and streamline municipal responses.

---

## 1. Problem Statement Selected

### **Background**
Local communities frequently suffer from neglected civic issues such as hazardous potholes, illegal garbage dumps, faulty streetlights, leaking water pipelines, blocked drainage, and disruptive noise pollution. 

### **The Core Challenge**
Currently, reporting channels are:
* **Fragmented & Opaque**: Residents must use legacy helplines or physical forms, with no way to see if an issue has already been reported.
* **Lack of Prioritization**: Municipal bodies are overwhelmed by raw, unstructured requests, making it difficult to prioritize critical risks (e.g., a pothole on a highway vs. a minor side alley).
* **Zero Accountability**: Citizens are left in the dark with no real-time tracking, resulting in low civic trust and engagement.

---

## 2. Solution Overview

**FixMyArea AI** is an intelligent, full-stack civic action platform that bridges the gap between citizens and local authorities (such as the Pune Municipal Corporation) through crowdsourced reports, instant AI-driven classification, and interactive GIS mapping. 

By utilizing **Gemini 3.5 Flash** for natural language understanding and **Google Maps Platform** for spatial visualization, the system instantly transforms unstructured descriptions into highly actionable, geolocated municipal tickets with severity flags, recommended dispatch workflows, and semantic tags.

---

## 3. Workflow & System Architecture Diagrams

### **Citizen Report & Auto-Dispatch Workflow**

```
+-------------------------------------------------------------+
|                     1. CITIZEN INPUT                        |
|  Citizen enters natural language text:                      |
|  "Deep pothole on S.B. Road, vehicles are swerving..."     |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                     2. GEMINI 3.5 FLASH                     |
|  Analyzes urgency, extracts category, predicts severity,    |
|  generates immediate recommended on-ground engineering step. |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                     3. GIS MAPPING                         |
|  Resolves location into active GIS coordinates & displays   |
|  dynamic Google Maps interactive frame centered on area.    |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                     4. PUBLIC TICKET PIPELINE               |
|  Citizen posts to full-stack database. Community members    |
|  can upvote or view live incident statuses.                 |
+------------------------------+------------------------------+
                               |
                               v
+-------------------------------------------------------------+
|                     5. MUNICIPAL DISPATCH                   |
|  Authorities view recommended action plans and update the    |
|  incident status ("Pending" -> "In Progress" -> "Resolved").|
+-------------------------------------------------------------+
```

### **Data Flow Architecture**

```
 [ Browser Client (Vite + React) ] <---- JSON/HTTP Rest ----> [ Express.js Server ]
               |                                                     |
               | (Direct Embed)                                      | (Secure SDK Call)
               v                                                     v
   [ Google Maps API / GIS ]                              [ Google Gemini 3.5 Flash ]
```

---

## 4. Key Features

### 📡 **1. Intelligent AI Diagnostics (Gemini 3.5 Flash)**
* Citizens describe the problem in their own words.
* Clicking **"Analyze with Gemini AI"** queries the server-side LLM to perform structural parsing.
* Instantly extracts category, suggests a priority rating (Low, Medium, High, Critical), proposes an action plan, and creates diagnostic hashtags.

### 🗺️ **2. Pune GIS Interactive City Map**
* Displays a high-contrast city grid centered over Pune, Maharashtra.
* Clicking location tags on any filed ticket dynamically updates the GIS view, focusing on the reported street or landmark.

### 🗳️ **3. Live Community Upvoting & Interactive Pipeline**
* Enables citizens to upvote existing issues to express solidarity, preventing duplicate submissions.
* Interactive municipal workflow buttons let you change status in real-time to simulate on-ground municipal engineers.

### 📊 **4. Live Analytics Dashboard**
* Displays key metrics: Total Reports, Resolved Issues, In Progress, and Pending Attention.
* Computes real-time resolution rates based on the state of the backend database.

### 🎨 **5. Modern Fluid Interface**
* Beautifully designed with dark and light themes, dynamic text search filters, and buttery motion transitions.

---

## 5. Technologies & Google Tech Stack

### **Google Technologies Utilized**
1. **Google GenAI SDK (`@google/genai` v2.4.0)**: Used to securely handle server-side structured JSON generation with system instructions and JSON schemas.
2. **Gemini 3.5 Flash (`models/gemini-3.5-flash`)**: The core model powering instant, cost-effective, and accurate incident classification.
3. **Google Maps Platform (Embed API)**: Provides the interactive high-resolution GIS map showing target neighborhoods in Pune.
4. **Google Fonts API**: Provides **Inter** and **Outfit** typographic pairings to deliver a highly polished interface.

### **Core Platform Stack**
* **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, and Motion.
* **Backend**: Express.js, Node.js API layer.
* **Storage**: Persistent JSON database engine maintaining structured records across sessions.
* **Bundler & Tooling**: Vite 6, Esbuild, TSX.
