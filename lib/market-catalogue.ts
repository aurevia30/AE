import {MARKET_ASSETS,CHART_TIMEFRAMES,type LiveMarketAsset,type TimeframeId} from '@/lib/live-market';
import {getMarketProviderSymbols,type MarketProviderId} from '@/lib/market-resolver';
import {getMarketInstrumentConfiguration,type MarketInstrumentConfiguration} from '@/lib/market-instrument';

export type MarketCatalogueAsset=LiveMarketAsset&{
	providerSymbols:Partial<Record<MarketProviderId,string>>;
	chartTimeframes:TimeframeId[];
	trading:MarketInstrumentConfiguration;
	marketDataStatus:'NOT_CHECKED';
};

export type MarketCatalogueResult={
	assets:MarketCatalogueAsset[];
	updatedAt:string;
	assetCount:number;
};

export function getMarketCatalogue():MarketCatalogueResult{
	const assets=MARKET_ASSETS.map(asset=>({
		...asset,
		providerSymbols:getMarketProviderSymbols(asset),
		chartTimeframes:CHART_TIMEFRAMES.map(timeframe=>timeframe.id),
		trading:getMarketInstrumentConfiguration(asset),
		marketDataStatus:'NOT_CHECKED' as const,
	}));
	return {assets,updatedAt:new Date().toISOString(),assetCount:assets.length};
}
