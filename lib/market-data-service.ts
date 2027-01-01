import {MARKET_ASSETS,MarketDataError,TIMEFRAMES,isExternalMarketDataSource,type LiveMarketAsset,type MarketQuote,type TimeframeId} from '@/lib/live-market';
import type {ServerConfiguration} from '@/lib/config/env';
import {getConfiguredMarketHistory,getConfiguredMarketIndicator,getConfiguredMarketQuote,getConfiguredMarketSearch,isIsolatedTwelveDataMockEnvironment,type MarketHistoryRange,type MarketProviderKeys} from '@/lib/market-data/provider-manager';
import type {TwelveDataIndicator} from '@/lib/providers/twelve-data-market-data';
import {getFreeMarketQuote} from '@/lib/free-market-quotes';
import {normalizeChartCandles} from '@/lib/chart-candles';
import {TwelveDataMarketProvider} from '@/lib/providers/twelve-data-market-data';

const maximumFreshQuoteAgeMs=30_000;
const configuredQuoteBudgetMs=1_500;
const configuredUtilityBudgetMs=1_500;
const freeDataBudgetMs=1_500;

type QuoteLookupOptions={maxWaitMs?:number;requireExecutable?:boolean};

async function withinBudget<T>(operation:Promise<T>,budgetMs:number){
	let timer:ReturnType<typeof setTimeout>|undefined;
	const outcome=await Promise.race([
		operation.then(value=>({completed:true as const,value}),error=>({completed:true as const,error})),
		new Promise<{completed:false}>(resolve=>{
			timer=setTimeout(()=>resolve({completed:false}),budgetMs);
		}),
	]);
	if(timer)clearTimeout(timer);
	if(!outcome.completed)return outcome;
	if('error'in outcome)throw outcome.error;
	return outcome;
}

export function getAdditionalMarketProviderKeys(marketData:ServerConfiguration['marketData']):MarketProviderKeys{
	return {
		binanceApiKey:marketData.binanceApiKey,
		coingeckoApiKey:marketData.coingeckoApiKey,
		coinMarketCapApiKey:marketData.coinMarketCapApiKey,
		massiveApiKey:marketData.massiveApiKey,
		massiveApiBaseUrl:marketData.massiveApiBaseUrl,
		frankfurterApiUrl:marketData.frankfurterApiUrl,
		twelveDataApiKey:marketData.twelveDataApiKey,
		twelveDataBaseUrl:marketData.twelveDataBaseUrl,
		twelveDataWebSocketUrl:marketData.twelveDataWebSocketUrl,
		productionLicenseConfirmed:marketData.productionLicenseConfirmed,
		finnhubApiKey:marketData.finnhubApiKey,
		tiingoApiKey:marketData.tiingoApiKey,
		alphaVantageApiKey:marketData.alphaVantageApiKey,
		fmpApiKey:marketData.fmpApiKey,
		alpacaApiKey:marketData.alpacaApiKey,
		alpacaApiSecret:marketData.alpacaApiSecret,
		alpacaDataFeed:marketData.alpacaDataFeed,
	};
}

function freeSymbolCandidates(asset:LiveMarketAsset){
	return [...new Set([asset.id,asset.ticker].filter(Boolean))];
}

async function quoteFromFreeProviders(asset:LiveMarketAsset,providers:MarketProviderKeys):Promise<MarketQuote|null>{
	for(const symbol of freeSymbolCandidates(asset)){
		const free=await getFreeMarketQuote(symbol,{
			binanceApiKey:providers.binanceApiKey,
			coingeckoApiKey:providers.coingeckoApiKey,
			coinMarketCapApiKey:providers.coinMarketCapApiKey,
			massiveApiKey:providers.massiveApiKey,
			frankfurterApiUrl:providers.frankfurterApiUrl,
		});
		if(!free)continue;
		const previousClose=free.previousClose??null;
		const change=free.change??(previousClose!=null?free.price-previousClose:0);
		const changePercent=free.changePercent??(previousClose?((free.price-previousClose)/previousClose)*100:0);
		return {
			asset,
			price:free.price,
			bid:null,
			ask:null,
			change,
			changePercent,
			marketStatus:'UNKNOWN',
			previousClose,
			open:null,
			volume:null,
			dayLow:null,
			dayHigh:null,
			fiftyTwoWeekLow:null,
			fiftyTwoWeekHigh:null,
			updatedAt:free.updatedAt,
			isStale:free.isStale,
			...(free.isStale?{staleReason:'Free provider mark may be delayed.'}:{}),
			sparkline:free.sparkline||[],
			source:free.source,
		};
	}
	return null;
}

/**
 * Fetch a market screen's quotes in a single Twelve Data request where possible.
 * Missing symbols are handled individually so partial provider coverage stays explicit.
 */
