
import { StateCreator } from "zustand";
import {
  ProjectState,
  DataSource,
  ParsedData,
  BuildLog,
  VariableRow,
  AiConfig,
  ExistingContainerSummary,
} from "../types";
import { storageService } from "../../services/storage";
import { validateTrackingRow } from "../validators";
import { useToast } from "../toast";

const DEFAULT_PROJECT_STATE: ProjectState = {
  isCloudSyncEnabled: false,
  apiKey: null,
  aiConfig: {
    model: "gemini-2.5-flash",
    language: "en",
    capabilities: {
      mapping: true,
      audit: true,
      code: true,
    },
  },
  aiStats: {
    totalRequests: 0,
    mappingsGenerated: 0,
    auditsPerformed: 0,
    codeSnippetsGenerated: 0,
  },
  source: null,
  existingContainer: null,
  currentData: null,
  buildHistory: [],
};

export interface ProjectSlice {
  project: ProjectState;

  // Lifecycle
  loadProject: () => Promise<void>;
  unloadProject: () => void;
  
  // Data Setters
  setProjectData: (data: ParsedData, source: DataSource) => void;
  setApiKey: (key: string) => void;
  setAiConfig: (config: AiConfig) => void;
  setExistingContainer: (container: ExistingContainerSummary | null) => void;
  
  // Cloud Sync
  toggleCloudSync: (enabled: boolean) => Promise<void>;
  pushToCloud: () => Promise<void>;
  pullFromCloud: () => Promise<boolean>;
  wipeCloudData: () => Promise<void>;
  resetWorkspace: () => Promise<void>;
  importProjectState: (state: ProjectState) => void;

  // AI
  incrementAiUsage: (type: 'mapping' | 'audit' | 'code') => void;

  // Data Mutations
  updateRow: (id: string, field: string, value: string) => void;
  toggleRow: (id: string) => void;
  bulkToggleRows: (ids: string[], isActive: boolean) => void;
  updateConfig: (key: string, value: string) => void;
  updateVariable: (index: number, field: keyof VariableRow, value: string) => void;
  addVariable: () => void;
  removeVariable: (index: number) => void;
  commitBuild: (log: BuildLog) => void;
}

