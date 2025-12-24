export const EXPLORER_MAP: Record<string, (address: string) => string> = {
  ethereum: (a) => `https://etherscan.io/token/${a}`,
  arbitrum_one: (a) => `https://arbiscan.io/token/${a}`,
  optimism: (a) => `https://optimistic.etherscan.io/token/${a}`,
  polygon: (a) => `https://polygonscan.com/token/${a}`,
  bsc: (a) => `https://bscscan.com/token/${a}`,
  avalanche: (a) => `https://snowtrace.io/token/${a}`,
  fantom: (a) => `https://ftmscan.com/token/${a}`,
  base: (a) => `https://basescan.org/token/${a}`,
  cronos: (a) => `https://cronoscan.com/token/${a}`,
  solana: (a) => `https://solscan.io/token/${a}`,
  ton: (a) => `https://tonscan.org/jetton/${a}`,
  sui: (a) => `https://suiscan.xyz/mainnet/object/${a}`,
  aptos: (a) => `https://explorer.aptoslabs.com/object/${a}`,
  near: (a) => `https://nearblocks.io/token/${a}`,
};

export function resolveChainAndContract(cg: any, dex: any) {
  let chain: string | null = null;
  let contract: string | null = null;

  if (cg?.platforms) {
    const entries = Object.entries(cg.platforms).filter(([_, v]) => v);
    if (entries.length > 0) {
      const [cgChain, cgContract] = entries[0];
      chain = cgChain;
      contract = cgContract as string;
    }
  }

  if (!contract && dex) {
    contract =
      dex.baseToken?.address ||
      dex.pairAddress ||
      dex.baseToken?.tokenAddress ||
      dex.tokenAddress ||
      null;
  }

  if (!chain && dex?.chainId) chain = dex.chainId.toLowerCase();

  return { chain, contract };
}