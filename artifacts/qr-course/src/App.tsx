import { Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { AppProviders, AppRouter } from "@/lib/app-router";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function App() {
  useEffect(() => {
    const visitKey = "basic-restaurant-analytics-visitor-recorded";
    if (sessionStorage.getItem(visitKey)) return;

    fetch("/api/visits", { method: "POST" })
      .then((response) => {
        if (response.ok) sessionStorage.setItem(visitKey, "1");
      })
      .catch(() => {
        // A visitor record is useful but must never block the course.
      });
  }, []);

  return (
    <WouterRouter base={basePath}>
      <AppProviders>
        <TooltipProvider>
          <AppRouter />
          <Toaster />
        </TooltipProvider>
      </AppProviders>
    </WouterRouter>
  );
}
