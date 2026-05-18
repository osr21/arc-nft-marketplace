import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import { RainbowKitProvider, darkTheme, lightTheme } from "@rainbow-me/rainbowkit";
import "@rainbow-me/rainbowkit/styles.css";
import { config } from "@/lib/wagmi";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import Explore from "@/pages/Explore";
import CollectionPage from "@/pages/CollectionPage";
import NFTDetailPage from "@/pages/NFTDetailPage";
import CreateNFT from "@/pages/CreateNFT";
import ProfilePage from "@/pages/ProfilePage";
import ActivityPage from "@/pages/ActivityPage";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function AppContent() {
  const { theme } = useTheme();
  const rkTheme = theme === "dark"
    ? darkTheme({
        accentColor: "hsl(173 80% 46%)",
        accentColorForeground: "hsl(222 47% 6%)",
        borderRadius: "medium",
        fontStack: "system",
      })
    : lightTheme({
        accentColor: "hsl(173 80% 36%)",
        accentColorForeground: "white",
        borderRadius: "medium",
        fontStack: "system",
      });

  return (
    <WagmiProvider config={config}>
      <RainbowKitProvider theme={rkTheme} coolMode>
        <TooltipProvider>
          <div className="min-h-screen flex flex-col bg-background text-foreground">
            <Navbar />
            <main className="flex-1">
              <Switch>
                <Route path="/" component={Home} />
                <Route path="/explore" component={Explore} />
                <Route path="/collection/:id" component={CollectionPage} />
                <Route path="/nft/:collectionId/:tokenId" component={NFTDetailPage} />
                <Route path="/create" component={CreateNFT} />
                <Route path="/profile" component={ProfilePage} />
                <Route path="/profile/:address" component={ProfilePage} />
                <Route path="/activity" component={ActivityPage} />
                <Route component={NotFound} />
              </Switch>
            </main>
            <Footer />
          </div>
          <Toaster />
        </TooltipProvider>
      </RainbowKitProvider>
    </WagmiProvider>
  );
}

function Router() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <AppContent />
    </WouterRouter>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
