'use client';

import {useCallback,useEffect,useState} from 'react';
import {Activity,RefreshCw,Sparkles} from 'lucide-react';

type Instrument={id:string;symbol:string;name:string;baseAsset:string;quoteAsset:string;price:string|number;leverage:string|number;makerFee:string|number;takerFee:string|number;enabled:boolean;updatedAt:string};
type MarketActivity={id:string;action:string;entityId:string|null;symbol:string|null;direction:'UP'|'DOWN'|null;previousPrice:string|null;newPrice:string|null;volatilityPercent:string|null;dataMode:'SIMULATED'|null;createdAt:string};
type MarketReviewData={generatedAt:string;activities:MarketActivity[]};
type AiReview={summary:string;highlights:Array<{activityId:string;observation:string}>};
type InstrumentDraft={symbol:string;name:string;baseAsset:string;quoteAsset:string;price:string;leverage:string;makerFee:string;takerFee:string};

export default function AdminMarkets(){
	const [marketData,setMarketData]=useState<MarketReviewData|null>(null);
	const [instruments,setInstruments]=useState<Instrument[]>([]);
	const [instrumentDraft,setInstrumentDraft]=useState<InstrumentDraft>({symbol:'',name:'',baseAsset:'',quoteAsset:'USD',price:'',leverage:'1',makerFee:'0',takerFee:'0'});
	const [reviewBusy,setReviewBusy]=useState(false);
	const [instrumentBusy,setInstrumentBusy]=useState(false);
	const [error,setError]=useState('');
	const [reviewError,setReviewError]=useState('');
	const [review,setReview]=useState<{review:AiReview;model:string;generatedAt:string}|null>(null);
	const load=useCallback(async()=>{
		try{
			const [activityResponse,instrumentResponse]=await Promise.all([
				fetch('/api/admin/market/review',{cache:'no-store'}),
				fetch('/api/admin/instruments',{cache:'no-store'}),
			]);
			const [activityResult,instrumentResult]=await Promise.all([activityResponse.json(),instrumentResponse.json()]);
			if(!activityResponse.ok||!instrumentResponse.ok)throw new Error(activityResult.error||instrumentResult.error||'Unable to load market administration data.');
			setMarketData(activityResult);
			setInstruments(instrumentResult);
			setError('');
		}catch(exception){setError(exception instanceof Error?exception.message:'Unable to load market activity.')}
	},[]);
	useEffect(()=>{void load()},[load]);

	async function runReview(){
		if(reviewBusy)return;
		setReviewBusy(true);setReviewError('');
		try{
			const response=await fetch('/api/admin/market/review',{method:'POST',cache:'no-store'});
			const result=await response.json();
			if(!response.ok)throw new Error(result.error||'Unable to generate AI market review.');
			setReview(result);
		}catch(exception){setReviewError(exception instanceof Error?exception.message:'Unable to generate AI market review.')}
		finally{setReviewBusy(false)}
	}

	async function createInstrument(event:React.FormEvent<HTMLFormElement>){
		event.preventDefault();
		if(instrumentBusy)return;
		setInstrumentBusy(true);setError('');
		try{
			const response=await fetch('/api/admin/instruments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({
				...instrumentDraft,
				symbol:instrumentDraft.symbol.trim().toUpperCase(),
				baseAsset:instrumentDraft.baseAsset.trim().toUpperCase(),
				quoteAsset:instrumentDraft.quoteAsset.trim().toUpperCase(),
				price:Number(instrumentDraft.price),
				leverage:Number(instrumentDraft.leverage),
				makerFee:Number(instrumentDraft.makerFee),
				takerFee:Number(instrumentDraft.takerFee),
				enabled:true,
			})});
			const result=await response.json();
			if(!response.ok)throw new Error(result.error||'Unable to create instrument.');
			setInstrumentDraft({symbol:'',name:'',baseAsset:'',quoteAsset:'USD',price:'',leverage:'1',makerFee:'0',takerFee:'0'});
			await load();
		}catch(exception){setError(exception instanceof Error?exception.message:'Unable to create instrument.')}
		finally{setInstrumentBusy(false)}
	}

	async function setInstrumentEnabled(instrument:Instrument,enabled:boolean){
		if(instrumentBusy)return;
		setInstrumentBusy(true);setError('');
		try{
			const response=await fetch('/api/admin/instruments',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({id:instrument.id,enabled})});
			const result=await response.json();
			if(!response.ok)throw new Error(result.error||'Unable to update instrument status.');
			setInstruments(current=>current.map(item=>item.id===instrument.id?{...item,...result}:item));
		}catch(exception){setError(exception instanceof Error?exception.message:'Unable to update instrument status.')}
		finally{setInstrumentBusy(false)}
	}

	return <div className="account-page">
		<header className="account-heading"><div><span className="account-kicker">ADMINISTRATION · MARKET OPERATIONS</span><h1>Market management</h1><p>Review market configuration and audit history. Market prices are sourced from external providers; synthetic price updates are disabled.</p></div><button type="button" className="icon-action" aria-label="Refresh market instruments" onClick={()=>void load()}><RefreshCw size={15}/></button></header>
		{error&&<p className="mb-3 text-sm text-loss" role="alert">{error}</p>}
		<section className="account-panel card mt-4 p-5">
			<div className="account-panel-title"><div><h2><Sparkles size={16} className="gold"/> Market Review</h2><p className="account-panel-subtitle">Review the current instrument snapshot and market-operation audit events.</p></div><button type="button" className="btn min-h-10 bg-white/5" disabled={reviewBusy||!marketData} onClick={()=>void runReview()}><Sparkles size={14}/>{reviewBusy?'Reviewing…':'Generate AI review'}</button></div>
			{reviewError&&<p className="mt-3 text-sm text-loss" role="alert">{reviewError}</p>}
			{review&&<div className="market-ai-review" aria-live="polite"><p>{review.review.summary}</p>{review.review.highlights.length>0&&<ul>{review.review.highlights.map(highlight=><li key={highlight.activityId}>{highlight.observation}</li>)}</ul>}<small>AI configuration: {review.model} · generated {new Date(review.generatedAt).toLocaleString()}</small></div>}
			{marketData&&<div className="market-review-source"><Activity size={14}/><span>AI input is limited to the current instrument snapshot and {marketData.activities.length} actual audit events from the last 24 hours. Demo records are labeled; no live quote is implied.</span></div>}
		</section>
		<section className="account-panel card mt-4 p-5"><div className="account-panel-title"><div><h2>Supported instruments</h2><p className="account-panel-subtitle">Manage instrument availability. Internal reference prices are not market quotes.</p></div><button type="button" className="icon-action" aria-label="Refresh market activity" onClick={()=>void load()}><RefreshCw size={15}/></button></div>
		<form className="admin-instrument-form" onSubmit={event=>void createInstrument(event)}>
			<label className="account-label">Symbol<input className="input" value={instrumentDraft.symbol} maxLength={20} required onChange={event=>setInstrumentDraft(current=>({...current,symbol:event.target.value}))}/></label>
			<label className="account-label">Instrument name<input className="input" value={instrumentDraft.name} maxLength={120} required onChange={event=>setInstrumentDraft(current=>({...current,name:event.target.value}))}/></label>
			<label className="account-label">Base asset<input className="input" value={instrumentDraft.baseAsset} maxLength={20} required onChange={event=>setInstrumentDraft(current=>({...current,baseAsset:event.target.value}))}/></label>
			<label className="account-label">Quote asset<input className="input" value={instrumentDraft.quoteAsset} maxLength={20} required onChange={event=>setInstrumentDraft(current=>({...current,quoteAsset:event.target.value}))}/></label>
			<label className="account-label">Internal reference price<input className="input" type="number" min="0.00000001" step="any" value={instrumentDraft.price} required onChange={event=>setInstrumentDraft(current=>({...current,price:event.target.value}))}/></label>
			<label className="account-label">Leverage<input className="input" type="number" min="0.01" max="100" step="any" value={instrumentDraft.leverage} required onChange={event=>setInstrumentDraft(current=>({...current,leverage:event.target.value}))}/></label>
			<label className="account-label">Maker fee<input className="input" type="number" min="0" max="1" step="any" value={instrumentDraft.makerFee} required onChange={event=>setInstrumentDraft(current=>({...current,makerFee:event.target.value}))}/></label>
			<label className="account-label">Taker fee<input className="input" type="number" min="0" max="1" step="any" value={instrumentDraft.takerFee} required onChange={event=>setInstrumentDraft(current=>({...current,takerFee:event.target.value}))}/></label>
			<button type="submit" className="btn min-h-11 bg-gold text-black" disabled={instrumentBusy}>{instrumentBusy?'Saving…':'Add instrument'}</button>
		</form>
		{instruments.length?<div className="account-table-wrap"><table className="account-table"><thead><tr><th>Symbol</th><th>Instrument</th><th>Assets</th><th>Status</th><th>Last changed</th><th>Availability</th></tr></thead><tbody>{instruments.map(item=><tr key={item.id}><td>{item.symbol}</td><td>{item.name}</td><td>{item.baseAsset}/{item.quoteAsset}</td><td>{item.enabled?'Enabled':'Disabled'}</td><td>{new Date(item.updatedAt).toLocaleString()}</td><td><button type="button" className="btn min-h-9 bg-white/5" disabled={instrumentBusy} onClick={()=>void setInstrumentEnabled(item,!item.enabled)}>{item.enabled?'Disable':'Enable'}</button></td></tr>)}</tbody></table></div>:<p className="account-empty">{marketData?'No supported instruments are configured.':'Loading supported instruments…'}</p>}
		</section>
		<section className="account-panel card mt-4 p-5"><div className="account-panel-title"><div><h2>Recent market activity</h2><p className="account-panel-subtitle">Stored instrument and Demo audit events from the last 24 hours. This is not a live-provider execution feed.</p></div><span className="status-pill">{marketData?.activities?.length ?? 0} EVENTS</span></div>
			{marketData?.activities.length?<div className="account-table-wrap"><table className="account-table"><thead><tr><th>Time</th><th>Activity</th><th>Instrument</th><th>Price change</th><th>Source</th></tr></thead><tbody>{marketData.activities.map(activity=><tr key={activity.id}><td>{new Date(activity.createdAt).toLocaleString()}</td><td>{activity.action==='SIMULATED_MARKET_TICK'?'Demo PRICE UPDATE':activity.action.replaceAll('_',' ')}</td><td>{activity.symbol||activity.entityId||'—'}</td><td>{activity.previousPrice&&activity.newPrice?`${activity.previousPrice} → ${activity.newPrice}`:'—'}</td><td>{activity.dataMode==='SIMULATED'?'DEMO':activity.dataMode||'Internal audit'}</td></tr>)}</tbody></table></div>:<p className="account-empty">{marketData?'No market audit events were recorded in the last 24 hours.':'Loading market activity…'}</p>}
		</section>
	</div>;
}