// We expect 'any' here as it needs to access methods from HistorySlice and UISlice
export const createProjectSlice: StateCreator<any, [], [], ProjectSlice> = (set, get) => ({
  project: DEFAULT_PROJECT_STATE,

  loadProject: async () => {
    try {
      const loaded = await storageService.loadProject();
      set({ project: loaded, isHydrated: true, history: { past: [], future: [] } });
    } catch (e) {
      console.error("Failed to hydrate store", e);
      set({ isHydrated: true });
    }
  },

  unloadProject: () => {
    set({
      project: DEFAULT_PROJECT_STATE,
      isHydrated: false,
      currentView: "home",
      history: { past: [], future: [] },
    });
  },

  setApiKey: (key) => {
    const { project } = get();
    const newProject = { ...project, apiKey: key };
    set({ project: newProject });
    storageService.updateApiKey(key);
  },

  toggleCloudSync: async (enabled) => {
    const { project } = get();

    if (enabled) {
      try {
        const cloudData = await storageService.forceCloudFetch();

        if (cloudData) {
          const mergedState = { ...cloudData, isCloudSyncEnabled: true };
          set({ project: mergedState, history: { past: [], future: [] } });
          await storageService.saveProject(mergedState);
          useToast.getState().addToast({
            type: "success",
            title: "Sync Enabled",
            message: "Found existing cloud data. Merged successfully.",
          });
        } else {
          const newProject = { ...project, isCloudSyncEnabled: true };
          set({ project: newProject });
          await storageService.saveProject(newProject);
          useToast.getState().addToast({
            type: "success",
            title: "Sync Enabled",
            message: "Local workspace uploaded to cloud.",
          });
        }
      } catch (e) {
        console.error("Sync Enable Error:", e);
        useToast.getState().addToast({
          type: "error",
          title: "Sync Failed",
          message: "Could not connect to cloud. Sync disabled for safety.",
        });
        set({ project: { ...project, isCloudSyncEnabled: false } });
      }
    } else {
      const newProject = { ...project, isCloudSyncEnabled: false };
      set({ project: newProject });
      await storageService.saveProject(newProject);
    }
  },

  pushToCloud: async () => {
    const { project } = get();
    await storageService.forceCloudSave(project);
  },

  pullFromCloud: async () => {
    const newData = await storageService.forceCloudFetch();
    if (newData) {
      set({ project: newData, history: { past: [], future: [] } });
      return true;
    }
    return false;
  },

  setAiConfig: (config) => {
    const { project } = get();
    const newProject = { ...project, aiConfig: config };
    set({ project: newProject });
    storageService.updateAiConfig(config);
  },

  incrementAiUsage: (type) => {
    const { project } = get();
    const newStats = { ...project.aiStats };

    newStats.totalRequests += 1;
    newStats.lastUsed = new Date().toISOString();

    if (type === "mapping") newStats.mappingsGenerated += 1;
    if (type === "audit") newStats.auditsPerformed += 1;
    if (type === "code") newStats.codeSnippetsGenerated += 1;

    const newProject = { ...project, aiStats: newStats };
    set({ project: newProject });
    storageService.updateAiStats(newStats);
  },

  setProjectData: (data, source) => {
    const { project } = get();
    const newProject = { ...project, currentData: data, source };

    set({
      project: newProject,
      currentView: "workspace",
      history: { past: [], future: [] },
    });

    storageService.updateSource(source).then(() => {
      storageService.updateData(data);
    });
  },

  setExistingContainer: (container) => {
    const { project } = get();
    const newProject = { ...project, existingContainer: container };
    set({ project: newProject });
    storageService.saveProject(newProject);
  },

  updateRow: (id, field, value) => {
    const { project, captureSnapshot } = get();
    if (!project.currentData) return;

    captureSnapshot(); // History Slice method

    const updatedRows = project.currentData.trackingPlan.map((row) => {
      if (row.id === id) {
        const tempRow = { ...row, [field]: value };
        const issues = validateTrackingRow(tempRow);
        const hasErrors = issues.some((i) => i.severity === "error");

        return {
          ...tempRow,
          isValid: !hasErrors,
          issues: issues,
          errors: issues.map((i) => i.message),
        };
      }
      return row;
    });

    const newData = { ...project.currentData, trackingPlan: updatedRows };
    const newProject = { ...project, currentData: newData };

    set({ project: newProject });
    storageService.updateTrackingPlan(updatedRows);
  },

  toggleRow: (id) => {
    const { project, captureSnapshot } = get();
    if (!project.currentData) return;

    captureSnapshot();

    const updatedRows = project.currentData.trackingPlan.map((row) =>
      row.id === id ? { ...row, isActive: !row.isActive } : row
    );

    const newData = { ...project.currentData, trackingPlan: updatedRows };
    const newProject = { ...project, currentData: newData };

    set({ project: newProject });
    storageService.updateTrackingPlan(updatedRows);
  },

  bulkToggleRows: (ids, isActive) => {
    const { project, captureSnapshot } = get();
    if (!project.currentData) return;

    captureSnapshot();

    const updatedRows = project.currentData.trackingPlan.map((row) =>
      ids.includes(row.id) ? { ...row, isActive: isActive } : row
    );

    const newData = { ...project.currentData, trackingPlan: updatedRows };
    const newProject = { ...project, currentData: newData };

    set({ project: newProject });
    storageService.updateTrackingPlan(updatedRows);
  },

  updateConfig: (key, value) => {
    const { project, captureSnapshot } = get();
    if (!project.currentData) return;

    captureSnapshot();

    const newConfig = { ...project.currentData.config, [key]: value };
    const newData = { ...project.currentData, config: newConfig };

    const newProject = { ...project, currentData: newData };
    set({ project: newProject });
    storageService.updateGlobalConfig(newConfig);
  },

  updateVariable: (index, field, value) => {
    const { project, captureSnapshot } = get();
    if (!project.currentData) return;

    captureSnapshot();

    const updatedVariables = [...project.currentData.variables];
    updatedVariables[index] = {
      ...updatedVariables[index],
      [field]: value,
    };

    const newData = { ...project.currentData, variables: updatedVariables };
    const newProject = { ...project, currentData: newData };

    set({ project: newProject });
    storageService.updateVariables(updatedVariables);
  },

  addVariable: () => {
    const { project, captureSnapshot } = get();
    if (!project.currentData) return;

    captureSnapshot();

    const newVar: VariableRow = {
      name: "New Variable",
      type: "Constant",
      value: "",
    };
    const updatedVariables = [...project.currentData.variables, newVar];

    const newData = { ...project.currentData, variables: updatedVariables };
    const newProject = { ...project, currentData: newData };

    set({ project: newProject });
    storageService.updateVariables(updatedVariables);
  },

  removeVariable: (index) => {
    const { project, captureSnapshot } = get();
    if (!project.currentData) return;

    captureSnapshot();

    const updatedVariables = project.currentData.variables.filter(
      (_, i) => i !== index
    );

    const newData = { ...project.currentData, variables: updatedVariables };
    const newProject = { ...project, currentData: newData };

    set({ project: newProject });
    storageService.updateVariables(updatedVariables);
  },

  commitBuild: (log) => {
    const { project } = get();
    const newHistory = [log, ...project.buildHistory].slice(0, 500);
    const newProject = { ...project, buildHistory: newHistory };

    set({ project: newProject });
    storageService.addBuildLog(log);
  },

  resetWorkspace: async () => {
    const defaultState = await storageService.clearLocal();
    set({
      project: defaultState,
      currentView: "connect",
      history: { past: [], future: [] },
    });
  },

  wipeCloudData: async () => {
    await storageService.clearCloud();
    const { project } = get();
    const newProject = { ...project, isCloudSyncEnabled: false };
    set({ project: newProject });
    await storageService.saveProject(newProject);
  },

  importProjectState: (state) => {
    set({
      project: state,
      currentView: "workspace",
      history: { past: [], future: [] },
    });
    storageService.saveProject(state);
  },
});
