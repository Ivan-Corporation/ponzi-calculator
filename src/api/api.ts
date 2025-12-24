export async function fetchCoinGeckoToken(id: string) {
  try {
    const url = `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(
      id
    )}?localization=false&tickers=false&market_data=true&community_data=true&developer_data=true`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("CoinGecko failed");
    return await res.json();
  } catch (e) {
    return null;
  }
}

export async function fetchDexscreenerToken(query: string) {
  try {
    const url = `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("DexScreener failed");
    const json = await res.json();
    return json?.pairs?.[0] ?? null;
  } catch {
    return null;
  }
}

export async function fetchTopCoinList(limit = 250) {
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${limit}&page=1&sparkline=false`
    );
    if (!res.ok) throw new Error("Top coins fetch failed");
    return await res.json();
  } catch {
    return [];
  }
}

export async function resolveLiquidity({ cgData, dexData, cmcData }: { cgData: any | null; dexData: any | null; cmcData: any | null; }) {
  const cgLiquidity = cgData?.liquidity ?? cgData?.market_data?.liquidity ?? 0;
  if (cgLiquidity && cgLiquidity > 0) return cgLiquidity;

  const dexLiquidity = dexData?.liquidity?.usd ?? dexData?.liquidity ?? 0;
  if (dexLiquidity && dexLiquidity > 0) return dexLiquidity;

  const cmcLiquidity = cmcData?.liquidity ?? 0;
  if (cmcLiquidity && cmcLiquidity > 0) return cmcLiquidity;

  const dexReserveEstimate = dexData?.reserveUsd ?? 0;
  if (dexReserveEstimate && dexReserveEstimate > 0) return dexReserveEstimate;

  return 0;
}