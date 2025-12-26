
import { StateCreator } from 'zustand';
import { ParsedData } from '../types';
import { storageService } from '../../services/storage';
// We use 'any' for the store type here to avoid circular imports during definition,
// but it expects the structure of the full AppState
export interface HistorySlice {
  history: {
    past: ParsedData[];
    future: ParsedData[];
  };
  undo: () => void;
  redo: () => void;
  captureSnapshot: () => void;
}

export const createHistorySlice: StateCreator<any, [], [], HistorySlice> = (set, get) => ({
  history: { past: [], future: [] },

  captureSnapshot: () => {
    const { project, history } = get();
    if (!project.currentData) return;

    // Deep clone to prevent reference issues
    const snapshot = JSON.parse(JSON.stringify(project.currentData));
    // Limit stack to 20 to save memory
    const newPast = [...history.past, snapshot].slice(-20);

    set({ history: { past: newPast, future: [] } });
  },

  undo: () => {
    const { history, project } = get();
    if (history.past.length === 0 || !project.currentData) return;

    const previous = history.past[history.past.length - 1];
    const newPast = history.past.slice(0, -1);
    
    // Push current state to future
    const currentSnapshot = JSON.parse(JSON.stringify(project.currentData));

    set({
      project: { ...project, currentData: previous },
      history: {
        past: newPast,
        future: [currentSnapshot, ...history.future]
      }
    });
    
    // Async persist to ensure data isn't lost
    storageService.updateData(previous);
  },

  redo: () => {
    const { history, project } = get();
    if (history.future.length === 0 || !project.currentData) return;

    const next = history.future[0];
    const newFuture = history.future.slice(1);
    
    // Push current state to past
    const currentSnapshot = JSON.parse(JSON.stringify(project.currentData));

    set({
      project: { ...project, currentData: next },
      history: {
        past: [...history.past, currentSnapshot],
        future: newFuture
      }
    });

    storageService.updateData(next);
  },
});
