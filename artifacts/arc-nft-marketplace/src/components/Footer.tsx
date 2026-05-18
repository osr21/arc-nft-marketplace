import { Link } from "wouter";
import { Zap, Github, Twitter, ExternalLink } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-card/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
                <Zap className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-serif font-bold text-lg">ArcMarket</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The premier NFT marketplace on Arc Network — a purpose-built L1 for onchain finance with stablecoins.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <a
                href="https://twitter.com/arcnetwork"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-twitter"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="https://github.com/arcnetwork"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
                data-testid="link-github"
              >
                <Github className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Marketplace</h4>
            <ul className="space-y-2">
              {[
                { href: "/explore", label: "Explore NFTs" },
                { href: "/explore?category=Art", label: "Art" },
                { href: "/explore?category=PFP", label: "PFPs" },
                { href: "/explore?category=Generative", label: "Generative" },
                { href: "/activity", label: "Activity" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Arc Network</h4>
            <ul className="space-y-2">
              {[
                { href: "https://arc.io", label: "Arc Homepage" },
                { href: "https://docs.arc.io", label: "Documentation" },
                { href: "https://testnet.arcscan.app", label: "Block Explorer" },
                { href: "https://docs.arc.io/build", label: "Build on Arc" },
                { href: "https://faucet.arc.io", label: "Testnet Faucet" },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                  >
                    {item.label}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-sm mb-4">Network Info</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Network</span>
                <span className="font-mono text-primary">Arc Testnet</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Chain ID</span>
                <span className="font-mono">5042002</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Currency</span>
                <span className="font-mono">USDC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">RPC</span>
                <span className="font-mono text-xs truncate max-w-[120px]">rpc.testnet.arc.network</span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border/60 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; 2025 ArcMarket. Built on Arc Testnet (Chain ID: 5042002).
          </p>
          <p className="text-sm text-muted-foreground">
            Native currency: <span className="text-primary font-mono font-medium">USDC</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
