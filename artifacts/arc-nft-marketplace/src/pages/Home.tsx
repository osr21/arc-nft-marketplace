import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Zap, Shield, Globe, Tag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CollectionCard from "@/components/CollectionCard";
import ListedNFTCard from "@/components/ListedNFTCard";
import { collections, stats, activities } from "@/lib/mockData";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useListedNFTs } from "@/hooks/useListedNFTs";
import { CONTRACTS_DEPLOYED } from "@/lib/contracts";
import { useQueryClient } from "@tanstack/react-query";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.07, duration: 0.4, ease: "easeOut" as const },
  }),
};

const activityTypeColors: Record<string, string> = {
  sale: "text-emerald-400",
  listing: "text-blue-400",
  offer: "text-purple-400",
  mint: "text-primary",
  transfer: "text-muted-foreground",
  cancel: "text-red-400",
};

export default function Home() {
  const { isConnected } = useAccount();
  const { listedNFTs, isLoading: listingsLoading } = useListedNFTs();
  const queryClient = useQueryClient();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5 pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-accent/8 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Badge variant="outline" className="mb-4 text-primary border-primary/40 bg-primary/5 gap-1.5">
                  <Zap className="w-3 h-3" />
                  Arc Testnet — Chain ID 5042002
                </Badge>
                <h1 className="text-5xl sm:text-6xl font-serif font-bold leading-tight tracking-tight">
                  Discover &
                  <br />
                  <span className="gradient-text">trade NFTs</span>
                  <br />
                  on Arc
                </h1>
                <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-md">
                  The premier NFT marketplace on Arc Network — a purpose-built L1 for
                  onchain finance. Buy, sell, and create with USDC as native gas.
                </p>

                <div className="flex flex-wrap gap-3 mt-8">
                  <Button size="lg" className="gap-2 arc-glow font-semibold" asChild>
                    <Link href="/explore" data-testid="button-explore-hero">
                      Explore NFTs <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" className="gap-2" asChild>
                    <Link href="/create" data-testid="button-create-hero">
                      Create NFT
                    </Link>
                  </Button>
                  {!isConnected && (
                    <ConnectButton.Custom>
                      {({ openConnectModal }) => (
                        <Button
                          size="lg"
                          variant="ghost"
                          onClick={openConnectModal}
                          data-testid="button-connect-hero"
                        >
                          Connect Wallet
                        </Button>
                      )}
                    </ConnectButton.Custom>
                  )}
                </div>

                {/* Network callout */}
                <div className="mt-8 flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Arc Testnet Live
                  </div>
                  <div className="text-muted-foreground">RPC: rpc.testnet.arc.network</div>
                </div>
              </motion.div>
            </div>

            {/* Hero NFT grid — real listings or placeholder */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="grid grid-cols-2 gap-3"
            >
              {CONTRACTS_DEPLOYED && listingsLoading && (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-muted/40 border border-border/40 animate-pulse flex items-center justify-center">
                    <Loader2 className="w-6 h-6 text-muted-foreground/30 animate-spin" />
                  </div>
                ))
              )}
              {CONTRACTS_DEPLOYED && !listingsLoading && listedNFTs.slice(0, 4).map((nft) => (
                <ListedNFTCard key={nft.tokenId} nft={nft} onBought={() => queryClient.invalidateQueries()} onCancelled={() => queryClient.invalidateQueries()} />
              ))}
              {CONTRACTS_DEPLOYED && !listingsLoading && listedNFTs.length === 0 && (
                <div className="col-span-2 flex flex-col items-center justify-center aspect-video rounded-xl border border-dashed border-border/60 bg-muted/20 gap-3 text-muted-foreground">
                  <Tag className="w-8 h-8 opacity-30" />
                  <p className="text-sm">No NFTs listed yet</p>
                  <Button size="sm" variant="outline" asChild>
                    <Link href="/create">Mint the first one</Link>
                  </Button>
                </div>
              )}
              {!CONTRACTS_DEPLOYED && (
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="aspect-square rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-border/40 flex items-center justify-center">
                    <Zap className="w-8 h-8 text-primary/20" />
                  </div>
                ))
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-border/60 bg-card/40 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { label: "Total Volume", value: stats.totalVolume + " USDC", change: stats.volumeChange },
              { label: "NFTs Traded", value: stats.totalNFTs, change: stats.nftsChange },
              { label: "Collections", value: stats.totalCollections.toString() },
              { label: "Traders", value: stats.totalTraders },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                data-testid={`stat-${stat.label.toLowerCase().replace(/ /g, "-")}`}
              >
                <p className="text-2xl sm:text-3xl font-serif font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                  {stat.change && (
                    <span className="ml-2 text-emerald-400 font-medium">{stat.change}</span>
                  )}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-primary" />
              <h2 className="text-2xl font-serif font-bold">Trending Collections</h2>
            </div>
            <p className="text-muted-foreground text-sm">Top collections on Arc Testnet this week</p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" asChild>
            <Link href="/explore" data-testid="link-view-all-collections">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {collections.map((collection, i) => (
            <motion.div
              key={collection.id}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
            >
              <CollectionCard collection={collection} rank={i} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Live Listings */}
      <section className="bg-card/30 border-y border-border/60 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Tag className="w-5 h-5 text-primary" />
                <h2 className="text-2xl font-serif font-bold">Live Listings</h2>
                {!listingsLoading && CONTRACTS_DEPLOYED && (
                  <Badge variant="secondary" className="text-xs">
                    {listedNFTs.length} for sale
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground text-sm">NFTs listed for sale right now on Arc Testnet</p>
            </div>
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <Link href="/explore" data-testid="link-view-all-nfts">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Button>
          </div>

          {/* Loading skeleton */}
          {CONTRACTS_DEPLOYED && listingsLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="rounded-xl border border-border/40 bg-card overflow-hidden animate-pulse">
                  <div className="aspect-square bg-muted/60" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-muted/60 rounded w-2/3" />
                    <div className="h-3 bg-muted/60 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Real listings */}
          {CONTRACTS_DEPLOYED && !listingsLoading && listedNFTs.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {listedNFTs.slice(0, 10).map((nft, i) => (
                <motion.div
                  key={nft.tokenId}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                >
                  <ListedNFTCard nft={nft} onBought={() => queryClient.invalidateQueries()} onCancelled={() => queryClient.invalidateQueries()} />
                </motion.div>
              ))}
            </div>
          )}

          {/* No listings yet */}
          {CONTRACTS_DEPLOYED && !listingsLoading && listedNFTs.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <Tag className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold text-foreground">No NFTs listed yet</p>
              <p className="text-sm mt-1 mb-5">Mint an NFT and list it for sale — it appears here instantly.</p>
              <div className="flex justify-center gap-3">
                <Button asChild><Link href="/create">Mint an NFT</Link></Button>
                <Button variant="outline" asChild><Link href="/profile">My Profile</Link></Button>
              </div>
            </div>
          )}

          {/* Contracts not deployed */}
          {!CONTRACTS_DEPLOYED && (
            <div className="text-center py-12 text-muted-foreground">
              <Zap className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p className="text-sm">Deploy contracts to see live listings here.</p>
            </div>
          )}
        </div>
      </section>

      {/* Live activity */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <h2 className="text-2xl font-serif font-bold">Live Activity</h2>
            </div>
            <p className="text-muted-foreground text-sm">Real-time transactions on Arc Testnet</p>
          </div>
          <Button variant="outline" size="sm" className="gap-1.5" asChild>
            <Link href="/activity" data-testid="link-view-all-activity">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-4 px-4 py-3 border-b border-border/60 text-xs text-muted-foreground font-medium">
            <span className="col-span-2">Item</span>
            <span className="hidden sm:block">Type</span>
            <span>Price</span>
            <span>Time</span>
          </div>
          {activities.map((act, i) => (
            <motion.div
              key={act.id}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              className="grid grid-cols-4 sm:grid-cols-5 gap-4 px-4 py-3 border-b border-border/40 last:border-0 items-center hover:bg-muted/30 transition-colors"
              data-testid={`row-activity-${act.id}`}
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
              <span className={`hidden sm:block text-xs font-medium capitalize ${activityTypeColors[act.type] || ""}`}>
                {act.type}
              </span>
              <span className="text-xs font-medium">
                {act.price ? `${act.price} USDC` : "—"}
              </span>
              <span className="text-xs text-muted-foreground">{act.time}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why Arc section */}
      <section className="bg-gradient-to-br from-primary/5 to-accent/5 border-t border-border/60 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0}>
            <h2 className="text-3xl font-serif font-bold mb-3">Why build on Arc?</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-12">
              Arc is a purpose-built L1 blockchain for onchain finance — fast, cheap, and stablecoin-native.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-6">
            {[
              {
                icon: <Zap className="w-6 h-6 text-primary" />,
                title: "Stablecoin Native",
                desc: "USDC as the native gas token — no volatile gas costs. Pay fees in stablecoins.",
              },
              {
                icon: <Shield className="w-6 h-6 text-primary" />,
                title: "EVM Compatible",
                desc: "Full Solidity support. Deploy any Ethereum contract on Arc with zero changes.",
              },
              {
                icon: <Globe className="w-6 h-6 text-primary" />,
                title: "Crosschain",
                desc: "Bridge USDC across chains with CCTP. Arc App Kit handles the complexity.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                custom={i + 1}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="p-6 rounded-xl border border-border/60 bg-card text-left"
                data-testid={`card-feature-${i}`}
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  {item.icon}
                </div>
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
