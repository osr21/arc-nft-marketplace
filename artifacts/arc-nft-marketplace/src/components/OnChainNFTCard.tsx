import { useState, useEffect } from "react";
import { Zap, ExternalLink, Tag, Loader2, CheckCircle2, ChevronRight } from "lucide-react";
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
import { cn } from "@/lib/utils";
import { type OnChainNFT } from "@/hooks/useOwnedNFTs";
import {
  ARC_NFT_ADDRESS,
  ARC_NFT_ABI,
  MARKETPLACE_ADDRESS,
  MARKETPLACE_ABI,
  CONTRACTS_DEPLOYED,
} from "@/lib/contracts";
import { useWriteContract, useWaitForTransactionReceipt, useChainId } from "wagmi";
import { parseUnits } from "viem";
import { arcTestnet } from "@/lib/wagmi";
import { useToast } from "@/hooks/use-toast";

interface Props {
  nft: OnChainNFT;
  /** Show "List for Sale" button — only pass true on the owner's profile */
  showListButton?: boolean;
  className?: string;
}

// ── Two-step listing flow: approve → listItem ─────────────────────────────────
function useListFlow(tokenId: number, onSuccess: () => void) {
  const { toast } = useToast();
  const chainId = useChainId();

  // Step tracking: "idle" | "approving" | "waitApprove" | "listing" | "waitList" | "done"
  const [step, setStep] = useState<
    "idle" | "approving" | "waitApprove" | "listing" | "waitList" | "done"
  >("idle");
  const [price, setPrice] = useState("");

  // ── Step 1: approve ────────────────────────────────────────────────────
  const {
    writeContract: writeApprove,
    data: approveTxHash,
    isPending: approvePending,
    error: approveError,
    reset: resetApprove,
  } = useWriteContract();

  const { isSuccess: approveConfirmed } = useWaitForTransactionReceipt({
    hash: approveTxHash,
  });

  // ── Step 2: listItem ───────────────────────────────────────────────────
  const {
    writeContract: writeList,
    data: listTxHash,
    isPending: listPending,
    error: listError,
    reset: resetList,
  } = useWriteContract();

  const { isSuccess: listConfirmed } = useWaitForTransactionReceipt({
    hash: listTxHash,
  });

  // When approve tx confirms → fire listItem
  useEffect(() => {
    if (approveConfirmed && step === "waitApprove") {
      setStep("listing");
      const priceInMicro = parseUnits(price, 6);
      writeList({
        address: MARKETPLACE_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: "listItem",
        args: [ARC_NFT_ADDRESS, BigInt(tokenId), priceInMicro],
        chainId: arcTestnet.id,
        gas: 300_000n,
      });
      setStep("waitList");
    }
  }, [approveConfirmed]);

  // When listItem tx confirms → done
  useEffect(() => {
    if (listConfirmed && step === "waitList") {
      setStep("done");
      toast({
        title: "NFT listed!",
        description: `Token #${tokenId} is now listed for ${price} USDC`,
      });
      onSuccess();
    }
  }, [listConfirmed]);

  // Surface errors
  useEffect(() => {
    if (approveError) {
      toast({
        title: "Approval failed",
        description: (approveError as Error).message?.slice(0, 120) || "Transaction rejected",
        variant: "destructive",
      });
      setStep("idle");
    }
  }, [approveError]);

  useEffect(() => {
    if (listError) {
      toast({
        title: "Listing failed",
        description: (listError as Error).message?.slice(0, 120) || "Transaction rejected",
        variant: "destructive",
      });
      setStep("idle");
    }
  }, [listError]);

  const start = (priceValue: string) => {
    if (chainId !== arcTestnet.id) {
      toast({ title: "Wrong network", description: "Switch to Arc Testnet first", variant: "destructive" });
      return;
    }
    const p = parseFloat(priceValue);
    if (!priceValue || isNaN(p) || p <= 0) {
      toast({ title: "Invalid price", description: "Enter a price greater than 0 USDC", variant: "destructive" });
      return;
    }
    const micro = parseUnits(priceValue, 6);
    if (micro === 0n) {
      toast({ title: "Price too small", description: "Minimum price is 0.000001 USDC", variant: "destructive" });
      return;
    }
    setPrice(priceValue);
    setStep("approving");
    writeApprove({
      address: ARC_NFT_ADDRESS,
      abi: ARC_NFT_ABI,
      functionName: "approve",
      args: [MARKETPLACE_ADDRESS, BigInt(tokenId)],
      chainId: arcTestnet.id,
      gas: 100_000n,
    });
    setStep("waitApprove");
  };

  const reset = () => {
    setStep("idle");
    setPrice("");
    resetApprove();
    resetList();
  };

  const isWorking = step !== "idle" && step !== "done";
  const isDone = step === "done";

  return { step, price, setPrice, start, reset, isWorking, isDone };
}

