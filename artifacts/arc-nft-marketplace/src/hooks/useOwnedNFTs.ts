import { useMemo } from "react";
import { useReadContract, useReadContracts } from "wagmi";
import { ARC_NFT_ABI, ARC_NFT_ADDRESS, CONTRACTS_DEPLOYED } from "@/lib/contracts";

export interface OnChainNFT {
  tokenId: number;
  name: string;
  description: string;
  image: string;
  attributes: { trait_type: string; value: string }[];
  externalUrl?: string;
}

/** Decode a data-URI or plain JSON tokenURI into structured metadata. */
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
    // Treat raw HTTP URI as the image itself (fallback)
    return { name: "ArcNFT", description: "", image: uri, attributes: [] };
  } catch {
    return null;
  }
}

/**
 * Fetches all NFTs owned by `address` from the live ArcNFT contract.
 *
 * Strategy (no indexer needed for testnet scale):
 *  1. totalSupply() → know how many tokens exist
 *  2. batch ownerOf(1..supply) → find which tokenIds belong to address
 *  3. batch tokenURI(ownedIds) → get metadata URIs
 *  4. parse each URI → return structured OnChainNFT[]
 */
export function useOwnedNFTs(address?: `0x${string}` | string) {
  const enabled = CONTRACTS_DEPLOYED && !!address;

  // ── Step 1: total supply ────────────────────────────────────────────────
  const { data: totalSupplyRaw, isLoading: loadingSupply } = useReadContract({
    address: ARC_NFT_ADDRESS,
    abi: ARC_NFT_ABI,
    functionName: "totalSupply",
    query: { enabled },
  });

  const supply = totalSupplyRaw != null ? Number(totalSupplyRaw) : 0;

  // ── Step 2: batch ownerOf ───────────────────────────────────────────────
  const ownerCalls = useMemo(
    () =>
      Array.from({ length: supply }, (_, i) => ({
        address: ARC_NFT_ADDRESS,
        abi: ARC_NFT_ABI,
        functionName: "ownerOf" as const,
        args: [BigInt(i + 1)] as const,
      })),
    [supply]
  );

  const { data: ownerResults, isLoading: loadingOwners } = useReadContracts({
    contracts: ownerCalls,
    query: { enabled: enabled && supply > 0 },
  });

  // ── Step 3: filter owned tokenIds ──────────────────────────────────────
  const ownedTokenIds = useMemo(() => {
    if (!ownerResults || !address) return [] as number[];
    return ownerResults
      .map((r, i) => ({ tokenId: i + 1, owner: r.result as string | undefined }))
      .filter(({ owner }) => owner?.toLowerCase() === address.toLowerCase())
      .map(({ tokenId }) => tokenId);
  }, [ownerResults, address]);

  // ── Step 4: batch tokenURI ──────────────────────────────────────────────
  const uriCalls = useMemo(
    () =>
      ownedTokenIds.map((tokenId) => ({
        address: ARC_NFT_ADDRESS,
        abi: ARC_NFT_ABI,
        functionName: "tokenURI" as const,
        args: [BigInt(tokenId)] as const,
      })),
    [ownedTokenIds]
  );

  const { data: uriResults, isLoading: loadingURIs } = useReadContracts({
    contracts: uriCalls,
    query: { enabled: ownedTokenIds.length > 0 },
  });

  // ── Step 5: parse metadata ──────────────────────────────────────────────
  const nfts = useMemo<OnChainNFT[]>(() => {
    if (!uriResults) return [];
    return uriResults
      .map((r, i) => {
        const uri = r.result as string | undefined;
        if (!uri) return null;
        const meta = parseTokenURI(uri);
        if (!meta) return null;
        return { tokenId: ownedTokenIds[i], ...meta };
      })
      .filter((n): n is OnChainNFT => n !== null);
  }, [uriResults, ownedTokenIds]);

  const isLoading =
    loadingSupply ||
    loadingOwners ||
    loadingURIs ||
    (enabled && supply > 0 && !ownerResults);

  return { nfts, isLoading, totalSupply: supply, ownedCount: ownedTokenIds.length };
}
