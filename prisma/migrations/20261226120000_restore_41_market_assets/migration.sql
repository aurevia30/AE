UPDATE "Instrument" SET "enabled" = false WHERE "symbol" = 'MERV';

WITH market_assets("id", "ticker", "name", "type", "currency") AS (
	VALUES
		('DJI', '^DJI', 'Dow Jones Industrial Average', 'INDEX', 'USD'),
		('SPX', '^GSPC', 'S&P 500', 'INDEX', 'USD'),
		('NASDAQ', '^IXIC', 'NASDAQ Composite', 'INDEX', 'USD'),
		('SP100', '^OEX', 'S&P 100', 'INDEX', 'USD'),
		('NDX', '^NDX', 'NASDAQ 100', 'INDEX', 'USD'),
		('DAX', '^GDAXI', 'DAX Performance Index', 'INDEX', 'EUR'),
		('IBEX', '^IBEX', 'IBEX 35', 'INDEX', 'EUR'),
		('NIKKEI', '^N225', 'Nikkei 225', 'INDEX', 'JPY'),
		('EURGBP', 'EURGBP=X', 'Euro / British Pound', 'FOREX', 'GBP'),
		('BTC', 'BTC-USD', 'Bitcoin USD', 'CRYPTO', 'USD'),
		('ETH', 'ETH-USD', 'Ethereum USD', 'CRYPTO', 'USD'),
		('SOL', 'SOL-USD', 'Solana USD', 'CRYPTO', 'USD'),
		('XRP', 'XRP-USD', 'XRP USD', 'CRYPTO', 'USD'),
		('BNB', 'BNB-USD', 'BNB USD', 'CRYPTO', 'USD'),
		('DOGE', 'DOGE-USD', 'Dogecoin USD', 'CRYPTO', 'USD'),
		('EURUSD', 'EURUSD=X', 'Euro / US Dollar', 'FOREX', 'USD'),
		('GBPUSD', 'GBPUSD=X', 'British Pound / US Dollar', 'FOREX', 'USD'),
		('USDJPY', 'USDJPY=X', 'US Dollar / Japanese Yen', 'FOREX', 'JPY'),
		('USDCHF', 'USDCHF=X', 'US Dollar / Swiss Franc', 'FOREX', 'CHF'),
		('AUDUSD', 'AUDUSD=X', 'Australian Dollar / US Dollar', 'FOREX', 'USD'),
		('USDCAD', 'USDCAD=X', 'US Dollar / Canadian Dollar', 'FOREX', 'CAD'),
		('AAPL', 'AAPL', 'Apple Inc.', 'STOCK', 'USD'),
		('MSFT', 'MSFT', 'Microsoft Corporation', 'STOCK', 'USD'),
		('NVDA', 'NVDA', 'NVIDIA Corporation', 'STOCK', 'USD'),
		('AMZN', 'AMZN', 'Amazon.com, Inc.', 'STOCK', 'USD'),
		('GOOGL', 'GOOGL', 'Alphabet Inc.', 'STOCK', 'USD'),
		('TSLA', 'TSLA', 'Tesla, Inc.', 'STOCK', 'USD'),
		('META', 'META', 'Meta Platforms, Inc.', 'STOCK', 'USD'),
		('AMD', 'AMD', 'Advanced Micro Devices, Inc.', 'STOCK', 'USD'),
		('NFLX', 'NFLX', 'Netflix, Inc.', 'STOCK', 'USD'),
		('INTC', 'INTC', 'Intel Corporation', 'STOCK', 'USD'),
		('JPM', 'JPM', 'JPMorgan Chase & Co.', 'STOCK', 'USD'),
		('BAC', 'BAC', 'Bank of America Corporation', 'STOCK', 'USD'),
		('V', 'V', 'Visa Inc.', 'STOCK', 'USD'),
		('WMT', 'WMT', 'Walmart Inc.', 'STOCK', 'USD'),
		('DIS', 'DIS', 'The Walt Disney Company', 'STOCK', 'USD'),
		('BA', 'BA', 'The Boeing Company', 'STOCK', 'USD'),
		('SPY', 'SPY', 'SPDR S&P 500 ETF Trust', 'STOCK', 'USD'),
		('QQQ', 'QQQ', 'Invesco QQQ Trust', 'STOCK', 'USD'),
		('DIA', 'DIA', 'SPDR Dow Jones Industrial Average ETF Trust', 'STOCK', 'USD'),
		('IWM', 'IWM', 'iShares Russell 2000 ETF', 'STOCK', 'USD')
),
instruments AS (
	SELECT
		'market-asset-' || lower("id") AS "id",
		CASE
			WHEN "type" = 'CRYPTO' THEN "id" || '/USD'
			WHEN "type" = 'FOREX' THEN substring(replace("ticker", '=X', '') from 1 for 3) || '/' || substring(replace("ticker", '=X', '') from 4 for 3)
			ELSE "id"
		END AS "symbol",
		"name",
		CASE WHEN "type" = 'FOREX' THEN substring(replace("ticker", '=X', '') from 1 for 3)
			WHEN "type" = 'STOCK' THEN "ticker" ELSE "id" END AS "baseAsset",
		CASE WHEN "type" = 'FOREX' THEN substring(replace("ticker", '=X', '') from 4 for 3)
			ELSE "currency" END AS "quoteAsset",
		CASE
			WHEN "type" = 'FOREX' AND "currency" = 'JPY' THEN 0.001
			WHEN "type" = 'FOREX' THEN 0.00001
			WHEN "type" = 'CRYPTO' AND "id" = 'XRP' THEN 0.0001
			WHEN "type" = 'CRYPTO' AND "id" = 'DOGE' THEN 0.00001
			ELSE 0.01
		END AS "tickSize"
	FROM market_assets
)
INSERT INTO "Instrument" (
	"id", "symbol", "name", "baseAsset", "quoteAsset", "price", "tickSize",
	"leverage", "makerFee", "takerFee", "enabled", "createdAt", "updatedAt"
)
SELECT
	"id", "symbol", "name", "baseAsset", "quoteAsset", 0, "tickSize",
	1, 0.001, 0.0015, true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM instruments
ON CONFLICT ("symbol") DO UPDATE SET "enabled" = true;
