import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import ScrollToTop from "./components/ScrollToTop";

import Index from "./pages/Index";
import Builder from "./pages/Builder";
import ATSScore from "./pages/ATSScore";
import NotFound from "./pages/NotFound";
import PublicLayout from "./components/site/PublicLayout";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <BrowserRouter>

          <ScrollToTop />

          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/ats-score" element={<ATSScore />} />
              {/* The About page was removed; old links land on the creator section of the home page. */}
              <Route path="/about" element={<Navigate to="/#creator" replace />} />
            </Route>
            <Route path="/builder" element={<Builder />} />
            <Route path="*" element={<NotFound />} />
          </Routes>

        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;