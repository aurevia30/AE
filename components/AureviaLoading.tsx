'use client';

import {useEffect,useState} from 'react';
import Image from 'next/image';
import {usePathname} from 'next/navigation';

type AureviaLoadingProps={
	variant?:'screen'|'inline';
	label?:string;
	detail?:string;
	className?:string;
};

function pageContext(pathname:string){
	const path=pathname.toLowerCase();
	if(path.startsWith('/admin'))return {name:'Admin workspace',detail:'Preparing operations, reviews and platform controls',kind:'admin'};
	if(path.startsWith('/trade')||path.startsWith('/orders')||path.startsWith('/markets'))return {name:'Markets & trading',detail:'Connecting market data and preparing your trading workspace',kind:'markets'};
	if(path.startsWith('/wallet')||path.startsWith('/bank')||path.startsWith('/cards'))return {name:'Wallet & payments',detail:'Securely preparing balances and transaction activity',kind:'wallet'};
	if(path.startsWith('/portfolio')||path.startsWith('/investments'))return {name:'Portfolio',detail:'Gathering your holdings and performance overview',kind:'portfolio'};
	if(path.startsWith('/login')||path.startsWith('/register')||path.startsWith('/forgot-password')||path.startsWith('/reset-password'))return {name:'Your account',detail:'Preparing a secure account session',kind:'account'};
	if(path.startsWith('/kyc')||path.startsWith('/aml-kyc'))return {name:'Verification centre',detail:'Preparing your verification workspace',kind:'account'};
	if(path.startsWith('/support'))return {name:'Support centre',detail:'Opening your conversations and support tools',kind:'content'};
	if(path.startsWith('/news')||path.startsWith('/stories')||path.startsWith('/education'))return {name:'Insights & learning',detail:'Loading the latest content for you',kind:'content'};
	if(path==='/')return {name:'Aurevia Exchange',detail:'Preparing your secure digital finance experience',kind:'home'};
	return {name:'Your workspace',detail:'Preparing the page and its latest information',kind:'content'};
}

export default function AureviaLoading({variant='screen',label,detail,className=''}:AureviaLoadingProps){
	const pathname=usePathname()||'/';
	const context=pageContext(pathname);
	const [elapsed,setElapsed]=useState(0);
	useEffect(()=>{
		if(variant!=='screen')return;
		const timer=window.setInterval(()=>setElapsed(value=>value+1),1000);
		return()=>window.clearInterval(timer);
	},[variant]);
	const loadingLabel=label??(variant==='screen'?'Loading '+context.name:'Loading');
	const loadingDetail=detail??(variant==='screen'?(elapsed>=5?'Still working — keeping your session secure':context.detail):'');
	return <div className={'aurevia-loading aurevia-loading-'+variant+' '+className} role="status" aria-live="polite" aria-atomic="true" aria-busy="true" aria-label={loadingLabel} data-loading-kind={context.kind}>
		<div className="aurevia-loading-emblem" aria-hidden="true">
			<span className="aurevia-loading-orbit aurevia-loading-orbit-one"/>
			<span className="aurevia-loading-orbit aurevia-loading-orbit-two"/>
			<span className="aurevia-loading-orbit aurevia-loading-orbit-three"/>
			<span className="aurevia-loading-particle aurevia-loading-particle-one"/>
			<span className="aurevia-loading-particle aurevia-loading-particle-two"/>
			<span className="aurevia-loading-particle aurevia-loading-particle-three"/>
			<Image src="/aurevia-logo.png" alt="" width={96} height={96} priority={variant==='screen'}/>
		</div>
		<div className="aurevia-loading-copy">
			<p className="aurevia-loading-wordmark">AUREVIA <span>EXCHANGE</span></p>
			<p className="aurevia-loading-label">{loadingLabel}</p>
			{variant==='screen'&&<p className="aurevia-loading-detail">{loadingDetail}</p>}
			{variant==='screen'&&<div className="aurevia-loading-track" aria-hidden="true"><span/></div>}
		</div>
		{variant==='screen'&&<div className="aurevia-smart-preview" aria-hidden="true">
			<div className="aurevia-smart-preview-heading"><span/><span/><span/></div>
			<div className="aurevia-smart-preview-grid">
				{[0,1,2].map(item=><span className="aurevia-smart-preview-card" key={item}><i/><b/><em/></span>)}
			</div>
			<div className="aurevia-smart-preview-lines"><i/><i/><i/><i/></div>
		</div>}
	</div>;
}
