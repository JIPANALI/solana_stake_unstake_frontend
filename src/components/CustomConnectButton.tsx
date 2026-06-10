import { useAppKit, useAppKitAccount } from "@reown/appkit/react";

export default function CustomConnectButton() {
  const { open } = useAppKit();
  const { isConnected, address, status } = useAppKitAccount();


  const isInitializing = status === 'connecting' || status === 'reconnecting';

 
  const formatAddress = (addr?: string) => {
    if (!addr) return '';
    return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
  };

  return (
    <button
      onClick={() => open()}
      disabled={isInitializing}
      className="relative inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-zinc-300 transition-all duration-300 ease-in-out bg-zinc-900 border border-white/5 rounded-full hover:bg-zinc-800 hover:text-white hover:border-brand/40 hover:shadow-[0_0_15px_rgba(223,254,0,0.2)] active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
    >
      {isInitializing ? (
        <span className="flex items-center gap-2">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-brand/30 border-t-brand animate-spin" />
          Syncing...
        </span>
      ) : isConnected ? (
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-brand shadow-[0_0_8px_rgba(223,254,0,1)] animate-pulse" />
          {formatAddress(address)}
        </span>
      ) : (
        <span className="flex items-center gap-2">
          <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          Connect Wallet
        </span>
      )}
    </button>
  );
}