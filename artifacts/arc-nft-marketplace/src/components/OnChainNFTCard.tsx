import { useState } from "react";
import { Link } from "wouter";
import { Zap, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type OnChainNFT } from "@/hooks/useOwnedNFTs";
import { ARC_NFT_ADDRESS } from "@/lib/contracts";

interface Props {
  nft: OnChainNFT;
  className?: string;
}

export default function OnChainNFTCard({ nft, className }: Props) {
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={cn(
        "group rounded-xl border border-border/60 bg-card overflow-hidden nft-card-hover",
        className
      )}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {!imgError && nft.image ? (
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

        {/* Token ID badge */}
        <div className="absolute top-2 left-2">
          <Badge
            variant="outline"
            className="text-xs font-mono backdrop-blur-sm bg-background/70 border-border/60"
          >
            #{nft.tokenId}
          </Badge>
        </div>

        {/* On-chain badge */}
        <div className="absolute top-2 right-2">
          <Badge
            variant="outline"
            className="text-xs backdrop-blur-sm bg-primary/10 text-primary border-primary/30"
          >
            On-chain
          </Badge>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <div>
          <p className="text-xs text-muted-foreground truncate font-mono">
            {ARC_NFT_ADDRESS.slice(0, 6)}…{ARC_NFT_ADDRESS.slice(-4)}
          </p>
          <h3 className="font-semibold text-sm truncate mt-0.5">{nft.name}</h3>
        </div>

        {nft.attributes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {nft.attributes.slice(0, 3).map((a) => (
              <span
                key={a.trait_type}
                className="text-xs bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded"
              >
                {a.value}
              </span>
            ))}
            {nft.attributes.length > 3 && (
              <span className="text-xs text-muted-foreground px-1 py-0.5">
                +{nft.attributes.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-xs text-muted-foreground">Token #{nft.tokenId}</span>
          {nft.externalUrl && (
            <a
              href={nft.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
