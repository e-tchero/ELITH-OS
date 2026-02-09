import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import CodeEngine from "@/pages/CodeEngine";
import SystemControl from "@/pages/SystemControl";
import Vision from "@/pages/Vision";
import Plugins from "@/pages/Plugins";
import WorkflowBuilder from "@/pages/WorkflowBuilder";
import Network from "@/pages/Network";
import Memory from "@/pages/Memory";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/code-engine" element={<CodeEngine />} />
        <Route path="/system-control" element={<SystemControl />} />
        <Route path="/vision" element={<Vision />} />
        <Route path="/plugins" element={<Plugins />} />
        <Route path="/workflow" element={<WorkflowBuilder />} />
        <Route path="/network" element={<Network />} />
        <Route path="/memory" element={<Memory />} />
      </Routes>
    </Router>
  );
}
