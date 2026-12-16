import { create } from "zustand";

export type ElementDetails = {
  id: string;
  name: string;
  tag: string;
  properties: Record<string, string>;
  tokens: Record<string, string>;
};

type InspectorState = {
  inspecting: boolean;
  zoom: number | null;
  selected: ElementDetails | null;
  setInspecting: (inspecting: boolean) => void;
  setZoom: (zoom: number | null) => void;
  select: (selected: ElementDetails | null) => void;
};

export const useInspector = create<InspectorState>((set) => ({
  inspecting: false,
  zoom: null,
  selected: null,
  setInspecting: (inspecting) => set({ inspecting, selected: null }),
  setZoom: (zoom) => set({ zoom: zoom === null ? null : Math.max(0.2, Math.min(1.5, zoom)) }),
  select: (selected) => set({ selected }),
}));
