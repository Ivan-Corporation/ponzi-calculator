import { useEffect, useState, useRef } from "react";
import { ModeTabs } from "./components/tabs/ModeTabs";
import { ProfitCalculator } from "./components/profit/ProfitCalculator";
import { ScamScanner } from "./components/scam/ScamScanner";

import {
  fetchTopCoinList,
  fetchCoinGeckoToken,
  fetchDexscreenerToken,
  resolveLiquidity,
} from "./api/api";

import { calculateAdvancedScamScore, type ScamFactors } from "./utils/scamEngine";
import { EXPLORER_MAP, resolveChainAndContract } from "./utils/chainConfig";

type Mode = "scam" | "profit";

export default function App() {
  const [mode, setMode] = useState<Mode>(() => (localStorage.getItem("mode") as Mode) || "scam");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenData, setTokenData] = useState<any | null>(null);

  const [tokenList, setTokenList] = useState<any[]>([]);
  const [filteredTokens, setFilteredTokens] = useState<any[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // Сохраняем режим
  useEffect(() => {
    localStorage.setItem("mode", mode);
  }, [mode]);

  // Загружаем топ токены
  useEffect(() => {
    fetchTopCoinList(500).then((list) => {
      setTokenList(list);
      setFilteredTokens(list);
    });
  }, []);

  // Фильтруем токены по query
  useEffect(() => {
    const q = query.toLowerCase();
    setFilteredTokens(
      tokenList.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.symbol.toLowerCase().includes(q)
      )
    );
    setDropdownOpen(!!query);
  }, [query, tokenList]);

  // Закрываем dropdown по клику вне
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Загрузка токена
  async function loadToken(idOrSymbol: string) {
    const q = idOrSymbol.trim();
    if (!q) return;

    setLoading(true);
    setError(null);
    setTokenData(null);
    setDropdownOpen(false);

    try {
      const [cg, dex] = await Promise.all([
        fetchCoinGeckoToken(q.toLowerCase()),
        fetchDexscreenerToken(q),
      ]);

      if (!cg && !dex) {
        setError("Token not found");
        return;
      }

      const mc = cg?.market_data?.market_cap?.usd ?? dex?.fdv ?? 0;
      const vol24 = cg?.market_data?.total_volume?.usd ?? dex?.volume?.h24 ?? 0;
      const liquidity = await resolveLiquidity({ cgData: cg, dexData: dex, cmcData: null });
      const vMc = mc > 0 ? vol24 / mc : 0;
      const volatility = Math.abs(cg?.market_data?.price_change_percentage_24h ?? dex?.priceChange?.h24 ?? 0);
      const ageDays = cg?.genesis_date
        ? Math.floor((Date.now() - new Date(cg.genesis_date).getTime()) / 86400000)
        : null;
      const concentration = cg?.market_data?.circulating_supply && cg?.market_data?.total_supply
        ? 100 - (cg.market_data.circulating_supply / cg.market_data.total_supply) * 100
        : null;
      const devActivityScore = Math.min(10, cg?.developer_data?.commit_count_4_weeks ?? 0);
      const sentiment = cg?.sentiment_votes_up_percentage ?? null;
      const isMeme = cg?.categories?.some((c: string) => c.toLowerCase().includes("meme")) ?? false;

      const factors: ScamFactors = {
        ageDays,
        vMc,
        liquidityRatio: mc > 0 ? liquidity / mc : 0,
        concentration,
        volatility,
        sentiment,
        devActivityScore,
        isMeme,
        lpLocked: null,
      };

      const scamScore = calculateAdvancedScamScore(factors);
      const knownSignals = Object.values(factors).filter((v) => v !== null && v !== undefined).length;
      const confidenceScore = Math.min(100, Math.round((knownSignals / 8) * 100));

      const { chain, contract } = resolveChainAndContract(cg, dex);
      const explorerUrl = chain && contract && EXPLORER_MAP[chain] ? EXPLORER_MAP[chain](contract) : null;

      setTokenData({
        name: cg?.name ?? dex?.baseToken?.name ?? q,
        symbol: cg?.symbol ?? dex?.baseToken?.symbol ?? q,
        image: cg?.image?.small ?? dex?.baseToken?.logoURI ?? "",
        scamScore,
        confidenceScore,
        factors,
        explorer: { url: explorerUrl },
      });
    } catch (e) {
      setError("Failed to load token data");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white flex justify-center px-4 py-10">
      <div className="w-full max-w-xl space-y-4" ref={containerRef}>
        <h1 className="text-3xl font-bold text-purple-400 tracking-wide">
          Ponzi Calculator
        </h1>

        <ModeTabs value={mode} onChange={setMode} />

        {mode === "scam" && (
          <>
            <div className="relative">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && loadToken(query)}
                placeholder="Search token by name / symbol"
                className="w-full bg-gray-900/70 border border-gray-700 rounded px-3 py-2 focus:outline-none focus:border-purple-500"
              />

              {dropdownOpen && filteredTokens.length > 0 && (
                <div className="absolute top-full left-0 right-0 max-h-64 overflow-y-auto bg-gray-900 border border-gray-700 rounded mt-1 z-50 shadow-lg">
                  {filteredTokens.slice(0, 10).map((t) => (
                    <div
                      key={t.id}
                      onClick={() => {
                        setQuery(t.id);
                        loadToken(t.id);
                      }}
                      className="flex items-center gap-2 px-3 py-2 hover:bg-gray-800 cursor-pointer"
                    >
                      {t.image && (
                        <img
                          src={t.image}
                          className="w-6 h-6 rounded-full"
                          alt={t.symbol}
                        />
                      )}
                      <div className="flex-1">
                        <div className="text-sm font-medium">{t.name}</div>
                        <div className="text-xs text-gray-400">{t.symbol.toUpperCase()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {loading && <div className="text-gray-400 text-sm mt-2">Scanning...</div>}
            {error && <div className="text-red-400 text-sm mt-2">{error}</div>}

            {tokenData && (
              <ScamScanner
                tokenName={tokenData.name}
                symbol={tokenData.symbol}
                image={tokenData.image}
                score={tokenData.scamScore}
                confidence={tokenData.confidenceScore}
                factors={tokenData.factors}
                explorerUrl={tokenData.explorer?.url}
              />
            )}
          </>
        )}

        {mode === "profit" && <ProfitCalculator />}
      </div>
    </div>
  );
}
