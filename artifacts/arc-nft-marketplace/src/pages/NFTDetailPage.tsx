import { useState, useMemo, useEffect } from "react";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowLeft, Heart, Share2, ExternalLink, BadgeCheck, Zap,
  Clock, ShoppingCart, Tag, ChevronDown, ChevronUp, Eye,
  Loader2, CheckCircle, AlertCircle, Percent,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract, useChainId } from "wagmi";
import { parseUnits } from "viem";
import WalletStatus from "@/components/WalletStatus";
import NFTCard from "@/components/NFTCard";
import { nftItems, collections } from "@/lib/mockData";
import { shortenAddress } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { arcTestnet } from "@/lib/wagmi";
import {
  MARKETPLACE_ABI,
  MARKETPLACE_ADDRESS,
  ARC_NFT_ADDRESS,
  CONTRACTS_DEPLOYED,
} from "@/lib/contracts";

/** Compute fee breakdown from a price string and on-chain basisPoints (e.g. 250 = 2.5%) */
function useFeeBreakdown(priceStr: string, basisPoints: number) {
  const price = parseFloat(priceStr) || 0;
  const feeRate = basisPoints / 10000;
  const fee = price * feeRate;
  const sellerReceives = price - fee;
  const feePercent = (feeRate * 100).toFixed(1);
  return { price, fee, sellerReceives, feePercent };
}

const rarityColors: Record<string, string> = {
  Common: "text-muted-foreground",
  Uncommon: "text-emerald-400",
  Rare: "text-blue-400",
  Epic: "text-purple-400",
  Legendary: "text-amber-400",
};

