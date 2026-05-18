export interface NFTCollection {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  bannerImage: string;
  creator: string;
  creatorAvatar: string;
  floorPrice: string;
  totalVolume: string;
  owners: number;
  totalSupply: number;
  verified: boolean;
  category: string;
  contractAddress: string;
  chainId: number;
}

export interface NFTItem {
  id: string;
  tokenId: number;
  name: string;
  description: string;
  image: string;
  collection: string;
  collectionId: string;
  owner: string;
  ownerAvatar: string;
  creator: string;
  price: string;
  currency: string;
  lastSale: string;
  rarity: string;
  rarityRank: number;
  attributes: { trait_type: string; value: string; rarity?: string }[];
  listed: boolean;
  auctionEnd?: string;
  highestBid?: string;
  likes: number;
  views: number;
  contractAddress: string;
  chainId: number;
}

export interface Activity {
  id: string;
  type: "sale" | "transfer" | "listing" | "offer" | "mint" | "cancel";
  nft: string;
  nftImage: string;
  collection: string;
  from: string;
  to: string;
  price?: string;
  currency?: string;
  time: string;
  txHash: string;
}

const generateAddress = (seed: number) =>
  `0x${seed.toString(16).padStart(4, "0")}${"0".repeat(36)}`;

export const collections: NFTCollection[] = [
  {
    id: "arc-genesis",
    name: "Arc Genesis",
    slug: "arc-genesis",
    description:
      "The inaugural NFT collection on Arc Testnet. 1000 unique generative pieces celebrating the birth of Arc Network — a purpose-built L1 for onchain finance with stablecoins.",
    image: "https://picsum.photos/seed/arcgenesis/400/400",
    bannerImage: "https://picsum.photos/seed/arcbanner1/1200/400",
    creator: "0xArc1...creator",
    creatorAvatar: "https://picsum.photos/seed/creator1/100/100",
    floorPrice: "50",
    totalVolume: "124,500",
    owners: 412,
    totalSupply: 1000,
    verified: true,
    category: "Generative",
    contractAddress: "0x1234567890123456789012345678901234567890",
    chainId: 5042002,
  },
  {
    id: "stablecoin-punks",
    name: "Stablecoin Punks",
    slug: "stablecoin-punks",
    description:
      "10,000 pixel-art punks living on Arc Network. Each punk holds a unique financial identity in the world of decentralized stablecoins.",
    image: "https://picsum.photos/seed/punks/400/400",
    bannerImage: "https://picsum.photos/seed/punkbanner/1200/400",
    creator: "0xPunk5...creator",
    creatorAvatar: "https://picsum.photos/seed/creator2/100/100",
    floorPrice: "25",
    totalVolume: "89,200",
    owners: 3200,
    totalSupply: 10000,
    verified: true,
    category: "PFP",
    contractAddress: "0x2345678901234567890123456789012345678901",
    chainId: 5042002,
  },
  {
    id: "arc-landscapes",
    name: "Arc Landscapes",
    slug: "arc-landscapes",
    description:
      "Breathtaking AI-generated landscapes from the Arc universe. Each piece is a window into a world where finance and art converge.",
    image: "https://picsum.photos/seed/landscapes/400/400",
    bannerImage: "https://picsum.photos/seed/landscapebanner/1200/400",
    creator: "0xArtst...creator",
    creatorAvatar: "https://picsum.photos/seed/creator3/100/100",
    floorPrice: "100",
    totalVolume: "45,600",
    owners: 178,
    totalSupply: 500,
    verified: false,
    category: "Art",
    contractAddress: "0x3456789012345678901234567890123456789012",
    chainId: 5042002,
  },
  {
    id: "defi-degens",
    name: "DeFi Degens",
    slug: "defi-degens",
    description:
      "An homage to the early degen culture that made DeFi what it is today. 5000 unique degens, each with their own risk profile and trading history.",
    image: "https://picsum.photos/seed/degens/400/400",
    bannerImage: "https://picsum.photos/seed/degenbanner/1200/400",
    creator: "0xDegen...creator",
    creatorAvatar: "https://picsum.photos/seed/creator4/100/100",
    floorPrice: "15",
    totalVolume: "220,800",
    owners: 1850,
    totalSupply: 5000,
    verified: true,
    category: "PFP",
    contractAddress: "0x4567890123456789012345678901234567890123",
    chainId: 5042002,
  },
  {
    id: "arc-artifacts",
    name: "Arc Artifacts",
    slug: "arc-artifacts",
    description:
      "Ancient artifacts from the Arc civilization. Each artifact grants special privileges within the Arc ecosystem.",
    image: "https://picsum.photos/seed/artifacts/400/400",
    bannerImage: "https://picsum.photos/seed/artifactbanner/1200/400",
    creator: "0xArch5...creator",
    creatorAvatar: "https://picsum.photos/seed/creator5/100/100",
    floorPrice: "200",
    totalVolume: "67,400",
    owners: 95,
    totalSupply: 200,
    verified: true,
    category: "Collectible",
    contractAddress: "0x5678901234567890123456789012345678901234",
    chainId: 5042002,
  },
  {
    id: "testnet-tigers",
    name: "Testnet Tigers",
    slug: "testnet-tigers",
    description:
      "Fierce tigers roaming the Arc Testnet. Perfect for collectors who want to be early on the Arc ecosystem.",
    image: "https://picsum.photos/seed/tigers/400/400",
    bannerImage: "https://picsum.photos/seed/tigerbanner/1200/400",
    creator: "0xTiger...creator",
    creatorAvatar: "https://picsum.photos/seed/creator6/100/100",
    floorPrice: "5",
    totalVolume: "12,300",
    owners: 620,
    totalSupply: 2000,
    verified: false,
    category: "PFP",
    contractAddress: "0x6789012345678901234567890123456789012345",
    chainId: 5042002,
  },
];

