import type {LiveMarketAsset} from '@/lib/live-market';

export type MarketProviderId='twelveData'|'alpaca'|'tiingo'|'massive'|'finnhub'|'alphaVantage'|'fmp'|'binance'|'coingecko'|'yahoo';

const yahooIndexSymbols:Record<string,string>={
	DJI:'^DJI',SPX:'^GSPC',NASDAQ:'^IXIC',SP100:'^OEX',NDX:'^NDX',DAX:'^GDAXI',IBEX:'^IBEX',NIKKEI:'^N225',
};
const massiveIndexSymbols:Record<string,string>={
	DJI:'I:DJI',SPX:'I:SPX',NASDAQ:'I:COMP',SP100:'I:OEX',NDX:'I:NDX',
};
const massiveCryptoSymbols:Record<string,string>={
	BTC:'X:BTC-USD',ETH:'X:ETH-USD',SOL:'X:SOL-USD',XRP:'X:XRP-USD',BNB:'X:BNB-USD',DOGE:'X:DOGE-USD',
};
const coinGeckoSymbols:Record<string,string>={
	BTC:'bitcoin',ETH:'ethereum',SOL:'solana',XRP:'ripple',BNB:'binancecoin',DOGE:'dogecoin',
};

function forexPair(asset:LiveMarketAsset){
	const pair=asset.ticker.toUpperCase().replace(/=X$/,'');
	return /^[A-Z]{6}$/.test(pair)?`${pair.slice(0,3)}/${pair.slice(3)}`:undefined;
}

export function resolveMarketSymbol(asset:LiveMarketAsset,provider:MarketProviderId):string|undefined{
	if(provider==='yahoo'){
		if(asset.type==='INDEX')return yahooIndexSymbols[asset.id];
		return asset.ticker;
	}
	if(provider==='massive'){
		if(asset.type==='INDEX')return massiveIndexSymbols[asset.id];
		if(asset.type==='CRYPTO')return massiveCryptoSymbols[asset.id];
		if(asset.type==='FOREX'){
			const pair=forexPair(asset)?.replace('/','');
			return pair?`C:${pair}`:undefined;
		}
		return /^[A-Z][A-Z0-9.-]{0,14}$/.test(asset.ticker)?asset.ticker.toUpperCase():undefined;
	}
	if(provider==='fmp'){
		if(asset.type==='INDEX')return yahooIndexSymbols[asset.id];
		return asset.type==='STOCK'?asset.ticker:undefined;
	}
	if(provider==='alpaca'){
		if(asset.type==='STOCK')return asset.ticker;
		if(asset.type==='CRYPTO'&&asset.currency==='USD')return asset.ticker.replace('-', '/');
		return undefined;
	}
	if(provider==='finnhub'||provider==='tiingo'){
		return asset.type==='STOCK'?asset.ticker:undefined;
	}
	if(provider==='twelveData'){
		if(asset.type==='FOREX')return forexPair(asset);
		if(asset.type==='CRYPTO')return asset.ticker.replace('-', '/');
		return asset.type==='STOCK'?asset.ticker:undefined;
	}
	if(provider==='alphaVantage'){
		if(asset.type==='FOREX')return forexPair(asset);
		if(asset.type==='CRYPTO')return `${asset.ticker.split(/[-/]/)[0]}/${asset.currency}`;
		return asset.type==='STOCK'?asset.ticker:undefined;
	}
	if(provider==='binance'){
		if(asset.type!=='CRYPTO'||asset.currency!=='USDT')return undefined;
		const symbol=`${asset.id}USDT`;
		return /^[A-Z0-9]{2,20}$/.test(symbol)?symbol:undefined;
	}
	if(provider==='coingecko')return asset.type==='CRYPTO'?coinGeckoSymbols[asset.id]:undefined;
	return undefined;
}

export function eligibleMarketProviders(asset:LiveMarketAsset):MarketProviderId[]{
	const candidates:MarketProviderId[]=asset.type==='CRYPTO'
		?['twelveData','alpaca','massive','alphaVantage','coingecko','yahoo']
		:asset.type==='FOREX'
			?['twelveData','alphaVantage','massive','yahoo']
			:asset.type==='INDEX'
				?['massive','fmp','yahoo']
				:['alpaca','twelveData','massive','finnhub','tiingo','alphaVantage','fmp','yahoo'];
	return candidates.filter(provider=>!!resolveMarketSymbol(asset,provider));
}

export function getMarketProviderSymbols(asset:LiveMarketAsset):Partial<Record<MarketProviderId,string>>{
	return Object.fromEntries(eligibleMarketProviders(asset).flatMap(provider=>{
		const symbol=resolveMarketSymbol(asset,provider);
		return symbol?[[provider,symbol]]:[];
	})) as Partial<Record<MarketProviderId,string>>;
}

export function isMarketProviderSymbolValid(asset:LiveMarketAsset,provider:MarketProviderId){
	const symbol=resolveMarketSymbol(asset,provider);
	if(!symbol)return false;
	if(asset.type==='FOREX'){
		return provider==='massive'?/^C:[A-Z]{6}$/.test(symbol):
			provider==='yahoo'?/^[A-Z]{6}=X$/.test(symbol):/^[A-Z]{3}\/[A-Z]{3}$/.test(symbol);
	}
	if(asset.type==='INDEX')return provider==='yahoo'?/^\^[A-Z0-9]+$/.test(symbol):
		provider==='massive'?/^I:[A-Z0-9]+$/.test(symbol):provider==='fmp'&&/^\^[A-Z0-9]+$/.test(symbol);
	if(asset.type==='CRYPTO'){
		if(provider==='massive')return /^X:[A-Z0-9]+-USD$/.test(symbol);
		if(provider==='alpaca'||provider==='twelveData'||provider==='alphaVantage')return /^[A-Z0-9]+\/USD$/.test(symbol);
		if(provider==='coingecko')return /^[a-z0-9-]+$/.test(symbol);
		return provider==='yahoo'?/^[A-Z0-9]+-USD$/.test(symbol):false;
	}
	return /^[A-Z][A-Z0-9.-]{0,14}$/.test(symbol);
}
