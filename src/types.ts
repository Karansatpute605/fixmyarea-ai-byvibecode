export enum IssueType {
  POTHOLE = "Pothole",
  GARBAGE = "Garbage",
  STREET_LIGHT = "Street Light",
  WATER_SUPPLY = "Water Supply",
  DRAINAGE = "Drainage",
  NOISE = "Noise"
}

export enum IssueStatus {
  PENDING = "Pending",
  IN_PROGRESS = "In Progress",
  RESOLVED = "Resolved"
}

export enum IssueSeverity {
  LOW = "Low",
  MEDIUM = "Medium",
  HIGH = "High",
  CRITICAL = "Critical"
}

export interface CivicIssue {
  id: string;
  type: IssueType;
  location: string;
  description: string;
  status: IssueStatus;
  severity: IssueSeverity;
  createdAt: string;
  updatedAt: string;
  aiSuggestedTags: string[];
  aiPriorityAnalysis: string;
  aiRecommendedAction: string;
  upvotes: number;
}

export interface AICategorizationResponse {
  type: IssueType;
  severity: IssueSeverity;
  aiPriorityAnalysis: string;
  aiRecommendedAction: string;
  aiSuggestedTags: string[];
}
