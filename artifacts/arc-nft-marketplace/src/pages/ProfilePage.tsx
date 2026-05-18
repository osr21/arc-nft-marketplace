import { useState } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import {
  Copy, ExternalLink, Settings, BadgeCheck,
  Grid3X3, Tag, Clock, Loader2, PackageOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { activities } from "@/lib/mockData";
import { shortenAddress } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useOwnedNFTs } from "@/hooks/useOwnedNFTs";
import OnChainNFTCard from "@/components/OnChainNFTCard";
import { CONTRACTS_DEPLOYED } from "@/lib/contracts";

const activityTypeColors: Record<string, string> = {
  sale: "text-emerald-400",
  listing: "text-blue-400",
  offer: "text-purple-400",
  mint: "text-primary",
  transfer: "text-muted-foreground",
  cancel: "text-red-400",
};

export default function ProfilePage() {
  const { address: paramAddress } = useParams<{ address?: string }>();
  const { address: connectedAddress, isConnected } = useAccount();
  const { toast } = useToast();

  const address = (paramAddress || connectedAddress) as `0x${string}` | undefined;

  // isOwn: no param (viewing /profile) OR param matches connected wallet
  const isOwn =
    isConnected &&
    (!paramAddress ||
      paramAddress.toLowerCase() === connectedAddress?.toLowerCase());

  // ── On-chain portfolio ──────────────────────────────────────────────────
  const { nfts, isLoading, totalSupply } = useOwnedNFTs(address);

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      toast({ title: "Address copied!" });
    }
  };

  if (!address && !isConnected) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <BadgeCheck className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Connect your wallet</h2>
        <p className="text-muted-foreground mb-6">
          Connect to view your NFTs and activity on Arc Testnet
        </p>
        <ConnectButton />
      </div>
    );
  }

  const displayAddress = address || "0x...";

  return (
    <div>
      {/* Banner */}
      <div className="h-40 sm:h-56 bg-gradient-to-br from-primary/20 via-background to-accent/20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-accent/10" />
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Identity row */}
        <div className="relative -mt-10 pb-6 border-b border-border/60 flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="w-20 h-20 rounded-2xl border-4 border-background bg-gradient-to-br from-primary to-accent flex items-center justify-center text-2xl font-bold text-primary-foreground shadow-xl">
            {displayAddress.slice(2, 4).toUpperCase()}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h1
                className="text-xl sm:text-2xl font-serif font-bold font-mono"
                data-testid="text-profile-address"
              >
                {shortenAddress(displayAddress, 6)}
              </h1>
              {isOwn && (
                <Badge variant="outline" className="text-primary border-primary/40">
                  You
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="outline" className="gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                Arc Testnet
              </Badge>
              <span className="font-mono">{displayAddress}</span>
              <button
                onClick={copyAddress}
                className="hover:text-foreground transition-colors"
                data-testid="button-copy-address"
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <a
                href={`https://testnet.arcscan.app/address/${displayAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-profile-explorer"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Explorer
              </a>
            </Button>
            {isOwn && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5"
                data-testid="button-edit-profile"
              >
                <Settings className="w-3.5 h-3.5" /> Edit
              </Button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-4 py-6 border-b border-border/60">
          {[
            {
              label: "NFTs Owned",
              value: isLoading ? "…" : nfts.length.toString(),
            },
            {
              label: "Total Minted",
              value: CONTRACTS_DEPLOYED ? (isLoading ? "…" : totalSupply.toString()) : "—",
            },
            { label: "Volume", value: "—" },
            { label: "Offers", value: "—" },
          ].map((s) => (
            <div
              key={s.label}
              className="text-center p-3 rounded-xl bg-card border border-border/60"
              data-testid={`stat-profile-${s.label.toLowerCase().replace(/ /g, "-")}`}
            >
              <p className="text-lg font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="py-8">
          <Tabs defaultValue="owned">
            <TabsList>
              <TabsTrigger value="owned" className="gap-1.5" data-testid="tab-owned">
                <Grid3X3 className="w-3.5 h-3.5" />
                Owned {!isLoading && `(${nfts.length})`}
              </TabsTrigger>
              <TabsTrigger value="activity" className="gap-1.5" data-testid="tab-activity">
                <Clock className="w-3.5 h-3.5" /> Activity
              </TabsTrigger>
            </TabsList>

            {/* ── Owned NFTs ────────────────────────────────────────────── */}
            <TabsContent value="owned" className="mt-6">
              {/* Contracts not deployed — show a notice */}
              {!CONTRACTS_DEPLOYED && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-6 text-center mb-6">
                  <PackageOpen className="w-8 h-8 mx-auto mb-2 text-amber-400/70" />
                  <p className="text-sm font-medium text-amber-300">Contracts not yet connected</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Set <code className="bg-muted px-1 rounded">VITE_NFT_CONTRACT_ADDRESS</code> to
                    see your on-chain NFTs here.
                  </p>
                </div>
              )}

              {/* Loading */}
              {CONTRACTS_DEPLOYED && isLoading && (
                <div className="flex flex-col items-center py-16 gap-3 text-muted-foreground">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <p className="text-sm">Reading from Arc Testnet…</p>
                </div>
              )}

              {/* Real NFTs */}
              {CONTRACTS_DEPLOYED && !isLoading && nfts.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {nfts.map((nft, i) => (
                    <motion.div
                      key={nft.tokenId}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <OnChainNFTCard nft={nft} showListButton={isOwn} />
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Empty state */}
              {CONTRACTS_DEPLOYED && !isLoading && nfts.length === 0 && (
                <div className="text-center py-16 text-muted-foreground">
                  <PackageOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="font-medium">No NFTs found on-chain</p>
                  <p className="text-xs mt-1">
                    {isOwn
                      ? "Mint your first NFT to see it here."
                      : "This address hasn't minted any NFTs yet."}
                  </p>
                  {isOwn && (
                    <Button variant="outline" className="mt-4" asChild>
                      <Link href="/create">Mint an NFT</Link>
                    </Button>
                  )}
                </div>
              )}
            </TabsContent>

            {/* ── Activity ──────────────────────────────────────────────── */}
            <TabsContent value="activity" className="mt-6">
              <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
                <div className="grid grid-cols-5 gap-4 px-4 py-3 border-b border-border/60 text-xs text-muted-foreground font-medium">
                  <span className="col-span-2">Item</span>
                  <span>Type</span>
                  <span>Price</span>
                  <span>Time</span>
                </div>
                {activities.map((act, i) => (
                  <motion.div
                    key={act.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="grid grid-cols-5 gap-4 px-4 py-3 border-b border-border/40 last:border-0 items-center hover:bg-muted/30 transition-colors"
                    data-testid={`row-profile-activity-${act.id}`}
                  >
                    <div className="col-span-2 flex items-center gap-2 min-w-0">
                      <img
                        src={act.nftImage}
                        alt={act.nft}
                        className="w-8 h-8 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{act.nft}</p>
                        <p className="text-xs text-muted-foreground truncate">{act.collection}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-medium capitalize ${activityTypeColors[act.type] || ""}`}
                    >
                      {act.type}
                    </span>
                    <span className="text-xs font-medium">
                      {act.price ? `${act.price} USDC` : "—"}
                    </span>
                    <span className="text-xs text-muted-foreground">{act.time}</span>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
