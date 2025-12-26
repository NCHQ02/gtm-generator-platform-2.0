
import { GtmTag, GtmTrigger, GtmVariable, ConfigMap, TrackingRow, GtmFilter } from './types';

// Counter interface to track IDs across function calls
export interface Counters {
  tag: number;
  trigger: number;
  var: number;
}

interface GlobalCondition {
    variable: string;
    operator: string;
    value: string;
}

/**
 * Generates a JavaScript code snippet for developers to implement on the website.
 */
export function generateDataLayerSnippet(row: TrackingRow): string {
  // 1. Base Object
  const dlObject: Record<string, any> = {
    event: row['event'] || 'custom_event'
  };

  // 2. Add Standard Keys if they exist in the row
  // We prioritize keys that are actually used in the Trigger logic
  const keysToInclude = [
    'eventCategory', 
    'eventAction', 
    'eventLabel', 
    'pagePath',
    'ecommerce' // in case someone adds ecommerce object text
  ];

  keysToInclude.forEach(key => {
    if (row[key] && String(row[key]).trim() !== '') {
       // Try to parse if it looks like an object/array (e.g. ecommerce items)
       const val = String(row[key]);
       if ((val.startsWith('{') && val.endsWith('}')) || (val.startsWith('[') && val.endsWith(']'))) {
         try {
           dlObject[key] = JSON.parse(val);
         } catch (e) {
           dlObject[key] = val; // Fallback to string
         }
       } else {
         dlObject[key] = val;
       }
    }
  });

  // 3. Construct the String
  const jsonPart = JSON.stringify(dlObject, null, 2);
  
  // Indent the JSON for better readability inside the script tag
  const indentedJson = jsonPart.replace(/\n/g, '\n    ');

  return `<script>
  // Top of page, initial object
  window.dataLayer = window.dataLayer || [];

  // Place inside the event handler of your element (e.g. onclick, onchange)
  window.dataLayer.push(${indentedJson});
</script>`;
}

export function createVariable(config: ConfigMap, id: number, name: string, type: string, value: string): GtmVariable {
  const variable: GtmVariable = {
    accountId: config.accountId,
    containerId: config.containerId,
    variableId: String(id),
    name,
    type: "", // Assigned below
  };

  if (type === "Data Layer Variable") {
    variable.type = "v";
    variable.parameter = [
      { type: "INTEGER", key: "dataLayerVersion", value: "2" },
      { type: "BOOLEAN", key: "setDefaultValue", value: "false" },
      { type: "TEMPLATE", key: "name", value: value },
    ];
  } else if (type === "Constant") {
    variable.type = "c";
    variable.parameter = [
      { type: "TEMPLATE", key: "value", value: value }
    ];
  }
  // Fallback or other types could be added here
  return variable;
}