export async function getMarketQuotesWithFallback(assets:LiveMarketAsset[],providers:MarketProviderKeys){
	if(!assets.length)return [];
	const results=new Map<string,MarketQuote>();
	const canBatch=Boolean(providers.twelveDataApiKey)&&
		(process.env.NODE_ENV!=='production'||providers.productionLicenseConfirmed);
	const batchable=canBatch?assets.filter(asset=>!asset.exchange&&asset.type!=='INDEX'&&
		(asset.type==='STOCK'||asset.type==='FOREX'||asset.type==='CRYPTO')&&
		Boolean(resolveTwelveDataSymbol(asset))):[];
	if(batchable.length){
		try{
			const provider=new TwelveDataMarketProvider({apiKey:providers.twelveDataApiKey,baseUrl:providers.twelveDataBaseUrl});
			const quotes=await withinBudget(provider.getQuotes(batchable),configuredQuoteBudgetMs);
			if(quotes.completed)for(const quote of quotes.value){
				const age=Date.now()-Date.parse(quote.updatedAt);
				if(isExternalMarketDataSource(quote.source)&&Number.isFinite(age)&&age>=-5_000){
					results.set(quote.asset.id,{...quote,isStale:quote.isStale||age>maximumFreshQuoteAgeMs});
				}
			}
		}catch(error){
			console.warn('[market-data] Batched Twelve Data quotes failed; resolving missing symbols individually.',{
				errorType:error instanceof Error?error.name:'UnknownError',
			});
		}
	}
	return Promise.all(assets.map(async asset=>{
		const quote=results.get(asset.id);
		if(quote)return quote;
		try{return await getMarketQuoteWithFallback(asset,providers,{maxWaitMs:configuredQuoteBudgetMs+freeDataBudgetMs})}
		catch(error){return {asset,error:error instanceof Error?error.message:'External market quote unavailable.'} as const}
	}));
}

function resolveTwelveDataSymbol(asset:LiveMarketAsset){
	return asset.type==='STOCK'?asset.ticker:
		asset.type==='FOREX'?asset.ticker.toUpperCase().replace(/=X$/,'').replace(/^([A-Z]{3})([A-Z]{3})$/,'$1/$2'):
		asset.type==='CRYPTO'?asset.ticker.replace('-','/'):'';
}

export async function getMarketQuoteWithFallback(asset:LiveMarketAsset,providers:MarketProviderKeys,options:QuoteLookupOptions={}){
	const startedAt=Date.now();
	const remainingBudget=()=>options.maxWaitMs===undefined
		?Number.POSITIVE_INFINITY
		:Math.max(0,options.maxWaitMs-(Date.now()-startedAt));
	const externalMarketDataDisabled=process.env.AUREVIA_E2E_DISABLE_EXTERNAL_MARKET_DATA==='1';
	const hasConfiguredProvider=Boolean(
		providers.twelveDataApiKey||(providers.alpacaApiKey&&providers.alpacaApiSecret)||
		providers.finnhubApiKey||providers.tiingoApiKey||providers.alphaVantageApiKey||providers.massiveApiKey,
	);
	if(externalMarketDataDisabled&&!isIsolatedTwelveDataMockEnvironment()){
		throw new MarketDataError('External market data is disabled for this test environment.',503);
	}

	// 1) Configured paid/env providers
	let staleQuote:MarketQuote|null=null;
	if(hasConfiguredProvider&&remainingBudget()>0){
		try{
			const outcome=await withinBudget(
				getConfiguredMarketQuote(asset,providers,{requireExecutable:options.requireExecutable}),
				Math.min(configuredQuoteBudgetMs,remainingBudget()),
			);
			if(outcome.completed){
				const quote=outcome.value;
				if(quote){
					const timestamp=Date.parse(quote.updatedAt);
					if(Number.isFinite(timestamp)){
						const age=Date.now()-timestamp;
						if(age>=-5_000){
							if(options.requireExecutable&&!hasValidExecutableBook(quote)){
								throw new MarketDataError('The provider quote has no valid executable bid and ask.',503);
							}
							const normalized={
								...quote,
								isStale:age>maximumFreshQuoteAgeMs,
								...(age>maximumFreshQuoteAgeMs?{staleReason:'Provider quote timestamp is older than thirty seconds.'}:{}),
							};
							if(!normalized.isStale)return normalized;
							staleQuote=normalized;
						}
					}
				}
			}
		}catch(error){
			console.warn('[market-data] Configured quote providers failed; attempting eligible public providers.',{
				errorType:error instanceof Error?error.name:'UnknownError',
			});
		}
	}

	// 2) Free built-in providers (always on, no API keys)
	const freeBudget=Math.min(freeDataBudgetMs,remainingBudget());
	const freeOutcome=freeBudget>0
		?await withinBudget(quoteFromFreeProviders(asset,providers),freeBudget)
		:{completed:false as const};
	const free=freeOutcome.completed?freeOutcome.value:null;
	if(free){
		if(options.requireExecutable&&!hasValidExecutableBook(free)){
			throw new MarketDataError('No provider returned a valid executable bid and ask.',503);
		}
		const timestamp=Date.parse(free.updatedAt);
		const age=Date.now()-timestamp;
		const isStale=free.isStale||!Number.isFinite(timestamp)||age < -5_000||age>maximumFreshQuoteAgeMs;
		const normalized={
			...free,
			isStale,
			...(isStale?{staleReason:free.staleReason||'Free provider quote is older than thirty seconds or has an invalid timestamp.'}:{}),
		};
		if(!isStale)return normalized;
		if(!staleQuote||timestamp>Date.parse(staleQuote.updatedAt))staleQuote=normalized;
	}
	if(staleQuote)return staleQuote;
	throw new MarketDataError('No external market quote is currently available.',503);
}

