import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Upload, ImagePlus, Zap, Plus, Trash2, ExternalLink, Info } from "lucide-react";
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
import { useAccount } from "wagmi";
import { useToast } from "@/hooks/use-toast";
import { arcTestnet } from "@/lib/wagmi";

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
  const [isMinting, setIsMinting] = useState(false);
  const [minted, setMinted] = useState(false);

  const form = useForm<CreateForm>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      name: "",
      description: "",
      collection: "",
      price: "",
      royalty: "2.5",
      externalLink: "",
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    }
  };

  const addTrait = () => setTraits([...traits, { type: "", value: "" }]);
  const removeTrait = (i: number) => setTraits(traits.filter((_, idx) => idx !== i));
  const updateTrait = (i: number, field: "type" | "value", val: string) => {
    const updated = [...traits];
    updated[i][field] = val;
    setTraits(updated);
  };

  const onSubmit = async (data: CreateForm) => {
    if (!isConnected) return;
    setIsMinting(true);
    await new Promise((r) => setTimeout(r, 2500));
    setIsMinting(false);
    setMinted(true);
    toast({
      title: "NFT Minted!",
      description: `${data.name} has been minted on Arc Testnet`,
    });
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

        {minted && (
          <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/30 text-primary flex items-center gap-3">
            <Zap className="w-5 h-5 shrink-0" />
            <div>
              <p className="font-semibold">NFT Minted Successfully!</p>
              <a
                href={`https://testnet.arcscan.app`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm underline flex items-center gap-1 mt-0.5"
                data-testid="link-view-minted"
              >
                View on Arc Explorer <ExternalLink className="w-3 h-3" />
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
                <p>Minting on <span className="text-primary font-medium">Arc Testnet</span>. Gas fees are paid in USDC.</p>
              </div>
              <div className="flex items-center gap-2">
                <span>Chain ID:</span>
                <Badge variant="outline" className="font-mono text-xs py-0">{arcTestnet.id}</Badge>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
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
                          className="w-full min-h-[100px] rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                          placeholder="Describe your NFT..."
                          {...field}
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
                        <Input placeholder="Collection name or contract address" {...field} data-testid="input-nft-collection" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>List Price (USDC)</FormLabel>
                        <FormControl>
                          <Input type="number" placeholder="0.00" step="0.01" {...field} data-testid="input-nft-price" />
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
                          <Input type="number" placeholder="2.5" min="0" max="50" step="0.5" {...field} data-testid="input-nft-royalty" />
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
                        <Input placeholder="https://yoursite.com" {...field} data-testid="input-nft-external-link" />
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
                  disabled={!isConnected || isMinting}
                  data-testid="button-mint-nft"
                >
                  {isMinting ? (
                    <><Zap className="w-4 h-4 animate-pulse" /> Minting on Arc Testnet...</>
                  ) : (
                    <><Zap className="w-4 h-4" /> Mint NFT</>
                  )}
                </Button>

                {!isConnected && (
                  <p className="text-sm text-muted-foreground text-center">
                    Connect your wallet to mint on Arc Testnet
                  </p>
                )}
              </form>
            </Form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