export function createTrigger(config: ConfigMap, id: number, row: TrackingRow): GtmTrigger {
  // Helper to fetch dynamic operator from config, default to safe fallback
  const getOp = (key: string, fallback: "EQUALS" | "CONTAINS" | "CSS_SELECTOR" | "REGEX" | "STARTS_WITH" | "ENDS_WITH") => {
      // Cast to any to allow loose typing matching GTM enums
      return (config[`Trigger Op: ${key}`] || fallback) as any;
  }

  const filters: GtmFilter[] = [
      {
        type: getOp("eventLabel", "EQUALS"),
        parameter: [
          { type: "TEMPLATE", key: "arg0", value: "{{dl_eventLabel}}" },
          { type: "TEMPLATE", key: "arg1", value: String(row["eventLabel"]) },
        ],
      },
      {
        type: getOp("eventCategory", "EQUALS"),
        parameter: [
          { type: "TEMPLATE", key: "arg0", value: "{{dl_eventCategory}}" },
          { type: "TEMPLATE", key: "arg1", value: String(row["eventCategory"]) },
        ],
      },
      {
        type: getOp("eventAction", "EQUALS"),
        parameter: [
          { type: "TEMPLATE", key: "arg0", value: "{{dl_eventAction}}" },
          { type: "TEMPLATE", key: "arg1", value: String(row["eventAction"]) },
        ],
      },
      {
        type: getOp("Page Path", "CONTAINS"),
        parameter: [
          { type: "TEMPLATE", key: "arg0", value: "{{Page Path}}" },
          { type: "TEMPLATE", key: "arg1", value: String(row["Page Path"]) },
        ],
      },
  ];

  // --- NEW: Inject Global Conditions ---
  if (config["_globalConditions"]) {
      try {
          const globalConditions: GlobalCondition[] = JSON.parse(config["_globalConditions"]);
          globalConditions.forEach(cond => {
              if (cond.variable && cond.operator && cond.value !== undefined) {
                  // Ensure variable name is wrapped in curly braces if it looks like a variable name
                  // If user typed {{Page Hostname}}, keep it. If Page Hostname, wrap it.
                  let varName = cond.variable;
                  if (!varName.startsWith("{{")) {
                      varName = `{{${varName}}}`;
                  }

                  filters.push({
                      type: cond.operator as any,
                      parameter: [
                          { type: "TEMPLATE", key: "arg0", value: varName },
                          { type: "TEMPLATE", key: "arg1", value: cond.value }
                      ]
                  });
              }
          });
      } catch (e) {
          console.warn("Failed to parse global trigger conditions", e);
      }
  }

  return {
    accountId: config.accountId,
    containerId: config.containerId,
    triggerId: String(id),
    name: row["Trigger Name in Google Tag Manager"],
    type: "CUSTOM_EVENT",
    customEventFilter: [{
      type: "EQUALS", // _event is usually strictly Equals
      parameter: [
        { type: "TEMPLATE", key: "arg0", value: "{{_event}}" },
        { type: "TEMPLATE", key: "arg1", value: row["event"] },
      ],
    }],
    filter: filters,
  };
}

export function createTag(config: ConfigMap, id: number, triggerId: string, row: TrackingRow): GtmTag {
  return {
    accountId: config.accountId,
    containerId: config.containerId,
    tagId: String(id),
    name: row["Tag Name in Google Tag Manager"],
    type: "gaawe",
    parameter: [
      { type: "BOOLEAN", key: "sendEcommerceData", value: "false" },
      { type: "TEMPLATE", key: "eventName", value: row["Event Name GA4"] },
      { type: "TEMPLATE", key: "measurementIdOverride", value: "{{GA4 measurement ID}}" },
    ],
    firingTriggerId: [triggerId],
    tagFiringOption: "ONCE_PER_EVENT",
  };
}

export function createEnhancedBuiltInVariables(config: ConfigMap): GtmVariable[] {
  const variableTypes = [
    "PAGE_URL", "PAGE_HOSTNAME", "PAGE_PATH", "REFERRER",
    "CLICK_ELEMENT", "CLICK_CLASSES", "CLICK_ID", "CLICK_TARGET", "CLICK_URL", "CLICK_TEXT",
    "FORM_ELEMENT", "FORM_CLASSES", "FORM_ID", "FORM_TARGET", "FORM_URL", "FORM_TEXT",
    "SCROLL_DEPTH_THRESHOLD",
    "EVENT", "DEBUG_MODE", "CONTAINER_VERSION",
  ];

  return variableTypes.map(type => ({
    accountId: config.accountId,
    containerId: config.containerId,
    type: type,
    name: type.replace(/_/g, " ").replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase())
  }));
}

export function createStarterPackGa4ConfigTag(config: ConfigMap, counters: Counters, triggerId: string): GtmTag {
  return {
    accountId: config.accountId,
    containerId: config.containerId,
    tagId: String(counters.tag++),
    name: "GA4 - Configuration",
    type: "gtagfe",
    parameter: [
      { type: "TEMPLATE", key: "measurementId", value: "{{GA4 measurement ID}}" },
      { type: "BOOLEAN", key: "sendPageView", value: "true" }
    ],
    firingTriggerId: [triggerId]
  };
}

export function createStarterPackAllPagesTrigger(config: ConfigMap, counters: Counters): GtmTrigger {
  return {
    accountId: config.accountId,
    containerId: config.containerId,
    triggerId: String(counters.trigger++),
    name: "All Pages",
    type: "PAGEVIEW"
  };
}
