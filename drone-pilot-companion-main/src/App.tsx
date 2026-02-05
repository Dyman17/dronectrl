import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Index";
import Sensors from "./pages/Sensors";
import MapView from "./pages/MapView";
import Settings from "./pages/Settings";
import Camera from "./pages/Camera";
import Artifacts from "./pages/Artifacts";
import Database from "./pages/Database";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/sensors" element={<Sensors />} />
          <Route path="/map" element={<MapView />} />
          <Route path="/camera" element={<Camera />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/artifacts" element={<Artifacts />} />
          <Route path="/database" element={<Database />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
