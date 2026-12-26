# Env configuration — market, trade, admin

These variables are read by `lib/config/env.ts` / `lib/market-env.ts`.
Trade and market UIs must use app API routes; those routes use these keys.

## Market data providers

```bash
BINANCE_API_KEY=
COINGECKO_API_KEY=
COINMARKETCAP_API_KEY=
MASSIVE_API_KEY=
FRANKFURTER_API_URL=https://api.frankfurter.dev/v2
# Legacy aliases for Twelve Data:
MARKET_DATA_API_KEY=
MARKET_DATA_API_URL=
TWELVE_DATA_API_KEY=
TWELVE_DATA_BASE_URL=https://api.twelvedata.com
TWELVE_DATA_WS_URL=wss://ws.twelvedata.com
FINNHUB_API_KEY=
ALPHA_VANTAGE_API_KEY=
FMP_API_KEY=
MARKET_DATA_DISPLAY_LICENSES_CONFIRMED=false
MARKET_TICK_MS=1000
```

Crypto quotes use Binance first, then CoinGecko, CoinMarketCap, and Massive when
their server-side keys are configured; Frankfurter supplies date-stamped foreign
exchange rates. Frankfurter accepts only the official HTTPS base URLs
`https://api.frankfurter.dev/v2` and `https://api.frankfurter.app`. Keys are sent
only to their matching provider, and are never included in browser configuration.
External quotes are best-effort and depend on provider uptime, rate limits, and
account entitlements. Configure an entitled provider for dependable stock quotes;
the dashboard reports unavailable quotes instead of presenting simulated prices as
live data. No external feed can guarantee 100% availability.

## Approved market catalogue

`lib/live-market.ts` is the source of the 41 approved market assets. The
`20261226120000_restore_41_market_assets` migration and database seed register
corresponding enabled trading instruments with canonical symbols, settlement
currencies, tick sizes, fees, and 1x leverage. A zero stored instrument price means
there is no market mark; it is not used as a quote.

All approved assets expose chart controls for 1m, 5m, 15m, 30m, 1H, and 4H (plus
the existing longer ranges). Controls describe available chart requests, not
provider entitlements. Intraday candles require an eligible provider with access
to the symbol and interval; the public Yahoo Finance fallback supplies daily
history only. In particular, international index coverage is limited to provider
symbol mappings and must be confirmed against the configured plan. Quote/history
availability is checked on demand and is not inferred from a mapping.

Market search stays within the approved catalogue. Stale provider history remains
visible with its stale status; missing data is shown as unavailable. No provider
data, quotes, or candles are fabricated. DEMO and REAL account modes use the same
external market data; order submission requires a fresh executable bid/ask and is
blocked when one is unavailable. REAL execution remains Aurevia's internal
simulated engine, not remote broker or exchange routing.

## Trade execution

Trading is always handled by Aurevia's internal simulated execution engine. There is
no broker, exchange, or external order-routing configuration. Market-data provider
settings above only supply optional prices and do not route or execute orders.

## Admin access

```bash
# Values already consumed by getServerConfiguration().auth
# Admin login form: "Configured admin username or email"
NEXTAUTH_SECRET=
NEXTAUTH_URL=
# Admin username / email / password as already defined in your env.ts auth block
```

## Support / complaints (existing)

```bash
# support.supportEmail, support.complaintsEmail, support.supportPhone
```

Do not put provider API keys in client bundles. Only `NEXT_PUBLIC_*` values are public.

The production server reads these values from `process.env`, including Render's service environment. At startup it logs only whether each provider is configured and whether the production licensing flag is set; it never logs API-key values.
