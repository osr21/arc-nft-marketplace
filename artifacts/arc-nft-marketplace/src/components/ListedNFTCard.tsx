import { useState, useEffect } from "react";
import {
  Zap, ShoppingCart, Loader2, CheckCircle2, ExternalLink,
  Tag, X, Percent, Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { cn } from "@/lib/utils";
import { type ListedNFT } from "@/hooks/useListedNFTs";
import { ARC_NFT_ADDRESS, MARKETPLACE_ABI, MARKETPLACE_ADDRESS } from "@/lib/contracts";
import {
  useWriteContract,
  useWaitForTransactionReceipt,
  useChainId,
  useAccount,
} from "wagmi";
import { parseUnits } from "viem";
import { arcTestnet } from "@/lib/wagmi";
import { shortenAddress } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface Props {
  nft: ListedNFT;
  onBought?: () => void;
  onCancelled?: () => void;
  className?: string;
}

// ── shared hook for a single write + wait cycle ────────────────────────────
function useTxFlow(onSuccess?: () => void, successMsg?: string) {
  const { toast } = useToast();
  const { writeContract, data: txHash, isPending, error, reset } = useWriteContract();
  const { isLoading: confirming, isSuccess: confirmed } = useWaitForTransactionReceipt({ hash: txHash });

  useEffect(() => {
    if (confirmed && successMsg) toast({ title: successMsg });
    if (confirmed) onSuccess?.();
  }, [confirmed]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Transaction failed",
        description: (error as Error).message?.slice(0, 120) || "Rejected",
        variant: "destructive",
      });
    }
  }, [error]);

  return { writeContract, txHash, isPending, confirming, confirmed, reset, isWorking: isPending || confirming };
}

