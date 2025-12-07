"use client";

import { ReactNode } from "react";
import { WalletKitProvider } from "@mysten/wallet-kit";

export function AppWalletProvider({ children }: { children: ReactNode }) {
  return (
    <WalletKitProvider>
      {children}
    </WalletKitProvider>
  );
}
