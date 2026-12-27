import type {LiveMarketAsset} from '@/lib/live-market';

export type MarketInstrumentConfiguration={
	symbol:string;
	name:string;
	baseAsset:string;
	quoteAsset:string;
	price:string;
	tickSize:string;
	leverage:string;
	makerFee:string;
	takerFee:string;
	enabled:true;
};

export function getMarketInstrumentConfiguration(asset:LiveMarketAsset):MarketInstrumentConfiguration{
	let baseAsset:string;
	let quoteAsset:string;
	let symbol:string;
	if(asset.type==='FOREX'){
		const pair=asset.ticker.toUpperCase().replace(/=X$/,'');
		if(!/^[A-Z]{6}$/.test(pair))throw new Error(`Market asset ${asset.id} has an invalid forex pair.`);
		baseAsset=pair.slice(0,3);
		quoteAsset=pair.slice(3,6);
		symbol=`${baseAsset}/${quoteAsset}`;
	}else{
		baseAsset=asset.type==='STOCK'?asset.ticker:asset.id;
		quoteAsset=asset.currency;
		symbol=asset.type==='CRYPTO'?`${baseAsset}/${quoteAsset}`:asset.id;
	}
	const tickSize=asset.type==='FOREX'
		?quoteAsset==='JPY'?'0.001':'0.00001'
		:asset.type==='CRYPTO'
			?asset.id==='XRP'?'0.0001':asset.id==='DOGE'?'0.00001':'0.01'
			:'0.01';
	return {
		symbol,name:asset.name,baseAsset,quoteAsset,price:'0',tickSize,leverage:'1',
		makerFee:'0.001',takerFee:'0.0015',enabled:true,
	};
}
