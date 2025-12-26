
import { StateCreator } from 'zustand';
import { View } from '../types';

export interface UISlice {
  isHydrated: boolean;
  currentView: View;
  setView: (view: View) => void;
  // Internal helper to set hydration status
  setHydrated: (status: boolean) => void;
}

export const createUISlice: StateCreator<any, [], [], UISlice> = (set) => ({
  isHydrated: false,
  currentView: "home",
  setView: (view) => set({ currentView: view }),
  setHydrated: (status) => set({ isHydrated: status }),
});