export default function NFTDetailPage() {
  const { collectionId, tokenId } = useParams<{ collectionId: string; tokenId: string }>();
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { toast } = useToast();
  const [liked, setLiked] = useState(false);
  const [offerAmount, setOfferAmount] = useState("");
  const [showTraits, setShowTraits] = useState(true);
  const [showDetails, setShowDetails] = useState(true);
  const [imgError, setImgError] = useState(false);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);

  // Read live fee from contract (falls back to 250 = 2.5% if not deployed)
  const { data: onChainFee } = useReadContract({
    address: MARKETPLACE_ADDRESS,
    abi: MARKETPLACE_ABI,
    functionName: "feePercent",
    query: { enabled: CONTRACTS_DEPLOYED },
  });
  const feeBasisPoints = onChainFee ? Number(onChainFee) : 250;

  const nft = useMemo(
    () => nftItems.find((n) => n.collectionId === collectionId && n.tokenId === parseInt(tokenId)),
    [collectionId, tokenId]
  );
  const collection = useMemo(() => collections.find((c) => c.id === collectionId), [collectionId]);
  const otherNFTs = useMemo(
    () => nftItems.filter((n) => n.collectionId === collectionId && n.id !== nft?.id).slice(0, 6),
    [collectionId, nft]
  );

  // Buy contract call
  const {
    writeContract: writeBuy,
    data: buyTxHash,
    isPending: isBuySubmitting,
    error: buyError,
  } = useWriteContract();

  const { isLoading: isBuyConfirming, isSuccess: isBuyConfirmed } =
    useWaitForTransactionReceipt({ hash: buyTxHash });

  // Offer contract call
  const {
    writeContract: writeOffer,
    data: offerTxHash,
    isPending: isOfferSubmitting,
    error: offerError,
  } = useWriteContract();

  const { isLoading: isOfferConfirming, isSuccess: isOfferConfirmed } =
    useWaitForTransactionReceipt({ hash: offerTxHash });

  useEffect(() => {
    if (isBuyConfirmed && buyTxHash) {
      toast({
        title: "Purchase confirmed!",
        description: `You now own ${nft?.name}`,
      });
    }
  }, [isBuyConfirmed, buyTxHash]);

  useEffect(() => {
    if (buyError) {
      toast({
        title: "Purchase failed",
        description: (buyError as Error).message?.slice(0, 120) || "Transaction rejected",
        variant: "destructive",
      });
    }
  }, [buyError]);

  useEffect(() => {
    if (isOfferConfirmed) {
      toast({
        title: "Offer submitted!",
        description: `Your offer of ${offerAmount} USDC has been sent on-chain`,
      });
      setOfferDialogOpen(false);
      setOfferAmount("");
    }
  }, [isOfferConfirmed]);

  useEffect(() => {
    if (offerError) {
      toast({
        title: "Offer failed",
        description: (offerError as Error).message?.slice(0, 120) || "Transaction rejected",
        variant: "destructive",
      });
    }
  }, [offerError]);

  if (!nft || !collection) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">NFT not found</h2>
        <Button asChild><Link href="/explore">Back to Explore</Link></Button>
      </div>
    );
  }

  const handleBuy = () => {
    if (!isConnected || !CONTRACTS_DEPLOYED) return;
    if (chainId !== arcTestnet.id) {
      toast({ title: "Wrong network", description: "Switch to Arc Testnet before buying", variant: "destructive" });
      return;
    }
    // Validate price is a clean number before passing to parseUnits
    const priceNum = parseFloat(nft.price);
    if (!nft.price || isNaN(priceNum) || priceNum <= 0) {
      toast({ title: "Invalid price", description: "This NFT has no valid list price", variant: "destructive" });
      return;
    }
    // Use the deployed ArcNFT contract address — mock data contractAddresses are placeholders
    const nftContract = CONTRACTS_DEPLOYED ? ARC_NFT_ADDRESS : (nft.contractAddress as `0x${string}`);
    writeBuy({
      address: MARKETPLACE_ADDRESS,
      abi: MARKETPLACE_ABI,
      functionName: "buyItem",
      args: [nftContract, BigInt(nft.tokenId)],
      value: parseUnits(nft.price, 6),
      chainId: arcTestnet.id,
      gas: 500_000n,
    });
  };

  const handleOffer = () => {
    if (!isConnected) return;
    if (!CONTRACTS_DEPLOYED) {
      toast({ title: "Contracts not deployed", description: "Set VITE_MARKETPLACE_ADDRESS env var to enable offers", variant: "destructive" });
      return;
    }
    if (chainId !== arcTestnet.id) {
      toast({ title: "Wrong network", description: "Switch to Arc Testnet before making an offer", variant: "destructive" });
      return;
    }
    const offerNum = parseFloat(offerAmount);
    if (!offerAmount || isNaN(offerNum) || offerNum <= 0) return;
    // Minimum 0.000001 USDC = 1 micro-USDC — prevent dust / zero-value offers
    const offerMicro = parseUnits(offerAmount, 6);
    if (offerMicro === 0n) {
      toast({ title: "Offer too small", description: "Minimum offer is 0.000001 USDC", variant: "destructive" });
      return;
    }
    const nftContract = CONTRACTS_DEPLOYED ? ARC_NFT_ADDRESS : (nft.contractAddress as `0x${string}`);
    writeOffer({
      address: MARKETPLACE_ADDRESS,
      abi: MARKETPLACE_ABI,
      functionName: "makeOffer",
      args: [nftContract, BigInt(nft.tokenId), offerMicro],
      value: offerMicro,
      chainId: arcTestnet.id,
      gas: 300_000n,
    });
  };

  const isAuction = !!nft.auctionEnd;
  const isBuying = isBuySubmitting || isBuyConfirming;
  const isOffering = isOfferSubmitting || isOfferConfirming;

  // Fee breakdowns
  const buyBreakdown = useFeeBreakdown(nft.price, feeBasisPoints);
  const offerBreakdown = useFeeBreakdown(offerAmount, feeBasisPoints);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link
        href={`/collection/${collectionId}`}
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        data-testid="link-back-nft"
      >
        <ArrowLeft className="w-4 h-4" /> {collection.name}
      </Link>

      {/* Contracts not deployed notice */}
      {!CONTRACTS_DEPLOYED && (
        <div className="mb-6 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2 text-xs text-amber-400" data-testid="banner-contracts-warning">
          <AlertCircle className="w-4 h-4 shrink-0" />
          Contracts not deployed — buy/offer buttons are disabled. Deploy to Arc Testnet and set env vars to enable.
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Left: Image */}
        <div>
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="rounded-2xl overflow-hidden border border-border/60 bg-card aspect-square"
          >
            {!imgError ? (
              <img
                src={nft.image}
                alt={nft.name}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                <Zap className="w-16 h-16 text-primary/40" />
              </div>
            )}
          </motion.div>

          {/* Traits */}
          <div className="mt-4 rounded-xl border border-border/60 bg-card overflow-hidden">
            <button
              onClick={() => setShowTraits(!showTraits)}
              className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-muted/30 transition-colors"
              data-testid="button-toggle-traits"
            >
              <span className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary" /> Properties ({nft.attributes.length})
              </span>
              {showTraits ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {showTraits && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 pt-0">
                {nft.attributes.map((attr) => (
                  <div
                    key={attr.trait_type}
                    className="rounded-lg border border-primary/20 bg-primary/5 p-2 text-center"
                    data-testid={`trait-${attr.trait_type.toLowerCase()}`}
                  >
                    <p className="text-xs text-primary uppercase font-semibold">{attr.trait_type}</p>
                    <p className="text-sm font-medium mt-0.5">{attr.value}</p>
                    {attr.rarity && <p className="text-xs text-muted-foreground">{attr.rarity}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Info */}
        <div>
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <Link
                  href={`/collection/${collectionId}`}
                  className="flex items-center gap-1.5 text-sm text-primary hover:underline mb-1"
                >
                  {collection.name}
                  {collection.verified && <BadgeCheck className="w-3.5 h-3.5" />}
                </Link>
                <h1 className="text-2xl sm:text-3xl font-serif font-bold" data-testid="text-nft-title">
                  {nft.name}
                </h1>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setLiked(!liked)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border/60 hover:bg-muted/50 transition-colors text-sm"
                  data-testid="button-like-nft"
                >
                  <Heart className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
                  {nft.likes + (liked ? 1 : 0)}
                </button>
                <button className="p-2 rounded-lg border border-border/60 hover:bg-muted/50 transition-colors" data-testid="button-share-nft">
                  <Share2 className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Rarity + Views */}
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="outline" className={rarityColors[nft.rarity]}>
                {nft.rarity} · Rank #{nft.rarityRank}
              </Badge>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Eye className="w-3.5 h-3.5" /> {nft.views} views
              </span>
            </div>

            {/* Owner */}
            <div className="flex items-center gap-3 mb-5 p-3 rounded-xl bg-muted/30">
              <img src={nft.ownerAvatar} alt="owner" className="w-8 h-8 rounded-full object-cover" />
              <div>
                <p className="text-xs text-muted-foreground">Owned by</p>
                <Link
                  href={`/profile/${nft.owner}`}
                  className="text-sm font-medium text-primary hover:underline font-mono"
                  data-testid="link-owner"
                >
                  {shortenAddress(nft.owner)}
                </Link>
              </div>
            </div>

            {/* Wallet status */}
            <div className="mb-4">
              <WalletStatus />
            </div>

            {/* Buy confirmed banner */}
            {isBuyConfirmed && (
              <div className="mb-4 p-3 rounded-xl bg-primary/10 border border-primary/30 flex items-center gap-2 text-sm text-primary" data-testid="banner-buy-confirmed">
                <CheckCircle className="w-4 h-4 shrink-0" />
                Purchase confirmed!{" "}
                <a href={`https://testnet.arcscan.app/tx/${buyTxHash}`} target="_blank" rel="noopener noreferrer" className="underline text-xs ml-1">
                  View tx
                </a>
              </div>
            )}

            {/* Buy tx pending */}
            {buyTxHash && !isBuyConfirmed && (
              <div className="mb-4 p-3 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center gap-2 text-sm text-blue-400" data-testid="banner-buy-pending">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                Transaction submitted — waiting for confirmation…
              </div>
            )}

            {/* Price + Buy */}
            <div className="rounded-xl border border-border/60 bg-card p-5 mb-4">
              {isAuction ? (
                <>
                  <div className="flex items-center gap-2 text-amber-400 text-sm font-medium mb-3">
                    <Clock className="w-4 h-4 animate-pulse" /> Live Auction
                  </div>
                  <div className="flex gap-6 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Highest bid</p>
                      <p className="text-2xl font-serif font-bold" data-testid="text-highest-bid">
                        {nft.highestBid} <span className="text-sm font-normal text-muted-foreground">USDC</span>
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Ends</p>
                      <p className="text-sm font-medium">{new Date(nft.auctionEnd!).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Button
                    className="w-full gap-2 font-semibold arc-glow"
                    disabled={!isConnected || !CONTRACTS_DEPLOYED || isBuying}
                    data-testid="button-place-bid"
                  >
                    <Zap className="w-4 h-4" /> Place Bid
                  </Button>
                </>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground mb-1">Current price</p>
                  <p className="text-3xl font-serif font-bold mb-3" data-testid="text-nft-price">
                    {nft.price} <span className="text-lg font-normal text-muted-foreground">USDC</span>
                  </p>
                  {/* Fee breakdown */}
                  <div className="mb-4 rounded-lg bg-muted/40 border border-border/40 divide-y divide-border/40 text-xs">
                    <div className="flex justify-between items-center px-3 py-1.5">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Percent className="w-3 h-3" /> Marketplace fee ({buyBreakdown.feePercent}%)
                      </span>
                      <span className="font-medium text-amber-400">
                        {buyBreakdown.fee.toFixed(4)} USDC
                      </span>
                    </div>
                    <div className="flex justify-between items-center px-3 py-1.5">
                      <span className="text-muted-foreground">Seller receives</span>
                      <span className="font-medium">{buyBreakdown.sellerReceives.toFixed(4)} USDC</span>
                    </div>
                    <div className="flex justify-between items-center px-3 py-1.5 font-semibold">
                      <span>You pay</span>
                      <span className="text-primary">{buyBreakdown.price.toFixed(4)} USDC</span>
                    </div>
                  </div>
                  {nft.listed ? (
                    <Button
                      className="w-full gap-2 font-semibold arc-glow mb-3"
                      onClick={handleBuy}
                      disabled={!isConnected || !CONTRACTS_DEPLOYED || isBuying || isBuyConfirmed}
                      data-testid="button-buy-now"
                    >
                      {isBuying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {isBuySubmitting ? "Confirm in wallet…" : "Confirming on Arc…"}
                        </>
                      ) : isBuyConfirmed ? (
                        <><CheckCircle className="w-4 h-4" /> Purchased!</>
                      ) : (
                        <><ShoppingCart className="w-4 h-4" /> Buy Now</>
                      )}
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full mb-3" disabled data-testid="button-not-listed">
                      Not Listed
                    </Button>
                  )}
                </>
              )}

              {/* Make Offer */}
              <Dialog open={offerDialogOpen} onOpenChange={setOfferDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full gap-2"
                    disabled={!isConnected || !CONTRACTS_DEPLOYED}
                    data-testid="button-make-offer"
                  >
                    <Tag className="w-4 h-4" /> Make Offer
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Make an Offer</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 mt-2">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Offer price (USDC)</p>
                      <Input
                        type="number"
                        placeholder="Enter amount in USDC"
                        value={offerAmount}
                        onChange={(e) => setOfferAmount(e.target.value)}
                        data-testid="input-offer-amount"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Floor price: {collection.floorPrice} USDC · Last sale: {nft.lastSale} USDC
                    </p>
                    {/* Fee breakdown for offer */}
                    {offerBreakdown.price > 0 && (
                      <div className="rounded-lg bg-muted/40 border border-border/40 divide-y divide-border/40 text-xs">
                        <div className="flex justify-between items-center px-3 py-1.5">
                          <span className="text-muted-foreground flex items-center gap-1">
                            <Percent className="w-3 h-3" /> Marketplace fee ({offerBreakdown.feePercent}%)
                          </span>
                          <span className="font-medium text-amber-400">
                            {offerBreakdown.fee.toFixed(4)} USDC
                          </span>
                        </div>
                        <div className="flex justify-between items-center px-3 py-1.5">
                          <span className="text-muted-foreground">Seller would receive</span>
                          <span className="font-medium">{offerBreakdown.sellerReceives.toFixed(4)} USDC</span>
                        </div>
                        <div className="flex justify-between items-center px-3 py-1.5 font-semibold">
                          <span>You send</span>
                          <span className="text-primary">{offerBreakdown.price.toFixed(4)} USDC</span>
                        </div>
                      </div>
                    )}
                    <Button
                      className="w-full arc-glow"
                      onClick={handleOffer}
                      disabled={isOffering || !offerAmount || parseFloat(offerAmount) <= 0}
                      data-testid="button-submit-offer"
                    >
                      {isOffering ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                          {isOfferSubmitting ? "Confirm in wallet…" : "Confirming…"}
                        </>
                      ) : (
                        "Submit Offer"
                      )}
                    </Button>
                    {offerTxHash && !isOfferConfirmed && (
                      <p className="text-xs text-center text-muted-foreground font-mono truncate">{offerTxHash}</p>
                    )}
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* Details */}
            <div className="rounded-xl border border-border/60 bg-card overflow-hidden">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-muted/30 transition-colors"
                data-testid="button-toggle-details"
              >
                <span>Details</span>
                {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {showDetails && (
                <div className="px-4 pb-4 space-y-3 text-sm">
                  {[
                    { label: "Contract", value: shortenAddress(nft.contractAddress), mono: true },
                    { label: "Token ID", value: nft.tokenId.toString(), mono: true },
                    { label: "Token Standard", value: "ERC-721" },
                    { label: "Chain", value: "Arc Testnet" },
                    { label: "Chain ID", value: nft.chainId.toString(), mono: true },
                    { label: "Marketplace Fee", value: `${(feeBasisPoints / 100).toFixed(1)}%` },
                    { label: "Last Sale", value: `${nft.lastSale} USDC` },
                  ].map((d) => (
                    <div key={d.label} className="flex justify-between items-center">
                      <span className="text-muted-foreground">{d.label}</span>
                      <span className={d.mono ? "font-mono text-xs" : "font-medium"}>{d.value}</span>
                    </div>
                  ))}
                  <a
                    href={`https://testnet.arcscan.app/token/${nft.contractAddress}?a=${nft.tokenId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-primary hover:underline text-xs"
                    data-testid="link-view-on-explorer"
                  >
                    View on Arc Explorer <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* More from collection */}
      {otherNFTs.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-serif font-bold mb-6">More from {collection.name}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {otherNFTs.map((item) => (
              <NFTCard key={item.id} nft={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