function hasValidExecutableBook(quote:MarketQuote){
	return typeof quote.bid==='number'&&Number.isFinite(quote.bid)&&quote.bid>0&&
		typeof quote.ask==='number'&&Number.isFinite(quote.ask)&&quote.ask>=quote.bid;
}

export async function getMarketHistoryWithFallback(
	asset:LiveMarketAsset,timeframe:TimeframeId,providers:MarketProviderKeys,range?:MarketHistoryRange,
){
	const history=await getConfiguredMarketHistory(asset,timeframe,providers,range);
	if(!history?.candles.length||!isExternalMarketDataSource(history.source)){
		throw new MarketDataError('No eligible external historical-data provider is currently available.',503);
	}
	const selection=TIMEFRAMES.find(item=>item.id===timeframe);
	if(!selection)throw new MarketDataError('Unsupported market timeframe.',400);
	const candles=normalizeChartCandles(history.candles);
	if(!candles.length)throw new MarketDataError('External provider returned no valid historical candles.',503);
	return {
		quote:null,
		candles,
		timeframe,
		interval:selection.interval,
		source:history.source,
		exchange:history.exchange,
		isStale:history.isStale,
		...(history.staleReason?{staleReason:history.staleReason}:{}),
	};
}

function mergeMarketSearchResults(query:string,limit:number,providerResults:unknown[],providerSource:string|null){
	const normalizedQuery=query.trim().toLowerCase();
	const matchingAssets=MARKET_ASSETS
		.filter(asset=>`${asset.id} ${asset.ticker} ${asset.name}`.toLowerCase().includes(normalizedQuery));
	const catalogueResults=matchingAssets.map(asset=>({symbol:asset.ticker,name:asset.name,type:asset.type,currency:asset.currency}));
	const allowedSymbols=new Set(MARKET_ASSETS.flatMap(asset=>[asset.id,asset.ticker].map(symbol=>symbol.toUpperCase().replace(/[^A-Z0-9]/g,''))));
	const seen=new Set<string>();
	const approvedProviderResults=providerResults.filter(result=>{
		if(!result||typeof result!=='object'||Array.isArray(result))return false;
		const symbol=Reflect.get(result,'symbol');
		return typeof symbol==='string'&&allowedSymbols.has(symbol.toUpperCase().replace(/[^A-Z0-9]/g,''));
	});
	const results=[...catalogueResults,...approvedProviderResults].filter(result=>{
		if(!result||typeof result!=='object'||Array.isArray(result))return false;
		const symbol=Reflect.get(result,'symbol');
		if(typeof symbol!=='string')return false;
		const key=symbol.toUpperCase().replace(/[^A-Z0-9]/g,'');
		if(!key||seen.has(key))return false;
		seen.add(key);
		return true;
	}).slice(0,limit);
	return {results,source:approvedProviderResults.length?providerSource||'Aurevia Internal':'Aurevia Internal'};
}

export async function searchMarketSymbols(query:string,limit:number,providers:MarketProviderKeys){
	let result:{results:unknown[];source:string}|null=null;
	try{
		const outcome=await withinBudget(getConfiguredMarketSearch(query,limit,providers),configuredUtilityBudgetMs);
		if(outcome.completed)result=outcome.value;
	}
	catch(error){
		console.warn('[market-data] Configured search unavailable; using the internal asset catalogue.',{
			errorType:error instanceof Error?error.name:'UnknownError',
		});
	}
	const normalizedQuery=query.trim().toLowerCase();
	return mergeMarketSearchResults(normalizedQuery,limit,result?.results||[],result?.source||null);
}

export async function getMarketIndicator(
	symbol:string,indicator:TwelveDataIndicator,timeframe:TimeframeId,outputsize:number,providers:MarketProviderKeys,
){
	const selection=TIMEFRAMES.find(item=>item.id===timeframe);
	if(!selection)throw new MarketDataError('Unsupported indicator timeframe.',400);
	const outcome=await withinBudget(getConfiguredMarketIndicator(symbol,indicator,selection.interval,outputsize,providers),configuredUtilityBudgetMs);
	if(!outcome.completed||!outcome.value)throw new MarketDataError('Configured market indicator is temporarily unavailable.',503);
	return outcome.value;
}
