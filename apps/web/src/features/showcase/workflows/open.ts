import { create } from "zustand";

/** Which workflow is open in the builder. Recipes set it before sliding over. */
export const useOpenWorkflow = create<{ id: string; open: (id: string) => void }>((set) => ({
  id: "w2",
  open: (id) => set({ id }),
}));
