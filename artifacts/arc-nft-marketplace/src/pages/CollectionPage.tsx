import { useMemo } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, BadgeCheck, ExternalLink, Share2, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import NFTCard from "@/components/NFTCard";
import { collections, nftItems } from "@/lib/mockData";
import { shortenAddress } from "@/lib/utils";

export default function CollectionPage() {
  const { id } = useParams<{ id: string }>();
  const collection = useMemo(() => collections.find((c) => c.id === id), [id]);
  const items = useMemo(() => nftItems.filter((n) => n.collectionId === id), [id]);

  if (!collection) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">Collection not found</h2>
        <Button asChild>
          <Link href="/explore">Back to Explore</Link>
        </Button>
      </div>
    );
  }

  const listedItems = items.filter((n) => n.listed);
  const avgPrice = listedItems.length
    ? (listedItems.reduce((s, n) => s + parseFloat(n.price), 0) / listedItems.length).toFixed(0)
    : "0";

  return (
    <div>
      {/* Banner */}
      <div className="relative h-52 sm:h-72 overflow-hidden bg-muted">
        <img
          src={collection.bannerImage}
          alt={collection.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
        <Button
          variant="secondary"
          size="sm"
          className="absolute top-4 left-4 gap-1.5 bg-background/60 backdrop-blur-sm"
          asChild
        >
          <Link href="/explore" data-testid="link-back-collection">
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </Link>
        </Button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Collection info */}
        <div className="relative -mt-12 pb-8 border-b border-border/60">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 border-background overflow-hidden shadow-xl bg-muted shrink-0">
              <img src={collection.image} alt={collection.name} className="w-full h-full object-cover" />
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-serif font-bold" data-testid="text-collection-title">
                  {collection.name}
                </h1>
                {collection.verified && <BadgeCheck className="w-5 h-5 text-primary" />}
                <Badge variant="outline">{collection.category}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                by{" "}
                <span className="font-mono text-foreground">{shortenAddress(collection.contractAddress)}</span>
              </p>
            </div>

            <div className="flex gap-2 shrink-0">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Heart className="w-3.5 h-3.5" /> Watchlist
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8">
                <Share2 className="w-3.5 h-3.5" />
              </Button>
              <Button variant="outline" size="icon" className="h-8 w-8" asChild>
                <a
                  href={`https://testnet.arcscan.app/address/${collection.contractAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="link-explorer-collection"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </Button>
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground max-w-2xl leading-relaxed">
            {collection.description}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-6">
            {[
              { label: "Floor Price", value: collection.floorPrice + " USDC" },
              { label: "Total Volume", value: collection.totalVolume + " USDC" },
              { label: "Avg. Price", value: avgPrice + " USDC" },
              { label: "Owners", value: collection.owners.toLocaleString() },
              { label: "Total Supply", value: collection.totalSupply.toLocaleString() },
            ].map((s) => (
              <div
                key={s.label}
                className="p-3 rounded-xl bg-card border border-border/60 text-center"
                data-testid={`stat-collection-${s.label.toLowerCase().replace(/ /g, "-")}`}
              >
                <p className="text-sm font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Network info */}
          <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground">
            <span className="font-mono">{shortenAddress(collection.contractAddress)}</span>
            <Badge variant="outline" className="text-xs gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
              Arc Testnet
            </Badge>
            <span>Chain ID: {collection.chainId}</span>
          </div>
        </div>

        {/* Items */}
        <div className="py-8">
          <Tabs defaultValue="items">
            <TabsList>
              <TabsTrigger value="items" data-testid="tab-items">
                Items ({items.length})
              </TabsTrigger>
              <TabsTrigger value="listed" data-testid="tab-listed">
                Listed ({listedItems.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="items" className="mt-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {items.map((nft, i) => (
                  <motion.div
                    key={nft.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.4) }}
                  >
                    <NFTCard nft={nft} />
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="listed" className="mt-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {listedItems.map((nft, i) => (
                  <motion.div
                    key={nft.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.4) }}
                  >
                    <NFTCard nft={nft} />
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
