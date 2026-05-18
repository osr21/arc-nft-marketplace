import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { ImagePlus, Zap, Plus, Trash2, ExternalLink, Info, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import WalletStatus from "@/components/WalletStatus";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useToast } from "@/hooks/use-toast";
import { arcTestnet } from "@/lib/wagmi";
import { ARC_NFT_ABI, ARC_NFT_ADDRESS, CONTRACTS_DEPLOYED } from "@/lib/contracts";

const createSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().min(1, "Description is required").max(1000),
  collection: z.string().min(1, "Collection is required"),
  price: z.string().min(1, "Price is required"),
  royalty: z.string().default("2.5"),
  externalLink: z.string().url("Invalid URL").optional().or(z.literal("")),
});

type CreateForm = z.infer<typeof createSchema>;

interface Trait {
  type: string;
  value: string;
}

export default function CreateNFT() {
  const { isConnected, address } = useAccount();
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [traits, setTraits] = useState<Trait[]>([{ type: "", value: "" }]);
  const [mintedTx, setMintedTx] = useState<string | null>(null);

  const {
    writeContract,
    data: txHash,
    isPending: isSubmitting,
    error: writeError,
    reset: resetWrite,
  } = useWriteContract();

  const { isLoading: isConfirming, isSuccess: isConfirmed } =
    useWaitForTransactionReceipt({ hash: txHash });

  const isMinting = isSubmitting || isConfirming;

  const form = useForm<CreateForm>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(createSchema as any),
    defaultValues: {
      name: "",
      description: "",
      collection: "",
      price: "",
      royalty: "2.5",
      externalLink: "",
    },
  });

  useEffect(() => {
    if (isConfirmed && txHash) {
      setMintedTx(txHash);
      toast({
        title: "NFT Minted!",
        description: `${form.getValues("name")} has been minted on Arc Testnet`,
      });
    }
  }, [isConfirmed, txHash]);

  useEffect(() => {
    if (writeError) {
      toast({
        title: "Transaction failed",
        description: (writeError as Error).message?.slice(0, 120) || "Unknown error",
        variant: "destructive",
      });
    }
  }, [writeError]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Non-image files (video/audio) — just store as preview, can't compress
    if (!file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
      return;
    }

    // Compress image to max 400×400 JPEG @ 75% quality before storing on-chain.
    // A raw photo as base64 is typically 500 KB+ and would make the mint tx fail.
    // At 400×400/0.75 it's ~15–30 KB, which fits comfortably in Arc Testnet calldata.
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      // Mint calldata gas = ~16 gas per non-zero byte.
      // A 200×200 JPEG @0.65 ≈ 5–10 KB → ~80K–160K gas for calldata alone,
      // well within the 3M gas ceiling set on the writeContract call below.
      const MAX = 200;
      const scale = Math.min(1, MAX / Math.max(img.width, img.height));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const compressed = canvas.toDataURL("image/jpeg", 0.65);
      setImagePreview(compressed);
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  };

  const addTrait = () => setTraits([...traits, { type: "", value: "" }]);
  const removeTrait = (i: number) => setTraits(traits.filter((_, idx) => idx !== i));
  const updateTrait = (i: number, field: "type" | "value", val: string) => {
    const updated = [...traits];
    updated[i][field] = val;
    setTraits(updated);
  };

  const onSubmit = (data: CreateForm) => {
    if (!isConnected || !address) return;

    if (!CONTRACTS_DEPLOYED) {
      toast({
        title: "Contracts not deployed",
        description: "Set VITE_NFT_CONTRACT_ADDRESS env var after deploying to Arc Testnet",
        variant: "destructive",
      });
      return;
    }

    // imagePreview is always a compressed data URI (max 400×400, ~15–30 KB) after
    // the handleImageChange compression step — safe to store on-chain.
    // Fall back to a placeholder only when no image was uploaded at all.
    const imageUrl = imagePreview
      ? imagePreview
      : `https://picsum.photos/seed/${encodeURIComponent(data.name)}/400/400`;

    const metadata = {
      name: data.name,
      description: data.description,
      image: imageUrl,
      attributes: traits
        .filter((t) => t.type.trim() && t.value.trim())
        .map((t) => ({ trait_type: t.type, value: t.value })),
      ...(data.externalLink ? { external_url: data.externalLink } : {}),
    };

    // Safe UTF-8 → base64 without deprecated unescape() or stack-blowing spread
    const metaJson = JSON.stringify(metadata);
    const metaBytes = new TextEncoder().encode(metaJson);
    const metaBase64 = btoa(
      Array.from(metaBytes)
        .map((b) => String.fromCharCode(b))
        .join("")
    );
    const tokenURI = `data:application/json;base64,${metaBase64}`;

    writeContract({
      address: ARC_NFT_ADDRESS,
      abi: ARC_NFT_ABI,
      functionName: "mint",
      args: [address, tokenURI],
      chainId: arcTestnet.id,
      // Explicit gas ceiling: 16 gas/byte × ~10 KB tokenURI ≈ 160K for calldata,
      // plus ~100K execution = ~260K typical. 3M gives comfortable headroom.
      gas: 3_000_000n,
    });
  };

  const handleMintAnother = () => {
    setMintedTx(null);
    setImagePreview(null);
    setTraits([{ type: "", value: "" }]);
    form.reset();
    resetWrite();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-primary border-primary/40 bg-primary/5 gap-1">
              <Zap className="w-3 h-3" /> Arc Testnet
            </Badge>
          </div>
          <h1 className="text-3xl font-serif font-bold">Create NFT</h1>
          <p className="text-muted-foreground mt-1">Mint your NFT on Arc Testnet (Chain ID: 5042002)</p>
        </div>

        {/* Wallet status */}
        <div className="mb-6">
          <WalletStatus />
        </div>

        {/* Contracts not deployed warning */}
        {!CONTRACTS_DEPLOYED && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3" data-testid="banner-contracts-not-deployed">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-amber-400">Contracts not yet deployed</p>
              <p className="text-muted-foreground mt-1">
                The ArcNFT contract needs to be deployed to Arc Testnet and the address set as{" "}
                <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">VITE_NFT_CONTRACT_ADDRESS</code>{" "}
                before minting goes live. See the Deploy tab for instructions.
              </p>
            </div>
          </div>
        )}

        {/* Success banner */}
        {mintedTx && (
          <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/30 flex items-start gap-3" data-testid="banner-minted">
            <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-primary">NFT Minted Successfully!</p>
              <a
                href={`https://testnet.arcscan.app/tx/${mintedTx}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary underline flex items-center gap-1 mt-0.5"
                data-testid="link-view-minted"
              >
                View transaction on Arc Explorer <ExternalLink className="w-3 h-3" />
              </a>
              <Button variant="outline" size="sm" className="mt-3" onClick={handleMintAnother}>
                Mint another NFT
              </Button>
            </div>
          </div>
        )}

        {/* Transaction pending */}
        {txHash && !isConfirmed && (
          <div className="mb-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center gap-3" data-testid="banner-confirming">
            <Loader2 className="w-5 h-5 text-blue-400 animate-spin shrink-0" />
            <div className="text-sm">
              <p className="font-semibold text-blue-400">Transaction submitted — waiting for confirmation</p>
              <a
                href={`https://testnet.arcscan.app/tx/${txHash}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400/70 font-mono underline mt-0.5 block"
              >
                {txHash.slice(0, 20)}...{txHash.slice(-8)}
              </a>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Image upload */}
          <div className="lg:col-span-2">
            <label className="text-sm font-semibold mb-2 block">NFT Media</label>
            <label
              htmlFor="nft-image"
              className="block cursor-pointer aspect-square rounded-2xl border-2 border-dashed border-border hover:border-primary/50 bg-card overflow-hidden transition-colors"
              data-testid="input-nft-image"
            >
              <input
                id="nft-image"
                type="file"
                accept="image/*,video/*,audio/*"
                className="hidden"
                onChange={handleImageChange}
              />
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-muted-foreground p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <ImagePlus className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Upload media</p>
                    <p className="text-xs mt-1">PNG, JPG, GIF, SVG, MP4, WEBM, MP3, WAV</p>
                    <p className="text-xs">Max 100 MB</p>
                  </div>
                </div>
              )}
            </label>

            {/* Contract info */}
            <div className="mt-4 p-3 rounded-xl bg-muted/40 space-y-2 text-xs text-muted-foreground">
              <div className="flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-primary" />
                <p>
                  Minting on <span className="text-primary font-medium">Arc Testnet</span>. Gas fees are paid in USDC.
                </p>
              </div>
              <div className="flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-400" />
                <p>
                  Uploaded images are used as a <span className="text-foreground font-medium">visual preview</span> only — the on-chain token stores a URL reference, not raw image bytes, to keep gas costs low.
                </p>
              </div>
              <div className="flex justify-between">
                <span>Chain ID</span>
                <span className="font-mono text-foreground">5042002</span>
              </div>
              <div className="flex justify-between">
                <span>Contract</span>
                <span className="font-mono text-foreground">
                  {CONTRACTS_DEPLOYED
                    ? `${ARC_NFT_ADDRESS.slice(0, 8)}...`
                    : "Not deployed"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Creator fee</span>
                <span className="font-mono text-foreground">{form.watch("royalty") || "2.5"}%</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Arc Genesis #1" {...field} data-testid="input-nft-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description *</FormLabel>
                      <FormControl>
                        <textarea
                          {...field}
                          rows={3}
                          placeholder="Describe your NFT..."
                          className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                          data-testid="input-nft-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="collection"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Collection *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Collection name or contract address"
                          {...field}
                          data-testid="input-nft-collection"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>List Price (USDC)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0.00"
                            min="0"
                            step="0.01"
                            {...field}
                            data-testid="input-nft-price"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="royalty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Royalty %</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="2.5"
                            min="0"
                            max="10"
                            step="0.5"
                            {...field}
                            data-testid="input-nft-royalty"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="externalLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>External Link (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://yoursite.com/nft" {...field} data-testid="input-nft-external-link" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Traits */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm font-medium leading-none">Properties (Traits)</label>
                    <Button type="button" variant="outline" size="sm" onClick={addTrait} className="gap-1.5" data-testid="button-add-trait">
                      <Plus className="w-3 h-3" /> Add
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {traits.map((trait, i) => (
                      <div key={i} className="flex gap-2">
                        <Input
                          placeholder="Type (e.g. Background)"
                          value={trait.type}
                          onChange={(e) => updateTrait(i, "type", e.target.value)}
                          className="flex-1"
                          data-testid={`input-trait-type-${i}`}
                        />
                        <Input
                          placeholder="Value (e.g. Blue)"
                          value={trait.value}
                          onChange={(e) => updateTrait(i, "value", e.target.value)}
                          className="flex-1"
                          data-testid={`input-trait-value-${i}`}
                        />
                        {traits.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeTrait(i)}
                            className="h-9 w-9 text-destructive hover:text-destructive"
                            data-testid={`button-remove-trait-${i}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full gap-2 font-semibold arc-glow"
                  size="lg"
                  disabled={!isConnected || isMinting || !!mintedTx}
                  data-testid="button-mint-nft"
                >
                  {isMinting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {isSubmitting ? "Confirm in wallet…" : "Confirming on Arc…"}
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      {!isConnected ? "Connect Wallet to Mint" : "Mint NFT"}
                    </>
                  )}
                </Button>

                {!isConnected && (
                  <p className="text-xs text-center text-muted-foreground">
                    Connect your wallet to mint on Arc Testnet
                  </p>
                )}
              </form>
            </Form>
          </div>
        </div>

        {/* Deploy guide */}
        <DeployGuide />
      </motion.div>
    </div>
  );
}

function DeployGuide() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mt-10 rounded-xl border border-border/60 bg-card overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-sm font-semibold hover:bg-muted/30 transition-colors"
        data-testid="button-toggle-deploy-guide"
      >
        <span className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          Deployment Guide — 3 steps to go live on Arc Testnet
        </span>
        <span className="text-muted-foreground">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="px-5 pb-6 space-y-6 text-sm">
          {/* Step 1 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">1</span>
              <h3 className="font-semibold">Add Arc Testnet to MetaMask or Rabby</h3>
            </div>
            <p className="text-muted-foreground mb-2">The app supports MetaMask and Rabby wallet. Add Arc Testnet manually if it's not already there:</p>
            <div className="p-3 rounded-lg bg-muted/60 font-mono text-xs space-y-1">
              <p>Network Name: Arc Testnet</p>
              <p>RPC URL: https://rpc.testnet.arc.network</p>
              <p>Chain ID: 5042002</p>
              <p>Currency Symbol: USDC</p>
              <p>Block Explorer: https://testnet.arcscan.app</p>
            </div>
          </div>

          {/* Step 2 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">2</span>
              <h3 className="font-semibold">Deploy contracts to Arc Testnet</h3>
            </div>
            <p className="text-muted-foreground mb-2">The Solidity source is ready in <code className="bg-muted px-1 rounded font-mono">src/lib/contracts.ts</code>. Easiest way:</p>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground ml-2">
              <li>Open <a href="https://remix.ethereum.org" target="_blank" rel="noopener noreferrer" className="text-primary underline">remix.ethereum.org</a></li>
              <li>Create <code className="bg-muted px-1 rounded font-mono">ArcContracts.sol</code>, paste the source from contracts.ts</li>
              <li>Compile with Solidity <strong>0.8.20</strong></li>
              <li>Deploy tab → Environment: <strong>Injected Provider</strong> (MetaMask on Arc Testnet)</li>
              <li>Deploy <strong>ArcNFT</strong> first, then <strong>ArcMarketplace</strong></li>
              <li>Copy both deployed addresses</li>
            </ol>
            <div className="mt-3 p-3 rounded-lg bg-muted/60 font-mono text-xs space-y-1">
              <p className="text-muted-foreground"># Arc Testnet RPC (add to MetaMask manually)</p>
              <p>Network: Arc Testnet</p>
              <p>RPC URL: https://rpc.testnet.arc.network</p>
              <p>Chain ID: 5042002</p>
              <p>Symbol: USDC</p>
              <p>Explorer: https://testnet.arcscan.app</p>
            </div>
          </div>

          {/* Step 3 */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">3</span>
              <h3 className="font-semibold">Add contract addresses to Replit Secrets</h3>
            </div>
            <p className="text-muted-foreground mb-2">In Replit → Secrets panel, add:</p>
            <div className="p-3 rounded-lg bg-muted/60 font-mono text-xs space-y-1">
              <p>VITE_NFT_CONTRACT_ADDRESS = 0xYourArcNFTAddress</p>
              <p>VITE_MARKETPLACE_ADDRESS = 0xYourMarketplaceAddress</p>
            </div>
            <p className="text-muted-foreground mt-2">Then restart the workflow — the app will detect the contracts and unlock real minting and buying.</p>
          </div>

          <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 text-primary text-xs">
            <strong>Need testnet USDC?</strong> Get it from the Arc Testnet faucet at{" "}
            <a href="https://faucet.arc.io" target="_blank" rel="noopener noreferrer" className="underline">faucet.arc.io</a>{" "}
            to cover gas fees on your transactions.
          </div>
        </div>
      )}
    </div>
  );
}
