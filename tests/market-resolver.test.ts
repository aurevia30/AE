import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {CHART_TIMEFRAMES,MARKET_ASSETS,getMarketAssetForTradingSymbol} from '@/lib/live-market';
import {getMarketInstrumentConfiguration} from '@/lib/market-instrument';
import {eligibleMarketProviders,getMarketProviderSymbols,isMarketProviderSymbolValid,resolveMarketSymbol} from '@/lib/market-resolver';
import {getMarketCatalogue} from '@/lib/market-catalogue';

describe('universal market resolver',()=>{
	it('preserves the active 41-instrument catalogue',()=>{
		expect(MARKET_ASSETS).toHaveLength(41);
		expect(new Set(MARKET_ASSETS.map(asset=>asset.id)).size).toBe(41);
		expect(MARKET_ASSETS.map(asset=>asset.id)).not.toContain('MERV');
	});

	it.each(MARKET_ASSETS)('has valid provider mappings and trading settings for $id',asset=>{
		const providers=eligibleMarketProviders(asset);
		const symbols=getMarketProviderSymbols(asset);
		const instrument=getMarketInstrumentConfiguration(asset);
		expect(providers.length).toBeGreaterThan(0);
		expect(Object.keys(symbols)).toEqual(providers);
		for(const provider of providers){
			expect(isMarketProviderSymbolValid(asset,provider)).toBe(true);
			expect(resolveMarketSymbol(asset,provider)).toBe(symbols[provider]);
		}
		expect(instrument).toMatchObject({
			name:asset.name,baseAsset:expect.any(String),quoteAsset:asset.currency,
			price:'0',leverage:'1',makerFee:'0.001',takerFee:'0.0015',enabled:true,
		});
		expect(Number(instrument.tickSize)).toBeGreaterThan(0);
		expect(instrument.symbol).not.toBe('');
		expect(getMarketAssetForTradingSymbol(instrument.symbol)?.id).toBe(asset.id);
	});

	it('returns all registered assets with every configured chart timeframe',()=>{
		const catalogue=getMarketCatalogue();
		const requiredTimeframes=['1m','5m','15m','30m','1h','4h'];

		expect(catalogue.assetCount).toBe(41);
		expect(catalogue.assets).toHaveLength(41);
		expect(catalogue.assets.map(asset=>asset.id)).toEqual(MARKET_ASSETS.map(asset=>asset.id));
		for(const asset of catalogue.assets){
			expect(asset.marketDataStatus).toBe('NOT_CHECKED');
			expect(asset.chartTimeframes).toEqual(CHART_TIMEFRAMES.map(timeframe=>timeframe.id));
			expect(asset.chartTimeframes).toEqual(expect.arrayContaining(requiredTimeframes));
		}
	});

	it('registers the same 41 assets in the database migration',()=>{
		const migration=readFileSync(new URL('../prisma/migrations/20261226120000_restore_41_market_assets/migration.sql',import.meta.url),'utf8');
		const migratedIds=[...migration.matchAll(/^\s+\('([A-Z0-9]+)',/gm)].map(match=>match[1]);

		expect(migratedIds).toEqual(MARKET_ASSETS.map(asset=>asset.id));
	});

	it('maps all crypto pairs without sharing a BTC symbol',()=>{
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='BTC')!, 'twelveData')).toBe('BTC/USD');
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='ETH')!, 'twelveData')).toBe('ETH/USD');
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='BNB')!, 'binance')).toBeUndefined();
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='SOL')!, 'binance')).toBeUndefined();
	});

	it('maps forex and index identifiers explicitly',()=>{
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='EURUSD')!, 'twelveData')).toBe('EUR/USD');
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='SPX')!, 'yahoo')).toBe('^GSPC');
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='EURGBP')!, 'massive')).toBe('C:EURGBP');
		expect(resolveMarketSymbol(MARKET_ASSETS.find(asset=>asset.id==='NASDAQ')!, 'massive')).toBe('I:COMP');
	});
});
