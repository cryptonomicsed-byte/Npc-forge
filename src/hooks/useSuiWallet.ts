/**
 * useSuiWallet Hook
 * Real Sui wallet integration using @mysten/dapp-kit
 */

import { useCallback, useEffect, useState } from 'react';
import { useCurrentAccount, useSignAndExecuteTransactionBlock, useSuiClient } from '@mysten/dapp-kit';
import { Transaction } from '@mysten/sui.js/transactions';

const SUI_NETWORK = (process.env.NEXT_PUBLIC_SUI_NETWORK || 'testnet') as 'testnet' | 'mainnet';

export interface WalletState {
  connected: boolean;
  address?: string;
  balance?: string;
  loading: boolean;
  error?: string;
}

export interface UseSuiWallet {
  state: WalletState;
  signAndExecuteTransactionBlock: (tx: Transaction) => Promise<string>;
  getBalance: () => Promise<string>;
}

export function useSuiWallet(): UseSuiWallet {
  const account = useCurrentAccount();
  const client = useSuiClient();
  const { mutateAsync: signAndExecute } = useSignAndExecuteTransactionBlock();

  const [state, setState] = useState<WalletState>({
    connected: false,
    loading: false,
  });

  // Sync wallet state
  useEffect(() => {
    if (account) {
      setState((prev) => ({
        ...prev,
        connected: true,
        address: account.address,
      }));

      // Fetch balance
      fetchBalance(account.address);
    } else {
      setState((prev) => ({
        ...prev,
        connected: false,
        address: undefined,
      }));
    }
  }, [account]);

  const fetchBalance = useCallback(
    async (address: string) => {
      try {
        const balance = await client.getBalance({
          owner: address,
        });

        // Convert to SUI (1 SUI = 1e9 MIST)
        const suiBalance = (BigInt(balance.totalBalance) / BigInt(1e9)).toString();
        setState((prev) => ({
          ...prev,
          balance: suiBalance,
        }));
      } catch (error) {
        console.error('Failed to fetch balance:', error);
        setState((prev) => ({
          ...prev,
          error: 'Failed to fetch balance',
        }));
      }
    },
    [client]
  );

  const signAndExecuteTransactionBlock = useCallback(
    async (tx: Transaction): Promise<string> => {
      setState((prev) => ({ ...prev, loading: true, error: undefined }));
      try {
        const result = await signAndExecute({
          transaction: tx,
        });

        setState((prev) => ({ ...prev, loading: false }));
        return result.digest;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Transaction failed';
        setState((prev) => ({
          ...prev,
          loading: false,
          error: errorMessage,
        }));
        throw error;
      }
    },
    [signAndExecute]
  );

  const getBalance = useCallback(async (): Promise<string> => {
    if (!account) {
      throw new Error('Wallet not connected');
    }

    try {
      const balance = await client.getBalance({
        owner: account.address,
      });

      return (BigInt(balance.totalBalance) / BigInt(1e9)).toString();
    } catch (error) {
      throw new Error('Failed to fetch balance');
    }
  }, [account, client]);

  return {
    state,
    signAndExecuteTransactionBlock,
    getBalance,
  };
}
