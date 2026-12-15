import { Navigate, Route, Routes } from "react-router";
import { Workspace } from "./workspace/Workspace";

export default function App() {
  return (
    <Routes>
      <Route path="/designs/:moduleId/:pageId" element={<Workspace />} />
      <Route path="*" element={<Navigate to="/designs/onboarding/welcome" replace />} />
    </Routes>
  );
}
