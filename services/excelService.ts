
import * as XLSX from "xlsx";
import {
  ParsedData,
  ConfigMap,
  VariableRow,
  EnhancedTrackingRow,
  SheetSchema,
  SheetInfo,
} from "../lib/types";
import { validateTrackingRow } from "../lib/validators";

// Headers expected in the Excel file
const CONFIG_SHEET = "Config";
const VAR_SHEET = "Variables";
const TRACKING_SHEET = "GTM_Event";

// --- STRICT DEFAULT CONFIG STRUCTURE ---
// Exported to be used by AI Auto-Tagging feature
export const DEFAULT_CONFIG: ConfigMap = {
  "accountId": "",
  "containerId": "",
  "containerName (Optional)": "",
  "workspaceName": "Imported Workspace",
  "publicId (GTM-XXXXXX)": "",
  "GA4 measurement ID": "",
  "Create Starter Pack? (yes/no)": "no",
  // --- NEW TRIGGER LOGIC DEFAULTS ---
  "Trigger Op: eventCategory": "EQUALS",
  "Trigger Op: eventAction": "EQUALS",
  "Trigger Op: eventLabel": "EQUALS",
  "Trigger Op: Page Path": "CONTAINS",
  // --- GLOBAL CONDITIONS (JSON ARRAY) ---
  "_globalConditions": "[]"
};

/**
 * Extract SheetSchema from workbook for Data Explorer UI
 */
export function extractSheetSchema(workbook: XLSX.WorkBook): SheetSchema {
  const sheets: SheetInfo[] = [];

  workbook.SheetNames.forEach((sheetName) => {
    const sheet = workbook.Sheets[sheetName];
    const jsonData = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });

    if (jsonData.length === 0) {
      sheets.push({ sheetName, headers: [], sampleRows: [] });
      return;
    }

    // First row is headers
    const headers = (jsonData[0] || [])
      .map((h: any) => String(h || "").trim())
      .filter(Boolean);
    // Next 3 rows as sample (max 3)
    const sampleRows = jsonData
      .slice(1, 4)
      .filter((row) => row && row.length > 0);

    sheets.push({ sheetName, headers, sampleRows });
  });

  return { sheets };
}

/**
 * Parse Config Sheet Logic
 */
function parseConfigSheet(workbook: XLSX.WorkBook, sheetName: string): ConfigMap {
    const config: ConfigMap = {};
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) return config;

    const rows = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1 });
    rows.forEach((row) => {
        if (row && row[0]) {
            const key = String(row[0]).trim();
            const value = String(row[1] || "").trim();
            if (key) config[key] = value;
        }
    });
    return config;
}

/**
 * Parse Variables Sheet Logic
 */
function parseVariablesSheet(workbook: XLSX.WorkBook, sheetName: string): VariableRow[] {
    const variables: VariableRow[] = [];
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) return variables;

    const rows = XLSX.utils.sheet_to_json<any>(sheet);
    rows.forEach((row) => {
        // Relaxed validation: as long as we have a name, we try to import
        if (row["Variable Name"]) {
            variables.push({
                name: row["Variable Name"],
                type: row["Variable Type"] || "Constant", // Default if missing
                value: row["Value / Data Layer Key"] || "",
            });
        }
    });
    return variables;
}

/**
 * Parse Tracking Plan Logic
 */
function parseTrackingSheet(workbook: XLSX.WorkBook, sheetName: string): EnhancedTrackingRow[] {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) return [];

    const rows = XLSX.utils.sheet_to_json<any>(sheet);
    const trackingPlan: EnhancedTrackingRow[] = [];

    rows.forEach((row, index) => {
        const errors = validateTrackingRow(row);
        trackingPlan.push({
            ...row,
            id: `row-${index}-${Date.now()}`,
            isActive: true,
            isValid: errors.length === 0,
            errors: errors,
        });
    });

    return trackingPlan;
}

/**
 * NEW: Re-parse workbook based on user selected sheet mapping
 */
