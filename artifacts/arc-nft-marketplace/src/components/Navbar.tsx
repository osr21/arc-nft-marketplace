import { useState } from "react";
import { Link, useLocation } from "wouter";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Search, Menu, X, Sun, Moon, Zap, Plus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/ThemeProvider";
import { useAccount } from "wagmi";
import { cn } from "@/lib/utils";

const baseNavLinks = [
  { href: "/explore", label: "Explore" },
  { href: "/activity", label: "Activity" },
];

export default function Navbar() {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { theme, toggleTheme } = useTheme();
  const { isConnected } = useAccount();

  const navLinks = isConnected
    ? [...baseNavLinks, { href: "/profile", label: "Profile" }]
    : baseNavLinks;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0" data-testid="link-logo">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center arc-glow">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-serif font-bold text-xl tracking-tight hidden sm:block">
              ArcMarket
            </span>
            <span className="text-xs font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded hidden sm:block">
              TESTNET
            </span>
          </Link>

          {/* Search */}
          <div className="flex-1 max-w-md hidden md:flex items-center gap-2 relative">
            <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search NFTs, collections, wallets..."
              className="pl-9 bg-secondary/50 border-border/60"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search"
            />
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5",
                  location === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
                data-testid={`link-nav-${link.label.toLowerCase()}`}
              >
                {link.label === "Profile" && <User className="w-3.5 h-3.5" />}
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link href="/create" data-testid="link-create-nft" className="hidden sm:flex">
              <Button size="sm" className="gap-1.5 font-medium">
                <Plus className="w-4 h-4" />
                Create
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="w-9 h-9"
              data-testid="button-toggle-theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>

            <ConnectButton
              accountStatus="avatar"
              showBalance={false}
              chainStatus="icon"
            />

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border/60 py-4 space-y-2">
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search NFTs, collections..."
                className="pl-9"
                data-testid="input-search-mobile"
              />
            </div>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  location === link.href
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
                onClick={() => setMobileOpen(false)}
              >
                {link.label === "Profile" && <User className="w-4 h-4" />}
                {link.label}
              </Link>
            ))}
            <Link
              href="/create"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary"
              onClick={() => setMobileOpen(false)}
            >
              <Plus className="w-4 h-4" /> Create NFT
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
