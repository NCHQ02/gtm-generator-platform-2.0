
import { ProjectState, BuildLog, DataSource, ParsedData, AiStats, AiConfig, EnhancedTrackingRow, VariableRow, ConfigMap, DataSourceType } from '../lib/types';
import { db } from './db';
import { firestore, auth } from './firebase'; 
import { doc, setDoc, getDoc, deleteDoc, updateDoc, onSnapshot, Unsubscribe, addDoc, collection, increment } from 'firebase/firestore';

const defaultState: ProjectState = {
  isCloudSyncEnabled: false,
  apiKey: null,
  aiConfig: {
    model: 'gemini-2.5-flash',
    language: 'en',
    capabilities: {
        mapping: true,
        audit: true,
        code: true
    }
  },
  aiStats: {
    totalRequests: 0,
    mappingsGenerated: 0,
    auditsPerformed: 0,
    codeSnippetsGenerated: 0
  },
  source: null,
  existingContainer: null,
  currentData: null,
  buildHistory: []
};

let savePromise: Promise<void> = Promise.resolve();

const getUserId = () => {
    return auth.currentUser?.uid;
}

const getStorageKey = () => {
    const uid = getUserId();
    if (!uid) return 'guest_project_v1'; 
    return `user_${uid}_project_v1`; 
};

// --- CLOUD TRANSFORMERS ---
const encodeKey = (key: string) => key.replace(/\./g, '::DOT::');
const decodeKey = (key: string) => key.replace(/::DOT::/g, '.');

const sanitizeObjectForCloud = (obj: any): any => {
    if (Array.isArray(obj)) {
        return obj.map(sanitizeObjectForCloud);
    } else if (obj !== null && typeof obj === 'object') {
        const newObj: any = {};
        for (const key in obj) {
            const safeKey = encodeKey(key);
            newObj[safeKey] = sanitizeObjectForCloud(obj[key]);
        }
        return newObj;
    }
    return obj;
};

const restoreObjectFromCloud = (obj: any): any => {
    if (Array.isArray(obj)) {
        return obj.map(restoreObjectFromCloud);
    } else if (obj !== null && typeof obj === 'object') {
        const newObj: any = {};
        for (const key in obj) {
            const originalKey = decodeKey(key);
            newObj[originalKey] = restoreObjectFromCloud(obj[key]);
        }
        return newObj;
    }
    return obj;
};

const prepareForCloud = (state: ProjectState): any => {
    const clone = JSON.parse(JSON.stringify(state));
    delete clone.apiKey; 
    
    if (clone.source?.parsedSchema?.sheets) {
        clone.source.parsedSchema.sheets = clone.source.parsedSchema.sheets.map((sheet: any) => {
            if (Array.isArray(sheet.sampleRows)) {
                const safeRows = sheet.sampleRows.map((row: any[]) => ({ _row: row }));
                return { ...sheet, sampleRows: safeRows };
            }
            return sheet;
        });
    }

    if (clone.currentData) {
        clone.currentData = sanitizeObjectForCloud(clone.currentData);
    }

    return clone;
};

const restoreFromCloud = (cloudData: any): any => {
    if (cloudData.source?.parsedSchema?.sheets) {
        cloudData.source.parsedSchema.sheets = cloudData.source.parsedSchema.sheets.map((sheet: any) => {
            if (Array.isArray(sheet.sampleRows)) {
                const isWrapped = sheet.sampleRows.length > 0 && sheet.sampleRows[0]._row;
                if (isWrapped) {
                    const restoredRows = sheet.sampleRows.map((wrapper: any) => wrapper._row);
                    return { ...sheet, sampleRows: restoredRows };
                }
            }
            return sheet;
        });
    }

    if (cloudData.currentData) {
        cloudData.currentData = restoreObjectFromCloud(cloudData.currentData);
    }

    return cloudData;
}

