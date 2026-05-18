import { useState, useEffect } from "react";
import { Zap, ShoppingCart, Loader2, CheckCircle2, ExternalLink, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { type ListedNFT } from "@/hooks/useListedNFTs";
import { ARC_NFT_ADDRESS, MARKETPLACE_ABI, MARKETPLACE_ADDRESS } from "@/lib/contracts";
import { useWriteContract, useWaitForTransactionReceipt, useChainId, useAccount } from "wagmi";
import { arcTestnet } from "@/lib/wagmi";
import { shortenAddress } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Props {
  nft: ListedNFT;
  onBought?: () => void;
  className?: string;
}

export default function ListedNFTCard({ nft, onBought, className }: Props) {
  const [imgError, setImgError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { toast } = useToast();
  const chainId = useChainId();
  const { address: connectedAddress } = useAccount();

  const isOwnListing =
    connectedAddress?.toLowerCase() === nft.seller.toLowerCase();

  const fee = (Number(nft.priceUSDC) * 0.025).toFixed(4);
  const youPay = nft.priceUSDC;

  // ── Buy transaction ──────────────────────────────────────────────────────
  const {
    writeContract,
    data: txHash,
    isPending,
    error: writeError,
    reset,
  } = useWriteContract();

  const { isLoading: confirming, isSuccess: confirmed } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  useEffect(() => {
    if (confirmed) {
      toast({
        title: "Purchase complete!",
        description: `You now own "${nft.name}" (Token #${nft.tokenId})`,
      });
      onBought?.();
      setTimeout(() => setDialogOpen(false), 1500);
    }
  }, [confirmed]);

  useEffect(() => {
    if (writeError) {
      toast({
        title: "Purchase failed",
        description: (writeError as Error).message?.slice(0, 120) || "Transaction rejected",
        variant: "destructive",
      });
    }
  }, [writeError]);

  const handleBuy = () => {
    if (chainId !== arcTestnet.id) {
      toast({ title: "Wrong network", description: "Switch to Arc Testnet first", variant: "destructive" });
      return;
    }
    writeContract({
      address: MARKETPLACE_ADDRESS,
      abi: MARKETPLACE_ABI,
      functionName: "buyItem",
      args: [ARC_NFT_ADDRESS, BigInt(nft.tokenId)],
      value: nft.priceRaw,
      chainId: arcTestnet.id,
      gas: 300_000n,
    });
  };

  const handleClose = (open: boolean) => {
    if (!open) reset();
    setDialogOpen(open);
  };

  const isWorking = isPending || confirming;

  return (
    <div className={cn(
      "group rounded-xl border border-border/60 bg-card overflow-hidden nft-card-hover",
      className
    )}>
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

        <div className="absolute top-2 left-2">
          <Badge variant="outline" className="text-xs font-mono backdrop-blur-sm bg-background/70 border-border/60">
            #{nft.tokenId}
          </Badge>
        </div>
        <div className="absolute top-2 right-2">
          <Badge variant="outline" className="text-xs backdrop-blur-sm bg-emerald-500/10 text-emerald-400 border-emerald-500/30 gap-1">
            <Tag className="w-2.5 h-2.5" /> Listed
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
            {nft.attributes.slice(0, 2).map((a) => (
              <span key={a.trait_type} className="text-xs bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded">
                {a.value}
              </span>
            ))}
            {nft.attributes.length > 2 && (
              <span className="text-xs text-muted-foreground px-1 py-0.5">+{nft.attributes.length - 2}</span>
            )}
          </div>
        )}

        {/* Price row */}
        <div className="flex items-center justify-between pt-0.5">
          <div>
            <p className="text-xs text-muted-foreground">Price</p>
            <p className="font-bold text-sm text-primary">{nft.priceUSDC} USDC</p>
          </div>
          {nft.externalUrl && (
            <a href={nft.externalUrl} target="_blank" rel="noopener noreferrer"
              className="text-primary hover:text-primary/80 transition-colors">
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <p className="text-xs text-muted-foreground truncate">
          Seller: <span className="font-mono">{shortenAddress(nft.seller, 4)}</span>
        </p>

        {/* Buy button */}
        {isOwnListing ? (
          <Button size="sm" variant="outline" className="w-full text-xs h-8 mt-1" disabled>
            Your listing
          </Button>
        ) : (
          <Dialog open={dialogOpen} onOpenChange={handleClose}>
            <DialogTrigger asChild>
              <Button size="sm" className="w-full gap-1.5 mt-1 text-xs h-8">
                <ShoppingCart className="w-3 h-3" /> Buy Now
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <ShoppingCart className="w-4 h-4 text-primary" />
                  Buy "{nft.name}"
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                {/* NFT preview */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/60">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
                    {nft.image && !imgError ? (
                      <img src={nft.image} alt={nft.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Zap className="w-5 h-5 text-primary/50" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{nft.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">Token #{nft.tokenId}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Seller: <span className="font-mono">{shortenAddress(nft.seller, 4)}</span>
                    </p>
                  </div>
                </div>

                {/* Price breakdown */}
                <div className="rounded-xl bg-muted/30 border border-border/60 divide-y divide-border/40 text-sm">
                  <div className="flex justify-between px-4 py-2.5">
                    <span className="text-muted-foreground">Item price</span>
                    <span className="font-medium">{youPay} USDC</span>
                  </div>
                  <div className="flex justify-between px-4 py-2.5">
                    <span className="text-muted-foreground">Marketplace fee (2.5%)</span>
                    <span className="text-muted-foreground">−{fee} USDC</span>
                  </div>
                  <div className="flex justify-between px-4 py-2.5 font-semibold">
                    <span>You pay</span>
                    <span className="text-primary">{youPay} USDC</span>
                  </div>
                </div>

                {/* Success */}
                {confirmed && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Purchase complete! NFT transferred to your wallet.
                  </div>
                )}

                {/* Action button */}
                {!confirmed && (
                  <Button className="w-full gap-2" onClick={handleBuy} disabled={isWorking}>
                    {isWorking ? (
                      <><Loader2 className="w-4 h-4 animate-spin" />
                        {isPending ? "Confirm in wallet…" : "Confirming…"}</>
                    ) : (
                      <><ShoppingCart className="w-4 h-4" /> Buy for {nft.priceUSDC} USDC</>
                    )}
                  </Button>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}
