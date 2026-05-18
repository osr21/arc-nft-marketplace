import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, Grid3X3, LayoutList, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import NFTCard from "@/components/NFTCard";
import CollectionCard from "@/components/CollectionCard";
import { nftItems, collections } from "@/lib/mockData";

const CATEGORIES = ["All", "Art", "PFP", "Generative", "Collectible"];
const SORT_OPTIONS = [
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rarity", label: "Rarity" },
  { value: "recent", label: "Recently Listed" },
];
const RARITY_OPTIONS = ["All", "Common", "Uncommon", "Rare", "Epic", "Legendary"];
const TABS = ["NFTs", "Collections"];

type View = "grid" | "list";

export default function Explore() {
  const [tab, setTab] = useState("NFTs");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("recent");
  const [rarity, setRarity] = useState("All");
  const [view, setView] = useState<View>("grid");
  const [listedOnly, setListedOnly] = useState(false);

  const filteredNFTs = useMemo(() => {
    let items = [...nftItems];
    if (search) items = items.filter((n) => n.name.toLowerCase().includes(search.toLowerCase()) || n.collection.toLowerCase().includes(search.toLowerCase()));
    if (category !== "All") items = items.filter((n) => {
      const col = collections.find((c) => c.id === n.collectionId);
      return col?.category === category;
    });
    if (rarity !== "All") items = items.filter((n) => n.rarity === rarity);
    if (listedOnly) items = items.filter((n) => n.listed);
    if (sort === "price-asc") items.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    else if (sort === "price-desc") items.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
    else if (sort === "rarity") items.sort((a, b) => a.rarityRank - b.rarityRank);
    return items;
  }, [search, category, sort, rarity, listedOnly]);

  const filteredCollections = useMemo(() => {
    let cols = [...collections];
    if (search) cols = cols.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
    if (category !== "All") cols = cols.filter((c) => c.category === category);
    return cols;
  }, [search, category]);

  const activeFilters = [
    category !== "All" && category,
    rarity !== "All" && rarity,
    listedOnly && "Listed Only",
  ].filter(Boolean) as string[];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-serif font-bold mb-2">Explore</h1>
        <p className="text-muted-foreground">Discover NFTs on Arc Testnet</p>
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
            data-testid={`tab-${t.toLowerCase()}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={`Search ${tab.toLowerCase()}...`}
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-explore-search"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-44" data-testid="select-sort">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {tab === "NFTs" && (
            <Select value={rarity} onValueChange={setRarity}>
              <SelectTrigger className="w-36" data-testid="select-rarity">
                <SelectValue placeholder="Rarity" />
              </SelectTrigger>
              <SelectContent>
                {RARITY_OPTIONS.map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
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

      {/* Category pills */}
      <div className="flex gap-2 flex-wrap mb-4">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              category === cat
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
            }`}
            data-testid={`filter-category-${cat.toLowerCase()}`}
          >
            {cat}
          </button>
        ))}
        {tab === "NFTs" && (
          <button
            onClick={() => setListedOnly(!listedOnly)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              listedOnly
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
            }`}
            data-testid="filter-listed-only"
          >
            Listed Only
          </button>
        )}
      </div>

      {/* Active filter pills */}
      {activeFilters.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-4">
          {activeFilters.map((f) => (
            <Badge key={f} variant="secondary" className="gap-1 pr-1">
              {f}
              <button
                onClick={() => {
                  if (f === "Listed Only") setListedOnly(false);
                  else if (CATEGORIES.includes(f)) setCategory("All");
                  else setRarity("All");
                }}
              >
                <X className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Result count */}
      <p className="text-sm text-muted-foreground mb-6">
        {tab === "NFTs" ? filteredNFTs.length : filteredCollections.length} results
      </p>

      {/* Grid */}
      {tab === "NFTs" ? (
        <div className={view === "grid"
          ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          : "flex flex-col gap-2"
        }>
          {filteredNFTs.map((nft, i) => (
            <motion.div
              key={nft.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.03, 0.3) }}
            >
              <NFTCard nft={nft} />
            </motion.div>
          ))}
        </div>
      ) : (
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

      {filteredNFTs.length === 0 && tab === "NFTs" && (
        <div className="text-center py-20 text-muted-foreground" data-testid="text-no-results">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No NFTs found</p>
          <p className="text-sm">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