export const storageService = {
  saveProject: async (state: ProjectState) => {
    savePromise = savePromise.then(async () => {
      try {
        const uid = getUserId();
        if (!uid) return; 

        const stateToSave = {
          ...state,
          buildHistory: state.buildHistory.slice(0, 500) 
        };
        const storageKey = getStorageKey();
        await db.set(storageKey, stateToSave);

        if (state.isCloudSyncEnabled) {
             const userDocRef = doc(firestore, "users", uid, "workspaces", "default");
             const cloudPayload = prepareForCloud(stateToSave);
             cloudPayload.isCloudSyncEnabled = true;
             await setDoc(userDocRef, { ...cloudPayload, updatedAt: new Date().toISOString() }, { merge: true });
        }

      } catch (e) {
        console.error("Storage Save Error", e);
      }
    });
    return savePromise;
  },

  patchProjectField: async (fieldPath: string, value: any, fullState: ProjectState) => {
      savePromise = savePromise.then(async () => {
          try {
              const uid = getUserId();
              if (!uid) return;

              const storageKey = getStorageKey();
              await db.set(storageKey, fullState);

              if (fullState.isCloudSyncEnabled) {
                  const userDocRef = doc(firestore, "users", uid, "workspaces", "default");
                  const safeValue = (fieldPath.startsWith('currentData')) 
                      ? sanitizeObjectForCloud(value) 
                      : value;

                  await updateDoc(userDocRef, {
                      [fieldPath]: safeValue,
                      updatedAt: new Date().toISOString()
                  });
              }
          } catch (e) {
              console.error(`Patch Error [${fieldPath}]`, e);
          }
      });
      return savePromise;
  },

  // --- USER LIMITS ---
  incrementUserUsage: async (): Promise<void> => {
      const uid = getUserId();
      if (!uid) return;
      try {
          const userRef = doc(firestore, "users", uid);
          // Atomically increment the projectsCount by 1
          await updateDoc(userRef, {
              "usage.projectsCount": increment(1)
          });
      } catch (e) {
          console.error("Failed to increment usage", e);
          throw e;
      }
  },

  // --- PUBLIC SHARING (NEW) ---
  
  createPublicShare: async (
      jsonContent: string, 
      fileName: string, 
      sourceInfo?: { sourceType?: DataSourceType, sourceUrl?: string, sourceName?: string }
  ): Promise<string> => {
      const uid = getUserId();
      if (!uid) throw new Error("Please log in to share files.");
      
      const sizeInBytes = new Blob([jsonContent]).size;
      if (sizeInBytes > 950000) {
          throw new Error(`File too large (${Math.round(sizeInBytes/1024)}KB). Firestore limit is 1MB.`);
      }

      try {
          // IMPORTANT: matches Rule `allow create: if request.resource.data.uid == request.auth.uid`
          const docRef = await addDoc(collection(firestore, "public_shares"), {
              jsonSnapshot: jsonContent,
              fileName: fileName,
              createdAt: new Date().toISOString(),
              uid: uid,
              // NEW: Save source metadata
              sourceType: sourceInfo?.sourceType || null,
              sourceUrl: sourceInfo?.sourceUrl || null,
              sourceName: sourceInfo?.sourceName || null
          });
          return docRef.id;
      } catch (e: any) {
          console.error("Share Creation Error", e);
          if (e.code === 'permission-denied') {
              throw new Error("PERMISSION_DENIED");
          }
          throw new Error(e.message || "Unknown error creating share link");
      }
  },

  getPublicShare: async (shareId: string): Promise<{ jsonSnapshot: string, fileName: string, sourceType?: string, sourceUrl?: string, sourceName?: string } | null> => {
      try {
          const docRef = doc(firestore, "public_shares", shareId);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
              return docSnap.data() as any;
          }
          return null;
      } catch (e) {
          console.error("Share Retrieval Error", e);
          return null;
      }
  },

  // --- UPDATERS ---

  addBuildLog: async (log: BuildLog) => {
    const state = await storageService.loadProject();
    state.buildHistory.unshift(log);
    await storageService.saveProject(state); 
    return state;
  },

  updateBuildLog: async (logId: string, updates: Partial<BuildLog>) => {
    const state = await storageService.loadProject();
    const newHistory = state.buildHistory.map(log => 
        log.id === logId ? { ...log, ...updates } : log
    );
    state.buildHistory = newHistory;
    // We do a full save here to ensure cloud sync picks up the shareId change if enabled
    await storageService.saveProject(state);
    return state;
  },

  updateSource: async (source: DataSource) => {
    const state = await storageService.loadProject();
    state.source = source;
    await storageService.saveProject(state);
    return state;
  },

  updateTrackingPlan: async (rows: EnhancedTrackingRow[]) => {
      const state = await storageService.loadProject();
      if (!state.currentData) return state;
      state.currentData.trackingPlan = rows;
      await storageService.patchProjectField('currentData.trackingPlan', rows, state);
      return state;
  },

  updateGlobalConfig: async (config: ConfigMap) => {
      const state = await storageService.loadProject();
      if (!state.currentData) return state;
      state.currentData.config = config;
      await storageService.patchProjectField('currentData.config', config, state);
      return state;
  },

  updateVariables: async (vars: VariableRow[]) => {
      const state = await storageService.loadProject();
      if (!state.currentData) return state;
      state.currentData.variables = vars;
      await storageService.patchProjectField('currentData.variables', vars, state);
      return state;
  },

  updateData: async (data: ParsedData) => {
    const state = await storageService.loadProject();
    state.currentData = data;
    await storageService.saveProject(state);
    return state;
  },
  
  updateApiKey: async (key: string | null) => {
    const state = await storageService.loadProject();
    state.apiKey = key;
    await storageService.saveProject(state);
    return state;
  },

  updateAiStats: async (stats: AiStats) => {
    const state = await storageService.loadProject();
    state.aiStats = stats;
    await storageService.patchProjectField('aiStats', stats, state);
    return state;
  },

  updateAiConfig: async (config: AiConfig) => {
    const state = await storageService.loadProject();
    state.aiConfig = config;
    await storageService.patchProjectField('aiConfig', config, state);
    return state;
  },

  setCloudSync: async (enabled: boolean) => {
      const state = await storageService.loadProject();
      state.isCloudSyncEnabled = enabled;
      await storageService.saveProject(state);
      return state;
  },

  forceCloudSave: async (state: ProjectState) => {
      const uid = getUserId();
      if (!uid) throw new Error("User not authenticated");
      try {
          const cloudPayload = prepareForCloud(state);
          const userDocRef = doc(firestore, "users", uid, "workspaces", "default");
          await setDoc(userDocRef, { ...cloudPayload, updatedAt: new Date().toISOString() }, { merge: true });
      } catch (e) {
          console.error("Manual Cloud Push Error", e);
          throw e;
      }
  },

  forceCloudFetch: async (): Promise<ProjectState | null> => {
      const uid = getUserId();
      if (!uid) throw new Error("User not authenticated");
      try {
          const userDocRef = doc(firestore, "users", uid, "workspaces", "default");
          const docSnap = await getDoc(userDocRef);
          if (!docSnap.exists()) return null;
          const rawCloudData = docSnap.data();
          const cloudData = restoreFromCloud(rawCloudData);
          const storageKey = getStorageKey();
          const localData = await db.get<ProjectState>(storageKey);
          const newState: ProjectState = {
              ...defaultState,
              ...localData, 
              ...cloudData, 
              apiKey: localData?.apiKey || null, 
              isCloudSyncEnabled: localData?.isCloudSyncEnabled || false 
          };
          await db.set(storageKey, newState);
          return newState;
      } catch (e) {
          console.error("Manual Cloud Pull Error", e);
          throw e;
      }
  },

  loadProject: async (): Promise<ProjectState> => {
    try {
      const uid = getUserId();
      if (!uid) return defaultState;
      const storageKey = getStorageKey();
      let localState = await db.get<ProjectState>(storageKey);
      
      if (!localState) {
          const oldLegacyData = await db.get<ProjectState>('current_project_v1');
          if (oldLegacyData) localState = oldLegacyData;
      }
      if (!localState) localState = defaultState;

      let finalState = {
        ...defaultState,
        ...localState,
        aiConfig: {
            ...defaultState.aiConfig,
            ...(localState.aiConfig || {}),
            capabilities: {
                ...defaultState.aiConfig.capabilities,
                ...(localState.aiConfig?.capabilities || {})
            }
        }
      };

      if (finalState.isCloudSyncEnabled) {
          try {
              const userDocRef = doc(firestore, "users", uid, "workspaces", "default");
              const cloudSnap = await getDoc(userDocRef);
              if (cloudSnap.exists()) {
                  const rawCloudData = cloudSnap.data();
                  const cloudData = restoreFromCloud(rawCloudData) as ProjectState;
                  finalState = {
                      ...finalState, 
                      ...cloudData,  
                      apiKey: finalState.apiKey, 
                      isCloudSyncEnabled: true
                  };
              }
              await db.set(storageKey, finalState);
          } catch (cloudErr) {
              console.error("Cloud Fetch Error (Offline?)", cloudErr);
          }
      }
      return finalState;
    } catch (e) {
      console.error("Failed to load project", e);
      return defaultState;
    }
  },

  subscribeToProject: (onUpdate: (state: ProjectState) => void): Unsubscribe | null => {
      const uid = getUserId();
      if (!uid) return null;
      const userDocRef = doc(firestore, "users", uid, "workspaces", "default");
      
      const unsubscribe = onSnapshot(userDocRef, async (docSnap) => {
          if (docSnap.exists()) {
              const rawCloudData = docSnap.data();
              const cloudData = restoreFromCloud(rawCloudData);
              const storageKey = getStorageKey();
              const currentLocal = await db.get<ProjectState>(storageKey);
              
              const newState: ProjectState = {
                  ...defaultState,
                  ...currentLocal,
                  ...cloudData, 
                  apiKey: currentLocal?.apiKey || null,
                  isCloudSyncEnabled: true 
              };
              await db.set(storageKey, newState);
              onUpdate(newState);
          }
      }, (error) => {
          console.error("Cloud Sync Subscription Error:", error);
      });
      return unsubscribe;
  },

  clearLocal: async () => {
    const storageKey = getStorageKey();
    await db.delete(storageKey); 
    await db.delete('current_project_v1');
    localStorage.removeItem('gtm_workspace_v1'); 
    return defaultState;
  },

  clearCloud: async () => {
      const uid = getUserId();
      if (!uid) throw new Error("User not authenticated");
      try {
          const userDocRef = doc(firestore, "users", uid, "workspaces", "default");
          await deleteDoc(userDocRef);
      } catch (e) {
          console.error("Failed to delete cloud workspace", e);
          throw e;
      }
  }
};
