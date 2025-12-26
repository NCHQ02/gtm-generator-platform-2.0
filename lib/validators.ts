
import { ConfigMap, TrackingRow, ValidationIssue, EnhancedTrackingRow } from './types';

export const REQUIRED_TRACKING_COLUMNS = [
  "Event Name GA4",
  "Tag Name in Google Tag Manager",
  "Trigger Name in Google Tag Manager",
  "event",
  "eventLabel",
  "eventCategory",
  "eventAction",
  "Page Path",
];

// Regex: Allows letters, numbers, underscores, hyphens, dots, spaces, parens, brackets, slashes.
// Disallows potential injection chars like <, >, ", '
export const VALID_NAME_REGEX = /^[a-zA-Z0-9_\-\.\s\(\)\[\]\/]+$/;

export function validateConfig(config: ConfigMap): string[] {
  const errors: string[] = [];

  // 1. Required Fields Check (Must not be empty)
  const requiredFields = [
      "accountId", 
      "containerId", 
      "publicId (GTM-XXXXXX)", 
      "GA4 measurement ID"
  ];

  requiredFields.forEach(field => {
      if (!config[field] || String(config[field]).trim() === "") {
          errors.push(`Missing required Config value: "${field}".`);
      }
  });

  // 2. Format Validation
  if (config["publicId (GTM-XXXXXX)"] && !/^GTM-[A-Z0-9]+$/.test(config["publicId (GTM-XXXXXX)"])) {
    errors.push(`Invalid format for "publicId". Must be GTM-XXXXXX.`);
  }
  
  if (config["GA4 measurement ID"] && !/^G-[A-Z0-9]+$/.test(config["GA4 measurement ID"])) {
    errors.push(
      `Invalid format for "GA4 measurement ID". Must be G-XXXXXXXXXX.`
    );
  }

  return errors;
}

/**
 * Validates a single row for isolated constraints (Empty, Regex, Length).
 */
export function validateTrackingRow(row: TrackingRow): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // 1. Critical Required Fields
  if (!row["Event Name GA4"] || String(row["Event Name GA4"]).trim() === "") {
    issues.push({
      column: "Event Name GA4",
      message: "Event Name GA4 is required.",
      severity: "error"
    });
  }

  if (!row["Tag Name in Google Tag Manager"] || String(row["Tag Name in Google Tag Manager"]).trim() === "") {
    issues.push({
      column: "Tag Name in Google Tag Manager",
      message: "Tag Name is required.",
      severity: "error"
    });
  }

  if (!row["Trigger Name in Google Tag Manager"] || String(row["Trigger Name in Google Tag Manager"]).trim() === "") {
    issues.push({
      column: "Trigger Name in Google Tag Manager",
      message: "Trigger Name is required.",
      severity: "error"
    });
  }

  if (!row["event"] || String(row["event"]).trim() === "") {
    issues.push({
      column: "event",
      message: "Custom Event (event) is required for the trigger.",
      severity: "error"
    });
  }

  // 2. GTM Constraints (Regex & Length)
  const tagName = String(row["Tag Name in Google Tag Manager"] || "");
  const triggerName = String(row["Trigger Name in Google Tag Manager"] || "");

  if (tagName) {
    if (tagName.length > 100) {
      issues.push({
        column: "Tag Name in Google Tag Manager",
        message: "Tag Name too long (>100 chars).",
        severity: "warning"
      });
    }
    if (!VALID_NAME_REGEX.test(tagName)) {
      issues.push({
        column: "Tag Name in Google Tag Manager",
        message: "Tag Name contains restricted characters (< > \" ').",
        severity: "warning"
      });
    }
  }

  if (triggerName) {
    if (!VALID_NAME_REGEX.test(triggerName)) {
      issues.push({
        column: "Trigger Name in Google Tag Manager",
        message: "Trigger Name contains restricted characters (< > \" ').",
        severity: "warning"
      });
    }
  }

  // 3. Naming Conventions (Best Practice)
  // Updated Logic: Support snake_case OR User's custom format (e.g. Local_GA4_Event[ID])
  const ga4Event = String(row["Event Name GA4"] || "");
  
  // Regex explanation:
  // ^[a-z0-9_]+$ -> snake_case
  // ^[a-zA-Z0-9_\[\]]+$ -> Custom format allowing Uppercase and []
  if (ga4Event) {
      const isSnakeCase = /^[a-z0-9_]+$/.test(ga4Event);
      // Allow uppercase, brackets, and numbers for the custom format
      const isCustomFormat = /^[a-zA-Z0-9_\[\]]+$/.test(ga4Event);

      if (!isSnakeCase && !isCustomFormat) {
        issues.push({
          column: "Event Name GA4",
          message: "Event Name contains invalid characters. Recommended: snake_case (e.g., 'add_to_cart') or Custom Format (e.g., 'Local_GA4_Event[ID]').",
          severity: "warning"
        });
      }
  }

  return issues;
}

/**
 * Checks for duplicate Tag/Trigger names across the entire dataset.
 * Also checks against an optional list of Existing GTM Tags.
 * Returns a map of Row ID -> ValidationIssue[]
 */
export function validateDuplicates(
  rows: EnhancedTrackingRow[], 
  existingTagNames: string[] = []
): Record<string, ValidationIssue[]> {
  const tagCounts = new Map<string, number>();
  const results: Record<string, ValidationIssue[]> = {};

  // 1. Count occurrences in Current Plan (Internal Duplicates)
  rows.forEach(row => {
    if (!row.isActive) return;
    
    const tagName = String(row["Tag Name in Google Tag Manager"] || "").trim();
    if (tagName) tagCounts.set(tagName, (tagCounts.get(tagName) || 0) + 1);
  });

  // 2. Prepare Set for Existing Tags (External Duplicates)
  const existingSet = new Set(existingTagNames);

  // 3. Generate errors/warnings
  rows.forEach(row => {
    if (!row.isActive) return;
    const rowIssues: ValidationIssue[] = [];
    const tagName = String(row["Tag Name in Google Tag Manager"] || "").trim();
    
    // Internal Check (Error) - GTM cannot have 2 tags with same name in same import
    if (tagName && (tagCounts.get(tagName) || 0) > 1) {
      rowIssues.push({
        column: "Tag Name in Google Tag Manager",
        message: `Internal Duplicate: "${tagName}" appears multiple times in this plan.`,
        severity: "error"
      });
    }

    // External Check (Warning) - Tag exists in the container you are merging into
    if (tagName && existingSet.has(tagName)) {
      rowIssues.push({
        column: "Tag Name in Google Tag Manager",
        message: `Conflict: Tag "${tagName}" already exists in the uploaded GTM container. This may cause an overwrite.`,
        severity: "warning"
      });
    }

    if (rowIssues.length > 0) {
      results[row.id] = rowIssues;
    }
  });

  return results;
}
