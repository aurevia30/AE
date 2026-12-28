import {MARKET_ASSETS,type LiveMarketAsset,type MarketCandle,type MarketQuote} from '@/lib/live-market';
import {chartIntervalSeconds,normalizeChartCandles} from '@/lib/chart-candles';

const referencePrices:Record<string,number>={
	DJI:39_250,SPX:5_250,NASDAQ:16_400,SP100:2_550,NDX:18_300,DAX:18_100,IBEX:11_100,NIKKEI:38_500,
	EURGBP:0.85,BTC:67_500,ETH:3_450,SOL:145,XRP:0.62,BNB:590,DOGE:0.16,
	EURUSD:1.085,GBPUSD:1.27,USDJPY:150.2,USDCHF:0.89,AUDUSD:0.66,USDCAD:1.36,USDGBP:0.8,USDEUR:0.92,
	AAPL:190,MSFT:425,NVDA:875,AMZN:180,GOOGL:155,TSLA:175,META:505,AMD:165,NFLX:615,INTC:43,
	JPM:195,BAC:35,V:275,WMT:60,DIS:110,BA:185,SPY:520,QQQ:445,DIA:390,IWM:205,
};

function fixturePrice(asset:LiveMarketAsset){
	const price=referencePrices[asset.id];
	if(!Number.isFinite(price)||price<=0)throw new Error(`Missing isolated market fixture for ${asset.id}.`);
	return price;
}

export function createIsolatedMarketQuote(asset:LiveMarketAsset):MarketQuote{
	const price=fixturePrice(asset);
	const spread=Math.max(price*(asset.type==='FOREX'?0.00008:0.00012),0.00001);
	const change=price*0.0015;
	const previousClose=price-change;
	return {
		asset,price,bid:price-spread,ask:price+spread,
		change,changePercent:change/previousClose*100,changeKnown:true,
		marketStatus:'OPEN',previousClose,open:previousClose,volume:10_000,
		dayLow:price*0.99,dayHigh:price*1.01,
		fiftyTwoWeekLow:price*0.72,fiftyTwoWeekHigh:price*1.28,
		updatedAt:new Date().toISOString(),isStale:false,
		sparkline:[price*0.998,price*0.999,price,price*1.001,price],source:'Twelve Data',
	};
}

export function createIsolatedMarketHistory(asset:LiveMarketAsset,from:string,to:string,interval:string):MarketCandle[]{
	const end=Date.parse(to);
	const requestedStart=Date.parse(from);
	if(!Number.isFinite(end)||!Number.isFinite(requestedStart)||requestedStart>=end)return [];
	const intervalMs=chartIntervalSeconds(interval)*1_000;
	const first=Math.ceil(Math.max(requestedStart,end-intervalMs*71)/intervalMs)*intervalMs;
	const base=fixturePrice(asset);
	const seed=MARKET_ASSETS.findIndex(item=>item.id===asset.id)+1;
	const candles:MarketCandle[]=[];
	for(let timestamp=first,index=0;timestamp<end&&index<72;timestamp+=intervalMs,index++){
		const phase=index*0.19+seed*0.37;
		const open=base*(1+Math.sin(phase)*0.002);
		const close=base*(1+Math.sin(phase+0.11)*0.002);
		const high=Math.max(open,close)*(1+0.0008);
		const low=Math.min(open,close)*(1-0.0008);
		candles.push({time:Math.floor(timestamp/1000),open,high,low,close,volume:1_000+seed*10+index*7});
	}
	return normalizeChartCandles(candles);
}

export function searchIsolatedMarketFixtures(query:string,limit:number){
	const normalized=query.trim().toLowerCase();
	return MARKET_ASSETS.filter(asset=>`${asset.id} ${asset.ticker} ${asset.name}`.toLowerCase().includes(normalized))
		.slice(0,limit)
		.map(asset=>({symbol:asset.ticker,name:asset.name,exchange:asset.exchange??'TEST',type:asset.type,country:'Test',currency:asset.currency}));
}

export function getIsolatedMarketStateFixtures(){
	return ['NASDAQ','NYSE','LSE','XETRA','TSE','FOREX','CRYPTO'].map(exchange=>({
		exchange,market_state:'open',is_market_open:true,updated_at:new Date().toISOString(),
	}));
}
