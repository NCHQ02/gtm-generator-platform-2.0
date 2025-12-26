
import { create } from "zustand";
import { View } from "./types";
import { createUISlice, UISlice } from "./slices/uiSlice";
import { createProjectSlice, ProjectSlice } from "./slices/projectSlice";
import { createHistorySlice, HistorySlice } from "./slices/historySlice";

// Re-export View type for components that import it from here
export type { View };

// Composed App State Interface
export type AppState = UISlice & ProjectSlice & HistorySlice;

export const useAppStore = create<AppState>((...a) => ({
  ...createUISlice(...a),
  ...createProjectSlice(...a),
  ...createHistorySlice(...a),
}));
