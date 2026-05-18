import { useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Filter, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { activities } from "@/lib/mockData";

const TYPES = ["All", "Sale", "Listing", "Offer", "Mint", "Transfer", "Cancel"];

const activityTypeColors: Record<string, string> = {
  sale: "text-emerald-400 bg-emerald-400/10 border-emerald-400/30",
  listing: "text-blue-400 bg-blue-400/10 border-blue-400/30",
  offer: "text-purple-400 bg-purple-400/10 border-purple-400/30",
  mint: "text-primary bg-primary/10 border-primary/30",
  transfer: "text-muted-foreground bg-muted/40 border-border",
  cancel: "text-red-400 bg-red-400/10 border-red-400/30",
};

export default function ActivityPage() {
  const [typeFilter, setTypeFilter] = useState("All");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const filteredActivities = activities.filter(
    (a) => typeFilter === "All" || a.type.toLowerCase() === typeFilter.toLowerCase()
  );

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <h1 className="text-3xl font-serif font-bold">Activity</h1>
          </div>
          <p className="text-muted-foreground text-sm">Live transactions on Arc Testnet</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          className="gap-1.5"
          data-testid="button-refresh-activity"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Type filters */}
      <div className="flex gap-2 flex-wrap mb-6">
        {TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setTypeFilter(type)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              typeFilter === type
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
            }`}
            data-testid={`filter-type-${type.toLowerCase()}`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Network info bar */}
      <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-muted/30 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Arc Testnet Live
        </span>
        <span>Chain ID: 5042002</span>
        <span>Explorer:</span>
        <a
          href="https://testnet.arcscan.app"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary flex items-center gap-1 hover:underline"
          data-testid="link-explorer-activity"
        >
          testnet.arcscan.app <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Activity table */}
      <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
        {/* Table header */}
        <div className="hidden sm:grid grid-cols-6 gap-4 px-6 py-3 border-b border-border/60 text-xs text-muted-foreground font-medium bg-muted/20">
          <span className="col-span-2">Item</span>
          <span>Type</span>
          <span>From / To</span>
          <span>Price</span>
          <span>Time</span>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground" data-testid="text-no-activity">
            <Filter className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No activity matching this filter</p>
          </div>
        ) : (
          filteredActivities.map((act, i) => (
            <motion.div
              key={act.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="grid grid-cols-4 sm:grid-cols-6 gap-4 px-4 sm:px-6 py-4 border-b border-border/40 last:border-0 items-center hover:bg-muted/20 transition-colors"
              data-testid={`row-activity-${act.id}`}
            >
              {/* Item */}
              <div className="col-span-2 flex items-center gap-3 min-w-0">
                <img
                  src={act.nftImage}
                  alt={act.nft}
                  className="w-10 h-10 rounded-xl object-cover shrink-0 border border-border/60"
                />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate" data-testid={`text-activity-nft-${act.id}`}>
                    {act.nft}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{act.collection}</p>
                </div>
              </div>

              {/* Type */}
              <div className="hidden sm:block">
                <Badge
                  variant="outline"
                  className={`text-xs capitalize ${activityTypeColors[act.type] || ""}`}
                  data-testid={`badge-type-${act.id}`}
                >
                  {act.type}
                </Badge>
              </div>

              {/* From / To */}
              <div className="hidden sm:block text-xs text-muted-foreground">
                {act.from && (
                  <p>
                    From: <span className="font-mono text-foreground">{act.from}</span>
                  </p>
                )}
                {act.to && (
                  <p>
                    To: <span className="font-mono text-foreground">{act.to}</span>
                  </p>
                )}
              </div>

              {/* Price */}
              <div className="text-sm font-medium" data-testid={`text-activity-price-${act.id}`}>
                {act.price ? (
                  <span>
                    {act.price}{" "}
                    <span className="text-xs text-muted-foreground font-normal">{act.currency}</span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </div>

              {/* Time + Explorer link */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground" data-testid={`text-activity-time-${act.id}`}>
                  {act.time}
                </span>
                <a
                  href={`https://testnet.arcscan.app/tx/${act.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                  data-testid={`link-tx-${act.id}`}
                >
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Pagination placeholder */}
      <div className="mt-6 flex justify-center">
        <Button variant="outline" size="sm" data-testid="button-load-more">
          Load More Activity
        </Button>
      </div>
    </div>
  );
}