// ── Step indicator shown inside dialog ───────────────────────────────────────
function StepRow({
  num,
  label,
  sub,
  active,
  done,
}: {
  num: number;
  label: string;
  sub: string;
  active: boolean;
  done: boolean;
}) {
  return (
    <div className={cn("flex items-start gap-3 p-3 rounded-xl transition-colors",
      active ? "bg-primary/10 border border-primary/30" : "bg-muted/30")}>
      <div className={cn(
        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5",
        done ? "bg-emerald-500 text-white" : active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
      )}>
        {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : num}
      </div>
      <div>
        <p className={cn("text-sm font-medium", active ? "text-foreground" : "text-muted-foreground")}>{label}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>
      </div>
      {active && <Loader2 className="w-4 h-4 animate-spin text-primary ml-auto shrink-0 mt-1" />}
    </div>
  );
}

// ── Main card ─────────────────────────────────────────────────────────────────
export default function OnChainNFTCard({ nft, showListButton = false, className }: Props) {
  const [imgError, setImgError] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [priceInput, setPriceInput] = useState("");

  const { step, start, reset, isWorking, isDone } = useListFlow(nft.tokenId, () => {
    // keep dialog open to show success, close after 1.5 s
    setTimeout(() => setDialogOpen(false), 1500);
  });

  const handleDialogClose = (open: boolean) => {
    if (!open) reset();
    setPriceInput("");
    setDialogOpen(open);
  };

  const approveWaiting = step === "waitApprove";
  const listWaiting = step === "waitList";
  const approvedDone = step === "waitList" || step === "done";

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
          <Badge variant="outline" className="text-xs backdrop-blur-sm bg-primary/10 text-primary border-primary/30">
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
              <span key={a.trait_type} className="text-xs bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded">
                {a.value}
              </span>
            ))}
            {nft.attributes.length > 3 && (
              <span className="text-xs text-muted-foreground px-1 py-0.5">+{nft.attributes.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between pt-0.5">
          <span className="text-xs text-muted-foreground">Token #{nft.tokenId}</span>
          <div className="flex items-center gap-1.5">
            {nft.externalUrl && (
              <a href={nft.externalUrl} target="_blank" rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors">
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* List for Sale button */}
        {showListButton && CONTRACTS_DEPLOYED && (
          <Dialog open={dialogOpen} onOpenChange={handleDialogClose}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="w-full gap-1.5 mt-1 text-xs h-8 border-primary/40 text-primary hover:bg-primary/10">
                <Tag className="w-3 h-3" /> List for Sale
              </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-primary" />
                  List "{nft.name}" for Sale
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                {/* NFT preview */}
                <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/60">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted shrink-0">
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
                  </div>
                </div>

                {/* Price input — only show before flow starts */}
                {!isWorking && !isDone && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-medium">List price (USDC)</label>
                    <div className="flex gap-2 items-center">
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={priceInput}
                        onChange={(e) => setPriceInput(e.target.value)}
                        className="flex-1"
                        disabled={isWorking}
                      />
                      <span className="text-sm text-muted-foreground font-medium w-12 shrink-0">USDC</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Marketplace fee: 2.5% — you receive {priceInput && parseFloat(priceInput) > 0
                        ? (parseFloat(priceInput) * 0.975).toFixed(4)
                        : "—"} USDC
                    </p>
                  </div>
                )}

                {/* Two-step progress */}
                {(isWorking || isDone) && (
                  <div className="space-y-2">
                    <StepRow
                      num={1}
                      label="Approve marketplace"
                      sub="Allow the marketplace contract to transfer your NFT"
                      active={approveWaiting}
                      done={approvedDone || isDone}
                    />
                    <div className="flex justify-center">
                      <ChevronRight className="w-4 h-4 text-muted-foreground rotate-90" />
                    </div>
                    <StepRow
                      num={2}
                      label="List for sale"
                      sub={`List at ${step === "done" ? priceInput : priceInput} USDC`}
                      active={listWaiting}
                      done={isDone}
                    />
                  </div>
                )}

                {/* Success state */}
                {isDone && (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    Listed successfully! Your NFT is now on the marketplace.
                  </div>
                )}

                {/* Action button */}
                {!isWorking && !isDone && (
                  <Button
                    className="w-full gap-2"
                    onClick={() => start(priceInput)}
                    disabled={!priceInput || parseFloat(priceInput) <= 0}
                  >
                    <Tag className="w-4 h-4" />
                    List for Sale
                  </Button>
                )}

                {isWorking && (
                  <Button className="w-full" disabled>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    {approveWaiting ? "Waiting for approval…" : "Listing on-chain…"}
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
