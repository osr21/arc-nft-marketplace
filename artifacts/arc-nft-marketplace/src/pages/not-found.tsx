import { Link } from "wouter";
import { Zap, Home, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Zap className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-5xl font-serif font-bold mb-3">404</h1>
        <h2 className="text-xl font-semibold mb-2">Page not found</h2>
        <p className="text-muted-foreground mb-8">
          This page doesn't exist or has been moved. Head back to explore NFTs on Arc Testnet.
        </p>
        <div className="flex gap-3 justify-center">
          <Button className="gap-2 arc-glow" asChild>
            <Link href="/" data-testid="link-home-404">
              <Home className="w-4 h-4" /> Go Home
            </Link>
          </Button>
          <Button variant="outline" className="gap-2" asChild>
            <Link href="/explore" data-testid="link-explore-404">
              <Search className="w-4 h-4" /> Explore
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
