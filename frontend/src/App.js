import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/context/ThemeContext";
import { ProfileProvider } from "@/context/ProfileContext";
import { AIToolsProvider } from "@/context/AIToolsContext";
import { scheduleAllReminders } from "@/lib/push";
import { maybeRunDigest } from "@/lib/digest";
import Layout from "@/components/Layout";
import Today from "@/pages/Today";
import Medications from "@/pages/Medications";
import MedicationDetail from "@/pages/MedicationDetail";
import CalendarPage from "@/pages/CalendarPage";
import Insights from "@/pages/Insights";
import Inventory from "@/pages/Inventory";
import TaperPlanner from "@/pages/TaperPlanner";
import TripPlanner from "@/pages/TripPlanner";
import TaperDetail from "@/pages/TaperDetail";
import CyclicDosing from "@/pages/CyclicDosing";
import CapsuleCalculator from "@/pages/CapsuleCalculator";
import KnowledgeBase from "@/pages/KnowledgeBase";
import KnowledgeArticle from "@/pages/KnowledgeArticle";
import Assistant from "@/pages/Assistant";
import Effects from "@/pages/Effects";
import Reminders from "@/pages/Reminders";
import Profile from "@/pages/Profile";
import Settings from "@/pages/Settings";
import More from "@/pages/More";
import Legal from "@/pages/Legal";
import About from "@/pages/About";
import PremiumGate from "@/components/PremiumGate";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, staleTime: 15000, retry: 1 } },
});

function App() {
  useEffect(() => {
    // Service-worker registration lives in UpdatePrompt (see lib/swUpdate.js)
    // so registration and the update handshake stay in one place.
    // Schedule local (on-device) reminders while the app is open / installed,
    // and check whether a scheduled AI digest is due (see lib/digest.js).
    const run = () => { scheduleAllReminders().catch(() => {}); maybeRunDigest().catch(() => {}); };
    run();
    const onVis = () => { if (document.visibilityState === "visible") run(); };
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", run);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", run);
    };
  }, []);

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <div className="App noise">
          <BrowserRouter>
            <ProfileProvider>
              <AIToolsProvider>
                <Routes>
                  <Route element={<Layout />}>
                    <Route path="/" element={<Today />} />
                    <Route path="/medications" element={<Medications />} />
                    <Route path="/medications/:id" element={<MedicationDetail />} />
                    <Route path="/calendar" element={<CalendarPage />} />
                    <Route path="/insights" element={<Insights />} />
                    <Route path="/inventory" element={<Inventory />} />
                    <Route path="/trip" element={<TripPlanner />} />
                    <Route path="/taper" element={<TaperPlanner />} />
                    <Route path="/taper/:id" element={<TaperDetail />} />
                    <Route path="/cyclic" element={<CyclicDosing />} />
                    <Route path="/capsules" element={<PremiumGate feature="capsuleCalculator"><CapsuleCalculator /></PremiumGate>} />
                    <Route path="/knowledge" element={<KnowledgeBase />} />
                    <Route path="/knowledge/:id" element={<KnowledgeArticle />} />
                    <Route path="/assistant" element={<PremiumGate feature="aiAssistant"><Assistant /></PremiumGate>} />
                    <Route path="/effects" element={<Effects />} />
                    <Route path="/reminders" element={<Reminders />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/settings" element={<Settings />} />
                    <Route path="/more" element={<More />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/legal" element={<Legal />} />
                    <Route path="/legal/:doc" element={<Legal />} />
                    <Route path="/privacy" element={<Legal doc="privacy" />} />
                    <Route path="/terms" element={<Legal doc="terms" />} />
                    <Route path="/disclaimer" element={<Legal doc="disclaimer" />} />
                    <Route path="*" element={<Today />} />
                  </Route>
                </Routes>
              </AIToolsProvider>
            </ProfileProvider>
          </BrowserRouter>
          <Toaster position="top-center" richColors closeButton />
        </div>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
