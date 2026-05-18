import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Zap, Shield, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import NFTCard from "@/components/NFTCard";
import CollectionCard from "@/components/CollectionCard";
import { collections, featuredNFTs, stats, activities } from "@/lib/mockData";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";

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

            {/* Featured NFT grid */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="grid grid-cols-2 gap-3"
            >
              {featuredNFTs.slice(0, 4).map((nft) => (
                <NFTCard key={nft.id} nft={nft} />
              ))}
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

      {/* Featured NFTs */}
      <section className="bg-card/30 border-y border-border/60 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-serif font-bold">Featured NFTs</h2>
              <p className="text-muted-foreground text-sm mt-1">Hand-picked NFTs from top creators</p>
            </div>
            <Button variant="outline" size="sm" className="gap-1.5" asChild>
              <Link href="/explore" data-testid="link-view-all-nfts">
                View all <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {featuredNFTs.slice(0, 10).map((nft, i) => (
              <motion.div
                key={nft.id}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
              >
                <NFTCard nft={nft} />
              </motion.div>
            ))}
          </div>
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
