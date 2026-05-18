import { useMemo } from "react";
import { useReadContract, useReadContracts } from "wagmi";
import { formatUnits } from "viem";
import {
  ARC_NFT_ABI,
  ARC_NFT_ADDRESS,
  MARKETPLACE_ABI,
  MARKETPLACE_ADDRESS,
  CONTRACTS_DEPLOYED,
} from "@/lib/contracts";
import { type OnChainNFT } from "@/hooks/useOwnedNFTs";

export interface ListedNFT extends OnChainNFT {
  seller: `0x${string}`;
  priceRaw: bigint;
  priceUSDC: string;
}

type ListingTuple = {
  seller: `0x${string}`;
  nftContract: `0x${string}`;
  tokenId: bigint;
  price: bigint;
  active: boolean;
};

function parseTokenURI(uri: string): Omit<OnChainNFT, "tokenId"> | null {
  try {
    if (uri.startsWith("data:application/json;base64,")) {
      const b64 = uri.slice("data:application/json;base64,".length);
      const json = decodeURIComponent(
        Array.from(atob(b64))
          .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
          .join("")
      );
      const meta = JSON.parse(json);
      return {
        name: meta.name ?? "Untitled",
        description: meta.description ?? "",
        image: meta.image ?? "",
        attributes: Array.isArray(meta.attributes) ? meta.attributes : [],
        externalUrl: meta.external_url,
      };
    }
    if (uri.startsWith("data:application/json,")) {
      const meta = JSON.parse(decodeURIComponent(uri.slice("data:application/json,".length)));
      return {
        name: meta.name ?? "Untitled",
        description: meta.description ?? "",
        image: meta.image ?? "",
        attributes: Array.isArray(meta.attributes) ? meta.attributes : [],
        externalUrl: meta.external_url,
      };
    }
    return { name: "ArcNFT", description: "", image: uri, attributes: [] };
  } catch {
    return null;
  }
}

/**
 * Returns all active listings from the ArcMarketplace contract.
 *
 * Strategy (no indexer needed at testnet scale):
 *  1. totalSupply()     → know how many tokens exist
 *  2. batch getListing(ARC_NFT_ADDRESS, 1..N) → get each listing struct
 *  3. filter active     → only tokens currently for sale
 *  4. batch tokenURI    → fetch metadata for those tokens
 *  5. parse + combine   → return ListedNFT[]
 */
export function useListedNFTs() {
  const enabled = CONTRACTS_DEPLOYED;

  // ── Step 1: total supply ────────────────────────────────────────────────
  const { data: totalSupplyRaw, isLoading: loadingSupply } = useReadContract({
    address: ARC_NFT_ADDRESS,
    abi: ARC_NFT_ABI,
    functionName: "totalSupply",
    query: { enabled },
  });

  const supply = totalSupplyRaw != null ? Number(totalSupplyRaw) : 0;

  // ── Step 2: batch getListing for all tokenIds ───────────────────────────
  const listingCalls = useMemo(
    () =>
      Array.from({ length: supply }, (_, i) => ({
        address: MARKETPLACE_ADDRESS,
        abi: MARKETPLACE_ABI,
        functionName: "getListing" as const,
        args: [ARC_NFT_ADDRESS, BigInt(i + 1)] as const,
      })),
    [supply]
  );

  const { data: listingResults, isLoading: loadingListings } = useReadContracts({
    contracts: listingCalls,
    query: { enabled: enabled && supply > 0 },
  });

  // ── Step 3: filter active listings ────────────────────────────────────
  const activeListings = useMemo(() => {
    if (!listingResults) return [] as { tokenId: number; listing: ListingTuple }[];
    return listingResults
      .map((r, i) => ({
        tokenId: i + 1,
        listing: r.result as ListingTuple | undefined,
      }))
      .filter(
        (x): x is { tokenId: number; listing: ListingTuple } =>
          x.listing != null && x.listing.active === true
      );
  }, [listingResults]);

  // ── Step 4: batch tokenURI for active tokens ────────────────────────────
  const uriCalls = useMemo(
    () =>
      activeListings.map(({ tokenId }) => ({
        address: ARC_NFT_ADDRESS,
        abi: ARC_NFT_ABI,
        functionName: "tokenURI" as const,
        args: [BigInt(tokenId)] as const,
      })),
    [activeListings]
  );

  const { data: uriResults, isLoading: loadingURIs } = useReadContracts({
    contracts: uriCalls,
    query: { enabled: activeListings.length > 0 },
  });

  // ── Step 5: parse and combine ───────────────────────────────────────────
  const listedNFTs = useMemo<ListedNFT[]>(() => {
    if (!uriResults) return [];
    return uriResults
      .map((r, i) => {
        const uri = r.result as string | undefined;
        if (!uri) return null;
        const meta = parseTokenURI(uri);
        if (!meta) return null;
        const { tokenId, listing } = activeListings[i];
        return {
          tokenId,
          ...meta,
          seller: listing.seller,
          priceRaw: listing.price,
          priceUSDC: formatUnits(listing.price, 6),
        };
      })
      .filter((n): n is ListedNFT => n !== null);
  }, [uriResults, activeListings]);

  const isLoading =
    loadingSupply ||
    loadingListings ||
    loadingURIs ||
    (enabled && supply > 0 && !listingResults);

  return { listedNFTs, isLoading, totalSupply: supply };
}
