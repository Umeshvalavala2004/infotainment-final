import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CarStatusProvider } from "@/context/CarStatusContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { VolumeProvider } from "@/context/VolumeContext";
import { MusicProvider } from "@/context/MusicContext";
import MainPage from "./pages/MainPage";
import PhonePage from "./pages/PhonePage";
import MusicPage from "./pages/MusicPage";
import MapsPage from "./pages/MapsPage";
import SettingsPage from "./pages/SettingsPage";
import VehicleStatusPage from "./pages/VehicleStatusPage";

import VehicleSpeedTest from "./pages/VehicleSpeedTest";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <VolumeProvider>
        <MusicProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <CarStatusProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<MainPage />} />
                  <Route path="/phone" element={<PhonePage />} />
                  <Route path="/music" element={<MusicPage />} />
                  <Route path="/maps" element={<MapsPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/vehicle-status" element={<VehicleStatusPage />} />
                  <Route path="/vehicle-speed-test" element={<VehicleSpeedTest />} />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </CarStatusProvider>
          </TooltipProvider>
        </MusicProvider>
      </VolumeProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
