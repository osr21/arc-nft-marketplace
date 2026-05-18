import { createConfig, http } from "wagmi";
import { defineChain } from "viem";
import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import {
  metaMaskWallet,
  rabbyWallet,
  injectedWallet,
} from "@rainbow-me/rainbowkit/wallets";

export const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: {
    decimals: 6,
    name: "USDC",
    symbol: "USDC",
  },
  rpcUrls: {
    default: { http: ["https://rpc.testnet.arc.network"] },
    public: { http: ["https://arc-testnet.drpc.org"] },
  },
  blockExplorers: {
    default: {
      name: "Arc Testnet Explorer",
      url: "https://testnet.arcscan.app",
    },
  },
  testnet: true,
});

export const arcMainnet = defineChain({
  id: 5042,
  name: "Arc",
  nativeCurrency: {
    decimals: 6,
    name: "USDC",
    symbol: "USDC",
  },
  rpcUrls: {
    default: { http: ["https://rpc.arc.network"] },
  },
  blockExplorers: {
    default: {
      name: "Arc Explorer",
      url: "https://arcscan.app",
    },
  },
  testnet: false,
});

const connectors = connectorsForWallets(
  [
    {
      groupName: "Supported Wallets",
      wallets: [metaMaskWallet, rabbyWallet, injectedWallet],
    },
  ],
  {
    appName: "ArcMarket — NFT Marketplace on Arc Testnet",
    projectId: "arcmarket-injected-only",
  }
);

export const config = createConfig({
  connectors,
  chains: [arcTestnet, arcMainnet],
  transports: {
    [arcTestnet.id]: http("https://rpc.testnet.arc.network"),
    [arcMainnet.id]: http("https://rpc.arc.network"),
  },
});

export { arcTestnet as defaultChain };
