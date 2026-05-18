import { useAccount, useChainId } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { AlertTriangle, CheckCircle2, Wifi } from "lucide-react";
import { arcTestnet } from "@/lib/wagmi";

export default function WalletStatus() {
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const isCorrectChain = chainId === arcTestnet.id;

  if (!isConnected) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-muted/50 rounded-lg text-sm text-muted-foreground">
        <Wifi className="w-4 h-4" />
        <span>Connect wallet to interact</span>
      </div>
    );
  }

  if (!isCorrectChain) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-lg text-sm text-amber-400">
        <AlertTriangle className="w-4 h-4" />
        <span>Switch to Arc Testnet</span>
        <ConnectButton.Custom>
          {({ openChainModal }) => (
            <button onClick={openChainModal} className="underline font-medium">
              Switch
            </button>
          )}
        </ConnectButton.Custom>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 border border-primary/30 rounded-lg text-sm text-primary">
      <CheckCircle2 className="w-4 h-4" />
      <span>Connected to Arc Testnet</span>
    </div>
  );
}
