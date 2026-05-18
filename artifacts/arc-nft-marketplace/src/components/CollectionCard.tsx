import { Link } from "wouter";
import { BadgeCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type NFTCollection } from "@/lib/mockData";

interface CollectionCardProps {
  collection: NFTCollection;
  rank?: number;
  className?: string;
}

export default function CollectionCard({ collection, rank, className }: CollectionCardProps) {
  return (
    <Link
      href={`/collection/${collection.id}`}
      className={cn(
        "group block rounded-xl border border-border/60 bg-card overflow-hidden cursor-pointer nft-card-hover",
        className
      )}
      data-testid={`card-collection-${collection.id}`}
    >
      {/* Banner */}
      <div className="relative h-28 overflow-hidden bg-muted">
        <img
          src={collection.bannerImage}
          alt={collection.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
        {rank !== undefined && (
          <div className="absolute top-2 left-2 w-7 h-7 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center text-xs font-bold">
            #{rank + 1}
          </div>
        )}
      </div>

      {/* Avatar + Info */}
      <div className="px-3 pb-3">
        <div className="-mt-6 mb-3">
          <div className="w-12 h-12 rounded-xl border-2 border-card overflow-hidden bg-muted">
            <img
              src={collection.image}
              alt={collection.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = "none";
              }}
            />
          </div>
        </div>

        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3
                className="font-bold text-sm truncate"
                data-testid={`text-collection-name-${collection.id}`}
              >
                {collection.name}
              </h3>
              {collection.verified && (
                <BadgeCheck className="w-3.5 h-3.5 text-primary shrink-0" />
              )}
            </div>
            <Badge variant="outline" className="text-xs mt-0.5">
              {collection.category}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-xs text-muted-foreground">Floor</p>
            <p
              className="font-bold text-xs text-primary"
              data-testid={`text-floor-${collection.id}`}
            >
              {collection.floorPrice} USDC
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Volume</p>
            <p className="font-bold text-xs" data-testid={`text-volume-${collection.id}`}>
              {collection.totalVolume}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Owners</p>
            <p className="font-bold text-xs">{collection.owners.toLocaleString()}</p>
          </div>
        </div>
      </div>
    </Link>
  );
}
