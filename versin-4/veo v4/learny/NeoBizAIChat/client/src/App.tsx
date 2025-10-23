import { Switch, Route } from "wouter";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppSidebar } from "@/components/app-sidebar";
import NotFound from "@/pages/not-found";
import Connection from "@/pages/connection";
import Configuration from "@/pages/configuration";
import Products from "@/pages/products";
import Sales from "@/pages/sales";
import type { BusinessConfig } from "@shared/schema";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Connection} />
      <Route path="/config" component={Configuration} />
      <Route path="/products" component={Products} />
      <Route path="/sales" component={Sales} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { data: config } = useQuery<BusinessConfig>({
    queryKey: ["/api/config"],
  });

  const toggleAiMutation = useMutation({
    mutationFn: (enabled: boolean) =>
      apiRequest("PATCH", "/api/config/ai-toggle", { aiEnabled: enabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/config"] });
    },
  });

  const handleAiToggle = (enabled: boolean) => {
    toggleAiMutation.mutate(enabled);
  };

  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar aiEnabled={config?.aiEnabled ?? true} onAiToggle={handleAiToggle} />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b bg-background">
            <div className="flex items-center gap-4">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {config?.businessName || "NeoBiz AI Chat"}
                </h2>
                <p className="text-xs text-muted-foreground">
                  WhatsApp Business Assistant
                </p>
              </div>
            </div>
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto p-6 bg-background">
            <div className="max-w-7xl mx-auto">
              <Router />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
