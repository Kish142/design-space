export type TestDataAction = "populate" | "samples" | "reset";
export type TestDataAdapter = {
  run: (action: TestDataAction) => void;
  importData: (data: unknown) => void;
  exportData: () => unknown;
};