const rarities = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
const traitTypes = [
  { type: "Background", values: ["Sky Blue", "Deep Purple", "Crimson", "Emerald", "Gold", "Void"] },
  { type: "Body", values: ["Standard", "Holographic", "Diamond", "Shadow", "Neon"] },
  { type: "Eyes", values: ["Normal", "Laser", "Pixel", "Galaxy", "Blind"] },
  { type: "Mouth", values: ["Smile", "Grin", "Smirk", "Serious", "Open"] },
  { type: "Hat", values: ["None", "Cap", "Crown", "Halo", "Helmet"] },
  { type: "Clothing", values: ["None", "Suit", "Hoodie", "Armor", "Robe"] },
];

const generateNFT = (
  index: number,
  collection: NFTCollection,
  tokenId: number
): NFTItem => {
  const rarity = rarities[Math.floor(Math.random() * rarities.length)];
  const price = (Math.random() * 500 + 10).toFixed(0);
  return {
    id: `${collection.id}-${tokenId}`,
    tokenId,
    name: `${collection.name} #${tokenId}`,
    description: `${collection.description} Token #${tokenId} is a unique piece in the ${collection.name} collection.`,
    image: `https://picsum.photos/seed/${collection.id}${tokenId}/600/600`,
    collection: collection.name,
    collectionId: collection.id,
    owner: `0x${Math.random().toString(16).slice(2, 42).padEnd(40, "0")}`,
    ownerAvatar: `https://picsum.photos/seed/owner${index}${tokenId}/100/100`,
    creator: collection.creator,
    price,
    currency: "USDC",
    lastSale: (parseFloat(price) * 0.8).toFixed(0),
    rarity,
    rarityRank: Math.floor(Math.random() * collection.totalSupply) + 1,
    attributes: traitTypes.map((t) => ({
      trait_type: t.type,
      value: t.values[Math.floor(Math.random() * t.values.length)],
      rarity: `${(Math.random() * 50 + 1).toFixed(1)}%`,
    })),
    listed: Math.random() > 0.4,
    likes: Math.floor(Math.random() * 200),
    views: Math.floor(Math.random() * 2000),
    contractAddress: collection.contractAddress,
    chainId: 5042002,
    ...(Math.random() > 0.7 && {
      auctionEnd: new Date(Date.now() + Math.random() * 86400000 * 3).toISOString(),
      highestBid: (parseFloat(price) * 0.9).toFixed(0),
    }),
  };
};

export const nftItems: NFTItem[] = collections.flatMap((collection, ci) =>
  Array.from({ length: 20 }, (_, i) =>
    generateNFT(ci, collection, i + 1)
  )
);

export const activities: Activity[] = [
  {
    id: "act-1",
    type: "sale",
    nft: "Arc Genesis #42",
    nftImage: "https://picsum.photos/seed/arcgenesis42/100/100",
    collection: "Arc Genesis",
    from: "0xSell3...r",
    to: "0xBuy3...r",
    price: "120",
    currency: "USDC",
    time: "2 minutes ago",
    txHash: "0xabc123",
  },
  {
    id: "act-2",
    type: "listing",
    nft: "Stablecoin Punks #1337",
    nftImage: "https://picsum.photos/seed/punks1337/100/100",
    collection: "Stablecoin Punks",
    from: "0xList3...r",
    to: "",
    price: "45",
    currency: "USDC",
    time: "5 minutes ago",
    txHash: "0xdef456",
  },
  {
    id: "act-3",
    type: "mint",
    nft: "Arc Landscape #88",
    nftImage: "https://picsum.photos/seed/landscapes88/100/100",
    collection: "Arc Landscapes",
    from: "0x0000",
    to: "0xMint3...r",
    time: "12 minutes ago",
    txHash: "0xghi789",
  },
  {
    id: "act-4",
    type: "offer",
    nft: "DeFi Degen #420",
    nftImage: "https://picsum.photos/seed/degens420/100/100",
    collection: "DeFi Degens",
    from: "0xOffe...r",
    to: "0xOwne...r",
    price: "22",
    currency: "USDC",
    time: "18 minutes ago",
    txHash: "0xjkl012",
  },
  {
    id: "act-5",
    type: "sale",
    nft: "Arc Artifact #7",
    nftImage: "https://picsum.photos/seed/artifacts7/100/100",
    collection: "Arc Artifacts",
    from: "0xSell3...r2",
    to: "0xBuy3...r2",
    price: "350",
    currency: "USDC",
    time: "25 minutes ago",
    txHash: "0xmno345",
  },
  {
    id: "act-6",
    type: "transfer",
    nft: "Testnet Tiger #99",
    nftImage: "https://picsum.photos/seed/tigers99/100/100",
    collection: "Testnet Tigers",
    from: "0xFrom3...r",
    to: "0xTo000...r",
    time: "1 hour ago",
    txHash: "0xpqr678",
  },
];

export const stats = {
  totalVolume: "559,800",
  totalNFTs: "18,700",
  totalCollections: collections.length,
  totalTraders: "6,355",
  volumeChange: "+12.4%",
  nftsChange: "+8.2%",
};

export const trendingCollections = collections
  .slice()
  .sort(() => Math.random() - 0.5)
  .slice(0, 4);

export const featuredNFTs = nftItems
  .filter((n) => n.listed)
  .sort(() => Math.random() - 0.5)
  .slice(0, 8);