export function parseWorkbookWithMapping(
    workbook: XLSX.WorkBook, 
    mapping: { tracking: string; config?: string; variables?: string }
): ParsedData {
    
    // 1. Config: Always start with DEFAULT_CONFIG to ensure structure
    let config: ConfigMap = { ...DEFAULT_CONFIG };
    
    if (mapping.config) {
        const parsedConfig = parseConfigSheet(workbook, mapping.config);
        // Merge parsed data, overwriting defaults if key exists
        config = { ...config, ...parsedConfig };
    }

    // 2. Variables
    let variables: VariableRow[] = [];
    if (mapping.variables) {
        variables = parseVariablesSheet(workbook, mapping.variables);
    }

    // --- AUTO-INJECT GA4 ID IF MISSING ---
    // This allows the user to see and edit the ID in the Variables tab
    const ga4Id = config["GA4 measurement ID"];
    const hasGa4Var = variables.some(v => v.name === "GA4 measurement ID");
    
    if (ga4Id && !hasGa4Var) {
        variables.unshift({
            name: "GA4 measurement ID",
            type: "Constant",
            value: ga4Id
        });
    }

    // 3. Tracking Plan
    const trackingPlan = parseTrackingSheet(workbook, mapping.tracking);

    return { config, variables, trackingPlan };
}

/**
 * Core Logic: Auto-detects (Legacy support / Initial Load)
 */
function processWorkbook(workbook: XLSX.WorkBook): ParsedData {
  // Try to find sheets by name convention for initial guess
  const sheetNames = workbook.SheetNames;
  
  const configName = sheetNames.find(n => n === CONFIG_SHEET);
  const varName = sheetNames.find(n => n === VAR_SHEET);
  
  let trackName = sheetNames.find(n => 
      n.toLowerCase().includes("gtm_event") || 
      n.toLowerCase().includes("tracking") || 
      n.toLowerCase().includes("event")
  );
  
  if (!trackName && sheetNames.length > 0) {
      trackName = sheetNames[0]; // Fallback to first sheet
  }

  if (!trackName) throw new Error("No sheets found in workbook.");

  return parseWorkbookWithMapping(workbook, {
      tracking: trackName,
      config: configName,
      variables: varName
  });
}

/**
 * File Input Parser
 */
export async function parseExcelFile(file: File): Promise<ParsedData>;
export async function parseExcelFile(
  file: File,
  returnWorkbook: true
): Promise<{ data: ParsedData; workbook: XLSX.WorkBook; schema: SheetSchema }>;
export async function parseExcelFile(
  file: File,
  returnWorkbook?: boolean
): Promise<
  | ParsedData
  | { data: ParsedData; workbook: XLSX.WorkBook; schema: SheetSchema }
> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });

        const parsedData = processWorkbook(workbook);

        if (returnWorkbook) {
          const schema = extractSheetSchema(workbook);
          resolve({ data: parsedData, workbook, schema });
        } else {
          resolve(parsedData);
        }
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsBinaryString(file);
  });
}

/**
 * Google Sheets URL Parser
 */
export async function fetchFromGoogleSheet(
  url: string,
  returnWorkbook: boolean = true
): Promise<{ data: ParsedData; workbook: XLSX.WorkBook; schema: SheetSchema }> {
  // 1. Extract ID
  const matches = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
  if (!matches || !matches[1]) {
    throw new Error("Invalid Google Sheets URL. Could not find Spreadsheet ID.");
  }
  const spreadsheetId = matches[1];

  // 2. Fetch Helper (Only fetching 3 standard names first to optimize)
  
  const possibleNames = [CONFIG_SHEET, VAR_SHEET, TRACKING_SHEET, "Sheet1", "Tracking", "Events", "Data"];
  
  const fetchSheet = async (sheetName: string): Promise<{name: string, content: string} | null> => {
    const endpoint = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
      sheetName
    )}`;
    try {
      const response = await fetch(endpoint);
      if (!response.ok) return null;
      const text = await response.text();
      if (text.toLowerCase().includes("<!doctype html>")) return null;
      return { name: sheetName, content: text };
    } catch (e) {
      return null;
    }
  };

  const results = await Promise.all(
    possibleNames.map((name) => fetchSheet(name))
  );

  // 4. Reconstruct Workbook
  const workbook = XLSX.utils.book_new();
  let foundAny = false;

  results.forEach((res) => {
    if (res) {
      foundAny = true;
      const ws = XLSX.read(res.content, { type: "string" }).Sheets.Sheet1;
      XLSX.utils.book_append_sheet(workbook, ws, res.name);
    }
  });

  if (!foundAny) {
    throw new Error(
      "Could not access any standard sheets (Config, Variables, GTM_Event). Ensure the sheet is public."
    );
  }

  // 5. Process
  const parsedData = processWorkbook(workbook);
  const schema = extractSheetSchema(workbook);

  return { data: parsedData, workbook, schema };
}
