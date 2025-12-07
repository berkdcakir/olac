"use client";

import { ReactNode } from "react";
import { ConnectButton, useWalletKit } from "@mysten/wallet-kit";

type WalletGateProps = {
  children: ReactNode;
  label?: string;
};

export function WalletGate({ children, label }: WalletGateProps) {
  const walletKit = useWalletKit();
  const account = walletKit.currentAccount;

  if (!account) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 gap-4 min-h-[60vh]">
        <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
          {label ?? "Devam etmek için cüzdan bağlayın"}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md text-center">
          Pro veya Enterprise plan ile devam etmeden önce Sui cüzdanınızı
          bağlamanız gerekiyor. Bağlandıktan sonra dashboard otomatik olarak açılacak.
        </p>
        <ConnectButton />
      </div>
    );
  }

  return <>{children}</>;
}
