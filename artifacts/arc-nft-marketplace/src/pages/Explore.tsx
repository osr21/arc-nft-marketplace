import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Search, SlidersHorizontal, Grid3X3, LayoutList, X,
  Loader2, Tag, PackageOpen, RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Link } from "wouter";
import ListedNFTCard from "@/components/ListedNFTCard";
import CollectionCard from "@/components/CollectionCard";
import { collections } from "@/lib/mockData";
import { useListedNFTs } from "@/hooks/useListedNFTs";
import { CONTRACTS_DEPLOYED } from "@/lib/contracts";
import { useQueryClient } from "@tanstack/react-query";

const SORT_OPTIONS = [
  { value: "recent", label: "Recently Listed" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const TABS = ["For Sale", "Collections"];
type View = "grid" | "list";

export default function Explore() {
  const [tab, setTab] = useState("For Sale");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("recent");
  const [view, setView] = useState<View>("grid");
  const queryClient = useQueryClient();

  const { listedNFTs, isLoading, totalSupply } = useListedNFTs();

  const filteredNFTs = useMemo(() => {
    let items = [...listedNFTs];
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (n) =>
          n.name.toLowerCase().includes(q) ||
          n.seller.toLowerCase().includes(q) ||
          String(n.tokenId).includes(q)
      );
    }
    if (sort === "price-asc") items.sort((a, b) => Number(a.priceRaw - b.priceRaw));
    else if (sort === "price-desc") items.sort((a, b) => Number(b.priceRaw - a.priceRaw));
    else items.sort((a, b) => b.tokenId - a.tokenId);
    return items;
  }, [listedNFTs, search, sort]);

  const filteredCollections = useMemo(() => {
    let cols = [...collections];
    if (search) cols = cols.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
    return cols;
  }, [search]);

  const refresh = () => queryClient.invalidateQueries();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold mb-2">Explore</h1>
          <p className="text-muted-foreground">
            {CONTRACTS_DEPLOYED
              ? `${listedNFTs.length} NFT${listedNFTs.length !== 1 ? "s" : ""} listed for sale on Arc Testnet`
              : "Discover NFTs on Arc Testnet"}
          </p>
        </div>
        {CONTRACTS_DEPLOYED && (
          <Button variant="outline" size="sm" onClick={refresh} className="gap-1.5 shrink-0">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-muted/50 rounded-lg w-fit mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              tab === t ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
            data-testid={`tab-${t.toLowerCase().replace(/ /g, "-")}`}
          >
            {t}
            {t === "For Sale" && CONTRACTS_DEPLOYED && !isLoading && (
              <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0">
                {listedNFTs.length}
              </Badge>
            )}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={tab === "For Sale" ? "Search by name, address, token ID…" : "Search collections…"}
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-explore-search"
          />
        </div>

        <div className="flex gap-2">
          {tab === "For Sale" && (
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger className="w-48" data-testid="select-sort">
                <SlidersHorizontal className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <div className="flex gap-1 p-1 bg-muted/50 rounded-lg">
            <button
              onClick={() => setView("grid")}
              className={`p-1.5 rounded ${view === "grid" ? "bg-card shadow-sm" : "text-muted-foreground"}`}
              data-testid="button-grid-view"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={`p-1.5 rounded ${view === "list" ? "bg-card shadow-sm" : "text-muted-foreground"}`}
              data-testid="button-list-view"
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Active search pill */}
      {search && (
        <div className="flex gap-2 mb-4">
          <Badge variant="secondary" className="gap-1 pr-1">
            "{search}"
            <button onClick={() => setSearch("")}>
              <X className="w-3 h-3" />
            </button>
          </Badge>
        </div>
      )}

      {/* ── For Sale tab ─────────────────────────────────────────────────── */}
      {tab === "For Sale" && (
        <>
          {/* Contracts not set up */}
          {!CONTRACTS_DEPLOYED && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-8 text-center">
              <PackageOpen className="w-10 h-10 mx-auto mb-3 text-amber-400/70" />
              <p className="font-semibold text-amber-300 mb-1">Contracts not connected</p>
              <p className="text-sm text-muted-foreground">
                Deploy the contracts and set{" "}
                <code className="bg-muted px-1 rounded">VITE_NFT_CONTRACT_ADDRESS</code> and{" "}
                <code className="bg-muted px-1 rounded">VITE_MARKETPLACE_ADDRESS</code> to see live listings.
              </p>
            </div>
          )}

          {/* Loading */}
          {CONTRACTS_DEPLOYED && isLoading && (
            <div className="flex flex-col items-center py-20 gap-3 text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-sm">Reading {totalSupply} token{totalSupply !== 1 ? "s" : ""} from Arc Testnet…</p>
            </div>
          )}

          {/* Results */}
          {CONTRACTS_DEPLOYED && !isLoading && filteredNFTs.length > 0 && (
            <>
              <p className="text-sm text-muted-foreground mb-4">
                {filteredNFTs.length} result{filteredNFTs.length !== 1 ? "s" : ""}
              </p>
              <div className={
                view === "grid"
                  ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                  : "flex flex-col gap-2"
              }>
                {filteredNFTs.map((nft, i) => (
                  <motion.div
                    key={nft.tokenId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.3) }}
                  >
                    <ListedNFTCard
                      nft={nft}
                      onBought={refresh}
                      onCancelled={refresh}
                      className={view === "list" ? "flex-row" : ""}
                    />
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {/* Empty — no listings yet */}
          {CONTRACTS_DEPLOYED && !isLoading && listedNFTs.length === 0 && !search && (
            <div className="text-center py-20 text-muted-foreground" data-testid="text-no-results">
              <Tag className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-semibold text-foreground">No NFTs listed yet</p>
              <p className="text-sm mt-1 mb-6">
                Mint an NFT then list it for sale — it will appear here instantly.
              </p>
              <div className="flex justify-center gap-3">
                <Button asChild>
                  <Link href="/create">Mint an NFT</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/profile">My Profile</Link>
                </Button>
              </div>
            </div>
          )}

          {/* Empty — search yielded nothing */}
          {CONTRACTS_DEPLOYED && !isLoading && listedNFTs.length > 0 && filteredNFTs.length === 0 && (
            <div className="text-center py-20 text-muted-foreground">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No listings match "{search}"</p>
              <button className="text-primary text-sm mt-2 hover:underline" onClick={() => setSearch("")}>
                Clear search
              </button>
            </div>
          )}
        </>
      )}

      {/* ── Collections tab ───────────────────────────────────────────────── */}
      {tab === "Collections" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredCollections.map((col, i) => (
            <motion.div
              key={col.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.3) }}
            >
              <CollectionCard collection={col} rank={i} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
