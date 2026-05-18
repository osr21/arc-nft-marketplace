import { useState } from "react";
import { Link } from "wouter";
import { Heart, Zap, Clock, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type NFTItem } from "@/lib/mockData";

interface NFTCardProps {
  nft: NFTItem;
  className?: string;
}

const rarityColors: Record<string, string> = {
  Common: "text-muted-foreground border-muted",
  Uncommon: "text-emerald-500 border-emerald-500/30 bg-emerald-500/10",
  Rare: "text-blue-400 border-blue-400/30 bg-blue-400/10",
  Epic: "text-purple-400 border-purple-400/30 bg-purple-400/10",
  Legendary: "text-amber-400 border-amber-400/30 bg-amber-400/10",
};

export default function NFTCard({ nft, className }: NFTCardProps) {
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(nft.likes);
  const [imgError, setImgError] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setLiked(!liked);
    setLikeCount((c) => c + (liked ? -1 : 1));
  };

  const isAuction = !!nft.auctionEnd;

  return (
    <Link
      href={`/nft/${nft.collectionId}/${nft.tokenId}`}
      className={cn(
        "group block rounded-xl border border-border/60 bg-card overflow-hidden cursor-pointer nft-card-hover",
        className
      )}
      data-testid={`card-nft-${nft.id}`}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {!imgError ? (
          <img
            src={nft.image}
            alt={nft.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
            <Zap className="w-12 h-12 text-primary/50" />
          </div>
        )}

        {/* Rarity badge */}
        <div className="absolute top-2 left-2">
          <Badge
            variant="outline"
            className={cn("text-xs font-medium backdrop-blur-sm", rarityColors[nft.rarity] || "")}
          >
            {nft.rarity}
          </Badge>
        </div>

        {/* Like button */}
        <button
          onClick={handleLike}
          className="absolute top-2 right-2 flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded-full px-2 py-1 text-xs transition-all hover:bg-background"
          data-testid={`button-like-${nft.id}`}
        >
          <Heart
            className={cn("w-3 h-3 transition-colors", liked ? "fill-red-500 text-red-500" : "text-muted-foreground")}
          />
          <span className="text-muted-foreground">{likeCount}</span>
        </button>

        {/* Auction overlay */}
        {isAuction && (
          <div className="absolute bottom-2 left-2 right-2 flex items-center gap-1.5 bg-background/90 backdrop-blur-sm rounded-lg px-2 py-1.5 text-xs">
            <Clock className="w-3 h-3 text-amber-400 animate-pulse" />
            <span className="text-amber-400 font-medium">Live Auction</span>
            <span className="text-muted-foreground ml-auto">
              {nft.highestBid} USDC
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
              {nft.collection}
              <BadgeCheck className="w-3 h-3 text-primary shrink-0" />
            </p>
            <h3
              className="font-semibold text-sm truncate mt-0.5"
              data-testid={`text-nft-name-${nft.id}`}
            >
              {nft.name}
            </h3>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">
              {isAuction ? "Highest bid" : "Price"}
            </p>
            <p
              className="font-bold text-sm text-primary"
              data-testid={`text-price-${nft.id}`}
            >
              {isAuction ? nft.highestBid : nft.price}{" "}
              <span className="font-normal text-xs text-muted-foreground">USDC</span>
            </p>
          </div>
          <Button
            size="sm"
            className="h-7 text-xs px-3 opacity-0 group-hover:opacity-100 transition-opacity"
            data-testid={`button-buy-${nft.id}`}
            onClick={(e) => e.preventDefault()}
          >
            {isAuction ? "Bid" : "Buy"}
          </Button>
        </div>
      </div>
    </Link>
  );
}