export default function ListedNFTCard({ nft, onBought, onCancelled, className }: Props) {
  const [imgError, setImgError] = useState(false);
  const [buyOpen, setBuyOpen] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");

  const { toast } = useToast();
  const chainId = useChainId();
  const { address: connectedAddress, isConnected } = useAccount();

  const isOwnListing = isConnected && connectedAddress?.toLowerCase() === nft.seller.toLowerCase();

  // ── Buy ────────────────────────────────────────────────────────────────
  const buy = useTxFlow(() => { onBought?.(); setTimeout(() => setBuyOpen(false), 1500); }, "Purchase complete!");
  const handleBuy = () => {
    if (chainId !== arcTestnet.id) {
      toast({ title: "Wrong network", description: "Switch to Arc Testnet first", variant: "destructive" });
      return;
    }
    buy.writeContract({
      address: MARKETPLACE_ADDRESS, abi: MARKETPLACE_ABI, functionName: "buyItem",
      args: [ARC_NFT_ADDRESS, BigInt(nft.tokenId)],
      value: nft.priceRaw, chainId: arcTestnet.id, gas: 300_000n,
    });
  };

  // ── Offer ──────────────────────────────────────────────────────────────
  const offer = useTxFlow(() => { setOfferAmount(""); setTimeout(() => setOfferOpen(false), 1500); }, "Offer submitted!");
  const handleOffer = () => {
    if (chainId !== arcTestnet.id) {
      toast({ title: "Wrong network", description: "Switch to Arc Testnet first", variant: "destructive" });
      return;
    }
    const val = parseFloat(offerAmount);
    if (!offerAmount || isNaN(val) || val <= 0) {
      toast({ title: "Invalid amount", description: "Enter an offer amount greater than 0", variant: "destructive" });
      return;
    }
    const micro = parseUnits(offerAmount, 6);
    if (micro === 0n) {
      toast({ title: "Amount too small", description: "Minimum offer is 0.000001 USDC", variant: "destructive" });
      return;
    }
    offer.writeContract({
      address: MARKETPLACE_ADDRESS, abi: MARKETPLACE_ABI, functionName: "makeOffer",
      args: [ARC_NFT_ADDRESS, BigInt(nft.tokenId), micro],
      value: micro, chainId: arcTestnet.id, gas: 200_000n,
    });
  };

  // ── Cancel listing ─────────────────────────────────────────────────────
  const cancel = useTxFlow(() => { onCancelled?.(); setTimeout(() => setCancelOpen(false), 1500); }, "Listing cancelled!");
  const handleCancel = () => {
    if (chainId !== arcTestnet.id) {
      toast({ title: "Wrong network", description: "Switch to Arc Testnet first", variant: "destructive" });
      return;
    }
    cancel.writeContract({
      address: MARKETPLACE_ADDRESS, abi: MARKETPLACE_ABI, functionName: "cancelListing",
      args: [ARC_NFT_ADDRESS, BigInt(nft.tokenId)],
      chainId: arcTestnet.id, gas: 200_000n,
    });
  };

  // ── Fee helpers ────────────────────────────────────────────────────────
  const feeAmt = (Number(nft.priceUSDC) * 0.025).toFixed(4);
  const offerFee = offerAmount ? (parseFloat(offerAmount) * 0.025).toFixed(4) : "—";

  // ── NFT thumbnail (reused in dialogs) ──────────────────────────────────
  const thumb = (
    <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted shrink-0">
      {nft.image && !imgError
        ? <img src={nft.image} alt={nft.name} className="w-full h-full object-cover" />
        : <div className="w-full h-full flex items-center justify-center"><Zap className="w-5 h-5 text-primary/50" /></div>}
    </div>
  );

  return (
    <div className={cn("group rounded-xl border border-border/60 bg-card overflow-hidden nft-card-hover", className)}>
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        {!imgError && nft.image
          ? <img src={nft.image} alt={nft.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" onError={() => setImgError(true)} />
          : <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20"><Zap className="w-12 h-12 text-primary/50" /></div>}

        <div className="absolute top-2 left-2">
          <Badge variant="outline" className="text-xs font-mono backdrop-blur-sm bg-background/70 border-border/60">#{nft.tokenId}</Badge>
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
          <p className="text-xs text-muted-foreground truncate font-mono">{ARC_NFT_ADDRESS.slice(0, 6)}…{ARC_NFT_ADDRESS.slice(-4)}</p>
          <h3 className="font-semibold text-sm truncate mt-0.5">{nft.name}</h3>
        </div>

        {nft.attributes.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {nft.attributes.slice(0, 2).map((a) => (
              <span key={a.trait_type} className="text-xs bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded">{a.value}</span>
            ))}
            {nft.attributes.length > 2 && <span className="text-xs text-muted-foreground px-1 py-0.5">+{nft.attributes.length - 2}</span>}
          </div>
        )}

        <div className="flex items-center justify-between pt-0.5">
          <div>
            <p className="text-xs text-muted-foreground">Price</p>
            <p className="font-bold text-sm text-primary">{nft.priceUSDC} USDC</p>
          </div>
          {nft.externalUrl && (
            <a href={nft.externalUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 transition-colors">
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <p className="text-xs text-muted-foreground truncate">
          Seller: <span className="font-mono">{shortenAddress(nft.seller, 4)}</span>
        </p>

        {/* ── Action buttons ─────────────────────────────────────────── */}

        {/* NOT CONNECTED — prompt wallet */}
        {!isConnected && (
          <ConnectButton.Custom>
            {({ openConnectModal }) => (
              <Button size="sm" variant="outline" className="w-full gap-1.5 mt-1 text-xs h-8" onClick={openConnectModal}>
                <Wallet className="w-3 h-3" /> Connect to buy
              </Button>
            )}
          </ConnectButton.Custom>
        )}

        {/* OWNER — cancel listing */}
        {isConnected && isOwnListing && (
          <Dialog open={cancelOpen} onOpenChange={(o) => { if (!o) cancel.reset(); setCancelOpen(o); }}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="w-full gap-1.5 mt-1 text-xs h-8 border-red-500/40 text-red-400 hover:bg-red-500/10">
                <X className="w-3 h-3" /> Cancel Listing
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-red-400">
                  <X className="w-4 h-4" /> Cancel Listing
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/60">
                  {thumb}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{nft.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">Token #{nft.tokenId}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Listed at {nft.priceUSDC} USDC</p>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  Your NFT will be returned to your wallet. You can re-list it at any time.
                </p>

                {cancel.confirmed && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0" /> Listing cancelled. NFT returned to your wallet.
                  </div>
                )}

                {!cancel.confirmed && (
                  <Button variant="destructive" className="w-full gap-2" onClick={handleCancel} disabled={cancel.isWorking}>
                    {cancel.isWorking
                      ? <><Loader2 className="w-4 h-4 animate-spin" />{cancel.isPending ? "Confirm in wallet…" : "Cancelling…"}</>
                      : <><X className="w-4 h-4" /> Cancel Listing</>}
                  </Button>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* BUYER — Buy Now + Make Offer */}
        {isConnected && !isOwnListing && (
          <div className="flex gap-1.5 mt-1">
            {/* Buy Now */}
            <Dialog open={buyOpen} onOpenChange={(o) => { if (!o) buy.reset(); setBuyOpen(o); }}>
              <DialogTrigger asChild>
                <Button size="sm" className="flex-1 gap-1 text-xs h-8">
                  <ShoppingCart className="w-3 h-3" /> Buy Now
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4 text-primary" /> Buy "{nft.name}"
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/60">
                    {thumb}
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{nft.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">Token #{nft.tokenId}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Seller: <span className="font-mono">{shortenAddress(nft.seller, 4)}</span></p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-muted/30 border border-border/60 divide-y divide-border/40 text-sm">
                    <div className="flex justify-between px-4 py-2.5">
                      <span className="text-muted-foreground">Item price</span>
                      <span className="font-medium">{nft.priceUSDC} USDC</span>
                    </div>
                    <div className="flex justify-between px-4 py-2.5 text-xs">
                      <span className="text-muted-foreground flex items-center gap-1"><Percent className="w-3 h-3" /> Marketplace fee (2.5%)</span>
                      <span className="text-amber-400">−{feeAmt} USDC</span>
                    </div>
                    <div className="flex justify-between px-4 py-2.5 font-semibold">
                      <span>You pay</span>
                      <span className="text-primary">{nft.priceUSDC} USDC</span>
                    </div>
                  </div>

                  {buy.confirmed && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0" /> Purchase complete! NFT is now in your wallet.
                    </div>
                  )}

                  {!buy.confirmed && (
                    <Button className="w-full gap-2" onClick={handleBuy} disabled={buy.isWorking}>
                      {buy.isWorking
                        ? <><Loader2 className="w-4 h-4 animate-spin" />{buy.isPending ? "Confirm in wallet…" : "Confirming…"}</>
                        : <><ShoppingCart className="w-4 h-4" /> Buy for {nft.priceUSDC} USDC</>}
                    </Button>
                  )}
                </div>
              </DialogContent>
            </Dialog>

            {/* Make Offer */}
            <Dialog open={offerOpen} onOpenChange={(o) => { if (!o) { offer.reset(); setOfferAmount(""); } setOfferOpen(o); }}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline" className="flex-1 gap-1 text-xs h-8">
                  <Tag className="w-3 h-3" /> Offer
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-primary" /> Make an Offer
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/60">
                    {thumb}
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">{nft.name}</p>
                      <p className="text-xs text-muted-foreground font-mono">Token #{nft.tokenId}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Listed at {nft.priceUSDC} USDC</p>
                    </div>
                  </div>

                  {!offer.confirmed && (
                    <div className="space-y-1.5">
                      <label className="text-sm font-medium">Your offer (USDC)</label>
                      <div className="flex gap-2 items-center">
                        <Input
                          type="number" min="0" step="0.01" placeholder="0.00"
                          value={offerAmount}
                          onChange={(e) => setOfferAmount(e.target.value)}
                          disabled={offer.isWorking}
                        />
                        <span className="text-sm text-muted-foreground w-12 shrink-0">USDC</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Your USDC is locked until you cancel or the seller accepts.
                      </p>
                    </div>
                  )}

                  {offerAmount && parseFloat(offerAmount) > 0 && !offer.confirmed && (
                    <div className="rounded-xl bg-muted/30 border border-border/60 divide-y divide-border/40 text-xs">
                      <div className="flex justify-between px-4 py-2 text-muted-foreground">
                        <span>Your offer</span><span>{offerAmount} USDC</span>
                      </div>
                      <div className="flex justify-between px-4 py-2 text-muted-foreground">
                        <span className="flex items-center gap-1"><Percent className="w-3 h-3" /> Fee if accepted (2.5%)</span>
                        <span className="text-amber-400">−{offerFee} USDC</span>
                      </div>
                      <div className="flex justify-between px-4 py-2 font-semibold text-sm">
                        <span>You lock</span>
                        <span className="text-primary">{offerAmount} USDC</span>
                      </div>
                    </div>
                  )}

                  {offer.confirmed && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                      <CheckCircle2 className="w-4 h-4 shrink-0" /> Offer submitted! The seller will be notified.
                    </div>
                  )}

                  {!offer.confirmed && (
                    <Button
                      className="w-full gap-2" onClick={handleOffer}
                      disabled={offer.isWorking || !offerAmount || parseFloat(offerAmount) <= 0}
                    >
                      {offer.isWorking
                        ? <><Loader2 className="w-4 h-4 animate-spin" />{offer.isPending ? "Confirm in wallet…" : "Submitting…"}</>
                        : <><Tag className="w-4 h-4" /> Submit Offer</>}
                    </Button>
                  )}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>
    </div>
  );
}
