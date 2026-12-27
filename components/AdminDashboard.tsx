'use client';

import {type KeyboardEvent,useCallback,useEffect,useMemo,useState} from 'react';
import dynamic from 'next/dynamic';
import {Activity,ArrowDownRight,ArrowRight,ArrowUpRight,BriefcaseBusiness,CheckCircle2,Eye,EyeOff,RefreshCw,Send,Settings,ShieldCheck,Sparkles,UsersRound,WalletCards} from 'lucide-react';
import AdminUserPhoto from '@/components/AdminUserPhoto';

const panelLoading=()=> <p className="account-empty" role="status">Loading administration tools…</p>;
const AdminUsersPanel=dynamic(()=>import('@/components/AdminUsersPanel'),{loading:panelLoading});
const AdminPaymentsPanel=dynamic(()=>import('@/components/AdminPaymentsPanel'),{loading:panelLoading});
const FinancialReviewQueue=dynamic(()=>import('@/components/FinancialReviewQueue'),{loading:panelLoading});
const AdminFundingRecordsPanel=dynamic(()=>import('@/components/AdminFundingRecordsPanel'),{loading:panelLoading});
const AdminCryptoDepositPanel=dynamic(()=>import('@/components/AdminCryptoDepositPanel'),{loading:panelLoading});
const AdminReceiptReviewPanel=dynamic(()=>import('@/components/AdminReceiptReviewPanel'),{loading:panelLoading});
const AdminBankDepositInstructionsPanel=dynamic(()=>import('@/components/AdminBankDepositInstructionsPanel'),{loading:panelLoading});
const AdminBankPanel=dynamic(()=>import('@/components/AdminBankPanel'),{loading:panelLoading});
const AdminDirectDepositPanel=dynamic(()=>import('@/components/AdminDirectDepositPanel'),{loading:panelLoading});
const AdminWalletOperationsPanel=dynamic(()=>import('@/components/AdminWalletOperationsPanel'),{loading:panelLoading});
const AdminOperationsPanel=dynamic(()=>import('@/components/AdminOperationsPanel'),{loading:panelLoading});
const AdminPositionsPanel=dynamic(()=>import('@/components/AdminPositionsPanel'),{loading:panelLoading});
const AdminInvestmentPanel=dynamic(()=>import('@/components/AdminInvestmentPanel'),{loading:panelLoading});
const AdminMarketsPanel=dynamic(()=>import('@/components/AdminMarketsPanel'),{loading:panelLoading});
const AdminKycReviewPanel=dynamic(()=>import('@/components/AdminKycReviewPanel'),{loading:panelLoading});
const AdminKycCasesPanel=dynamic(()=>import('@/components/AdminKycCasesPanel'),{loading:panelLoading});
const AdminTierReviewsPanel=dynamic(()=>import('@/components/AdminTierReviewsPanel'),{loading:panelLoading});
const AdminVerifiedAccountsPanel=dynamic(()=>import('@/components/AdminVerifiedAccountsPanel'),{loading:panelLoading});
const AdminSessionsPanel=dynamic(()=>import('@/components/AdminSessionsPanel'),{loading:panelLoading});
const AdminDeletedItemsPanel=dynamic(()=>import('@/components/AdminDeletedItemsPanel'),{loading:panelLoading});
const AdminWaitlistPanel=dynamic(()=>import('@/components/AdminWaitlistPanel'),{loading:panelLoading});
const AdminActivityManagementPanel=dynamic(()=>import('@/components/AdminActivityManagementPanel'),{loading:panelLoading});
const AdminAuditLogPanel=dynamic(()=>import('@/components/AdminAuditLogPanel'),{loading:panelLoading});
const AdminNoticesPanel=dynamic(()=>import('@/components/AdminNoticesPanel'),{loading:panelLoading});
const AdminNotificationDeliveriesPanel=dynamic(()=>import('@/components/AdminNotificationDeliveriesPanel'),{loading:panelLoading});
const AdminBroadcastsPanel=dynamic(()=>import('@/components/AdminBroadcastsPanel'),{loading:panelLoading});
const AdminSettingsPanel=dynamic(()=>import('@/components/AdminSettingsPanel'),{loading:panelLoading});
const AdminProvidersPanel=dynamic(()=>import('@/components/AdminProvidersPanel'),{loading:panelLoading});
const AdminCommandCenter=dynamic(()=>import('@/components/AdminCommandCenter'),{loading:panelLoading});
const AureviaAiActivityPanel=dynamic(()=>import('@/components/AureviaAiActivityPanel'),{loading:panelLoading});
const AdminSupportPanel=dynamic(()=>import('@/components/AdminSupportPanel'),{loading:panelLoading});
const AdminCommunityFinancePanel=dynamic(()=>import('@/components/AdminCommunityFinancePanel'),{loading:panelLoading});
const AdminTaxServicesPanel=dynamic(()=>import('@/components/AdminTaxServicesPanel'),{loading:panelLoading});
const AdminCardsPanel=dynamic(()=>import('@/components/AdminCardsPanel'),{loading:panelLoading});
const AdminStoriesPanel=dynamic(()=>import('@/components/AdminStoriesPanel'),{loading:panelLoading});
const ClientStoriesPanel=dynamic(()=>import('@/components/ClientStoriesPanel'),{loading:panelLoading});
const AdminEditorialNewsPanel=dynamic(()=>import('@/components/AdminEditorialNewsPanel'),{loading:panelLoading});
const AdminPublicLinksPanel=dynamic(()=>import('@/components/AdminPublicLinksPanel'),{loading:panelLoading});

type DashboardData={
	generatedAt:string;
	metrics:{
		users:{total:number;active:number;suspended:number;frozen:number;newThisWeek:number;previousWeek:number};
		deposits:{totalUsd:string;last7DaysUsd:string;changePercent:number|null};
		withdrawals:{totalUsd:string;last7DaysUsd:string;changePercent:number|null};
		investments:{totalUsd:string;last7DaysUsd:string;changePercent:number|null};
	};
	daily:Array<{date:string;depositsUsd:number;withdrawalsUsd:number}>;
	kyc:{verified:number;pending:number;rejected:number};
	accountTypes:{DEMO:number;REAL:number};
	queues:{pendingDeposits:number;pendingWithdrawals:number;pendingKycCases:number;pendingTierReviews:number;openSupportCases:number};
	walletBalances:Array<{accountMode:'DEMO'|'REAL';currency:string;balance:string}>;
	completedTransactions:number;
	recentTradingActivity:Array<{id:string;user:string;symbol:string;side:string;type:string;status:string;accountMode:'DEMO'|'REAL';quantity:string;createdAt:string}>;
	securityAlerts:{failedSignIns:number;restrictedAccounts:number};
	recentUsers:Array<{id:string;name:string|null;email:string;accountMode:'DEMO'|'REAL';kycStatus:string;status:string;createdAt:string;hasAvatar:boolean}>;
	recentActivity:DashboardActivity[];
	archivedActivity:DashboardActivity[];
	dismissedActivity:DashboardActivity[];
	showLiveActivity:boolean;
	limitations:{financialCurrency:string;financialAccountMode:string;investmentTotalMeaning:string;accountTypesMeaning:string};
};

type DashboardActivity={id:string;action:string;entity:string;createdAt:string;actor:{name:string|null}|null};
type Health={ok:boolean;database:string};
type DashboardVisualization={id:string;type:'stat'|'timeseries'|'bar';title:string};
type DashboardConfiguration={
	status:'success'|'clarification_needed';
	interpretation:string;
	clarification_question:string|null;
	visualizations:DashboardVisualization[];
};
type AssistantResponse={configuration:DashboardConfiguration;model:string};
type AdminSectionId='overview'|'users'|'deposits'|'withdrawals'|'wallet'|'trading'|'demo'|'markets'|'security'|'notifications'|'audit'|'settings';

const adminSections:Array<{id:AdminSectionId;label:string;description:string}>= [
	{id:'overview',label:'Overview',description:'Live platform performance and administrator activity.'},
	{id:'users',label:'User Management',description:'Profiles, account status, KYC, tier reviews, sessions, and account history.'},
	{id:'deposits',label:'Deposit Review',description:'Review deposit submissions, evidence, transaction history, and completed decisions.'},
	{id:'withdrawals',label:'Withdrawal Review',description:'Approve or reject withdrawals and confirm payout lifecycle actions.'},
	{id:'wallet',label:'Wallet & Ledger Management',description:'Balances, internal operations, bank workflows, and double-entry ledger records.'},
	{id:'trading',label:'Trading & Orders',description:'Persisted trading orders, positions, investment requests, and finance operations.'},
	{id:'demo',label:'DEMO / REMOTE Management',description:'Manage DEMO account activity and account-specific operations.'},
	{id:'markets',label:'Market Management',description:'Instrument catalog and market activity monitoring.'},
	{id:'security',label:'Security & Access Control',description:'Session controls, identity records, access restrictions, and deleted accounts.'},
	{id:'notifications',label:'Notifications',description:'Manage platform notices, announcements, and delivery records.'},
	{id:'audit',label:'Audit Logs',description:'Review immutable administrator actions and platform activity.'},
	{id:'settings',label:'Platform Settings',description:'Configure platform settings, provider health, and service administration tools.'},
];

function sectionFromHash():AdminSectionId{
	if(typeof window==='undefined')return 'overview';
	const section=window.location.hash.slice(1);
	return adminSections.some(item=>item.id===section)?section as AdminSectionId:'overview';
}

function AdminSectionHeading({title,description}:{title:string;description:string}){
	return <header className="account-heading"><div><span className="account-kicker">AUREVIA · ADMINISTRATION</span><h2>{title}</h2><p>{description}</p></div></header>;
}

const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:2});
const integer=new Intl.NumberFormat('en-US');

function relativeTime(value:string,reference:number){
	const age=reference-new Date(value).getTime();
	if(!Number.isFinite(age))return 'Time unavailable';
	const minutes=Math.max(0,Math.floor(age/60_000));
	if(minutes<1)return 'Just now';
	if(minutes<60)return `${minutes}m ago`;
	const hours=Math.floor(minutes/60);
	if(hours<24)return `${hours}h ago`;
	return `${Math.floor(hours/24)}d ago`;
}

function displayAction(value:string){
	return value.toLowerCase().replaceAll('_',' ').replace(/\b\w/g,letter=>letter.toUpperCase());
}

function ActivityRow({event,reference,hidden,busy,onToggle}:{event:DashboardActivity;reference:number;hidden:boolean;busy:boolean;onToggle:(event:DashboardActivity,hidden:boolean)=>void}){
	return <li>
		<span className="admin-activity-marker"><Activity size={13}/></span>
		<span className="admin-activity-copy"><b>{displayAction(event.action)}</b><small>{event.entity.replaceAll('_',' ')}{event.actor?.name?` · ${event.actor.name}`:''}</small></span>
		<time dateTime={event.createdAt} title={new Date(event.createdAt).toLocaleString()}>{relativeTime(event.createdAt,reference)}</time>
		<button type="button" className={hidden?'admin-activity-restore':'admin-activity-dismiss'} disabled={busy} onClick={()=>onToggle(event,!hidden)}>{busy?'Saving…':hidden?'Restore':'Hide'}</button>
	</li>;
}

function MetricCard({label,value,detail,change,icon:Icon}:{label:string;value:string;detail:string;change?:number|null;icon:typeof UsersRound}){
	return <article className="admin-metric-card">
		<div className="admin-metric-top"><span>{label}</span><span className="admin-metric-icon"><Icon size={17}/></span></div>
		<strong>{value}</strong>
		<div className="admin-metric-bottom"><span>{detail}</span>{change!==undefined&&change!==null&&<span className={`admin-metric-change ${change<0?'is-down':''}`}>{change>=0?<ArrowUpRight size={13}/>:<ArrowDownRight size={13}/>} {Math.abs(change)}% vs prior 7d</span>}</div>
	</article>;
}

function DashboardAssistant({data}:{data:DashboardData}){
	const [question,setQuestion]=useState('');
	const [configuration,setConfiguration]=useState<DashboardConfiguration|null>(null);
	const [error,setError]=useState('');
	const [busy,setBusy]=useState(false);
	async function submit(event:React.FormEvent<HTMLFormElement>){
		event.preventDefault();
		setBusy(true);setError('');
		try{
			const response=await fetch('/api/admin/dashboard/assistant',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({question})});
			const result=await response.json();
			if(!response.ok)throw new Error(result.error||'Unable to configure dashboard view.');
			setConfiguration((result as AssistantResponse).configuration);
		}catch(exception){setError(exception instanceof Error?exception.message:'Unable to configure dashboard view.')}
		finally{setBusy(false)}
	}
	function visualizationValue(id:string){
		switch(id){
			case 'users_total':return integer.format(data.metrics.users.total);
			case 'users_new_7d':return integer.format(data.metrics.users.newThisWeek);
			case 'deposits_total_usd':return money.format(Number(data.metrics.deposits.totalUsd));
			case 'deposits_7d_usd':return money.format(Number(data.metrics.deposits.last7DaysUsd));
			case 'withdrawals_total_usd':return money.format(Number(data.metrics.withdrawals.totalUsd));
			case 'withdrawals_7d_usd':return money.format(Number(data.metrics.withdrawals.last7DaysUsd));
			case 'investments_total_usd':return money.format(Number(data.metrics.investments.totalUsd));
			case 'investments_activated_7d_usd':return money.format(Number(data.metrics.investments.last7DaysUsd));
			default:return null;
		}
	}
	function visualizationRows(id:string){
		if(id==='kyc_status')return [['Verified',data.kyc.verified],['Pending',data.kyc.pending],['Rejected',data.kyc.rejected]] as const;
		if(id==='account_modes')return [['DEMO',data.accountTypes.DEMO],['REAL',data.accountTypes.REAL]] as const;
		return [];
	}
	const maxDaily=Math.max(1,...data.daily.flatMap(day=>[day.depositsUsd,day.withdrawalsUsd]));

	return <section className="admin-panel admin-dashboard-assistant" aria-labelledby="admin-ai-dashboard-heading">
		<header className="admin-panel-heading"><div><p className="admin-eyebrow">CONFIGURATION ONLY · LIVE ADMIN METRICS</p><h2 id="admin-ai-dashboard-heading"><Sparkles size={17}/> Ask the dashboard</h2><p>Describe the Aurevia metrics you want to focus on.</p></div><span className="admin-ai-badge">AI ASSIST</span></header>
		<form className="admin-dashboard-assistant-form" onSubmit={submit}>
			<label className="sr-only" htmlFor="admin-dashboard-question">Ask about dashboard metrics</label>
			<input id="admin-dashboard-question" value={question} onChange={event=>setQuestion(event.target.value)} maxLength={1000} minLength={3} placeholder="e.g. Compare deposits and withdrawals over the last 7 days" required/>
			<button type="submit" disabled={busy||question.trim().length<3}><Send size={14}/>{busy?'Thinking…':'Configure view'}</button>
		</form>
		{error&&<p className="admin-dashboard-error" role="alert">{error}</p>}
		{configuration&&<div className="admin-dashboard-assistant-result" aria-live="polite">
			<p className="admin-ai-interpretation">{configuration.interpretation}</p>
			{configuration.status==='clarification_needed'?<p className="admin-ai-clarification">{configuration.clarification_question}</p>:<div className="admin-ai-visualizations">
				{configuration.visualizations.map(visualization=>{
					const value=visualizationValue(visualization.id);
					const rows=visualizationRows(visualization.id);
					const title=['deposits_total_usd','deposits_7d_usd','withdrawals_total_usd','withdrawals_7d_usd','investments_total_usd','investments_activated_7d_usd'].includes(visualization.id)
						?`${visualization.title} · Real internal USD`
						:visualization.title;
					return <article className={`admin-ai-visualization ${visualization.type}`} key={visualization.id}>
						<h3>{title}</h3>
						{value!==null?<strong>{value}</strong>:visualization.id==='daily_funding'?<div className="admin-ai-timeseries" role="img" aria-label="Daily Real USD deposits and withdrawals over the last seven days">{data.daily.map(day=><div key={day.date} title={`${day.date}: deposits ${money.format(day.depositsUsd)}, withdrawals ${money.format(day.withdrawalsUsd)}`}><span><i style={{height:`${day.depositsUsd/maxDaily*100}%`}}/><i style={{height:`${day.withdrawalsUsd/maxDaily*100}%`}}/></span><small>{new Date(`${day.date}T00:00:00Z`).toLocaleDateString(undefined,{weekday:'short',timeZone:'UTC'})}</small></div>)}</div>:<div className="admin-ai-bars">{rows.map(([label,count])=><div key={label}><span>{label}</span><span className="admin-ai-bar-track"><i style={{width:`${count/Math.max(1,...rows.map(([,amount])=>amount))*100}%`}}/></span><b>{integer.format(count)}</b></div>)}</div>}
					</article>;
				})}
			</div>}
		</div>}
	</section>;
}

function PlatformChart({daily}:{daily:DashboardData['daily']}){
	const max=Math.max(1,...daily.flatMap(day=>[day.depositsUsd,day.withdrawalsUsd]));
	const points=(key:'depositsUsd'|'withdrawalsUsd')=>daily.map((day,index)=>{
		const x=54+index*(592/Math.max(1,daily.length-1));
		const y=196-(day[key]/max)*160;
		return `${x},${y}`;
	}).join(' ');
	const barWidth=Math.min(34,Math.max(10,592/Math.max(1,daily.length)*.48));
	return <section className="admin-panel admin-chart-panel" aria-labelledby="admin-platform-overview">
		<header className="admin-panel-heading"><div><p className="admin-eyebrow">Real ACCOUNT ACTIVITY</p><h2 id="admin-platform-overview">Funding activity</h2><p>Approved internal-ledger USD deposits and settled withdrawals, daily.</p></div><span className="admin-period-label">LAST 7 DAYS · Real</span></header>
		<div className="admin-chart-legend"><span><i className="deposit-dot"/>Deposits</span><span><i className="withdrawal-dot"/>Withdrawals</span></div>
		{daily.length===0?<p className="admin-empty-state">Daily activity unavailable.</p>:<>
			<svg className="admin-platform-chart" viewBox="0 0 700 250" role="img" aria-labelledby="admin-chart-title admin-chart-description">
				<title id="admin-chart-title">Daily approved deposits and settled withdrawals</title>
				<desc id="admin-chart-description">{daily.map(day=>`${day.date}: deposits ${money.format(day.depositsUsd)}, withdrawals ${money.format(day.withdrawalsUsd)}`).join('; ')}</desc>
				{[36,76,116,156,196].map(y=><line key={y} x1="54" x2="646" y1={y} y2={y} className="admin-chart-gridline"/>)}
				{daily.map((day,index)=>{
					const x=54+index*(592/Math.max(1,daily.length-1));
					const height=day.depositsUsd/max*160;
					return <rect key={day.date} x={x-barWidth/2} y={196-height} width={barWidth} height={height} rx="4" className="admin-chart-deposit-bar"><title>{day.date}: deposits {money.format(day.depositsUsd)}</title></rect>;
				})}
				<polyline points={points('withdrawalsUsd')} className="admin-chart-withdrawals"/>
				{daily.map((day,index)=>{
					const x=54+index*(592/Math.max(1,daily.length-1));
					const withdrawalY=196-(day.withdrawalsUsd/max)*160;
					return <g key={day.date}><circle cx={x} cy={withdrawalY} r="3" className="admin-chart-withdrawal-point"><title>{day.date}: withdrawals {money.format(day.withdrawalsUsd)}</title></circle><text x={x} y="226" textAnchor="middle" className="admin-chart-label">{new Date(`${day.date}T00:00:00Z`).toLocaleDateString(undefined,{month:'short',day:'numeric',timeZone:'UTC'})}</text></g>;
				})}
			</svg>
			<div className="admin-chart-totals"><span>Deposits this week <b>{money.format(daily.reduce((sum,day)=>sum+day.depositsUsd,0))}</b></span><span>Withdrawals this week <b>{money.format(daily.reduce((sum,day)=>sum+day.withdrawalsUsd,0))}</b></span></div>
		</>}
	</section>;
}

function AccountStatus({kyc}:{kyc:DashboardData['kyc']}){
	const total=kyc.verified+kyc.pending+kyc.rejected;
	const verified=(kyc.verified/Math.max(1,total))*100;
	const pending=(kyc.pending/Math.max(1,total))*100;
	const rejected=(kyc.rejected/Math.max(1,total))*100;
	return <section className="admin-panel" aria-labelledby="admin-kyc-heading">
		<header className="admin-panel-heading"><div><p className="admin-eyebrow">IDENTITY REVIEW</p><h2 id="admin-kyc-heading">Account status</h2></div><span className="admin-period-label">LIVE</span></header>
		<div className="admin-status-overview">
			<div className="admin-status-donut" role="img" aria-label={`${kyc.verified} verified, ${kyc.pending} pending review, ${kyc.rejected} rejected`} style={{background:`conic-gradient(var(--color-gold) 0 ${verified}%,var(--color-muted) ${verified}% ${verified+pending}%,var(--color-loss) ${verified+pending}% ${verified+pending+rejected}%,var(--color-border) ${verified+pending+rejected}% 100%)`}}><div><b>{integer.format(total)}</b><span>profiles</span></div></div>
			<div className="admin-status-legend">
				<StatusRow label="Verified" count={kyc.verified} total={total} color="gold"/>
				<StatusRow label="Pending" count={kyc.pending} total={total} color="muted"/>
				<StatusRow label="Rejected" count={kyc.rejected} total={total} color="loss"/>
			</div>
		</div>
	</section>;
}

function StatusRow({label,count,total,color}:{label:string;count:number;total:number;color:string}){
	return <div className="admin-status-row"><span><i className={`admin-status-dot ${color}`}/>{label}</span><b>{integer.format(count)}</b><small>{total?Math.round(count/total*100):0}%</small></div>;
}

export default function AdminDashboard(){
	const [data,setData]=useState<DashboardData|null>(null);
	const [health,setHealth]=useState<Health|null>(null);
	const [loading,setLoading]=useState(true);
	const [error,setError]=useState('');
	const [activeSection,setActiveSection]=useState<AdminSectionId>('overview');
	const [userSearch,setUserSearch]=useState('');
	const [activityError,setActivityError]=useState('');
	const [activityBusyId,setActivityBusyId]=useState('');
	const [activityVisibilityBusy,setActivityVisibilityBusy]=useState(false);

	const load=useCallback(async(showLoading=true)=>{
		if(showLoading)setLoading(true);
		setError('');
		try{
			const [dashboardResponse,healthResponse]=await Promise.all([
				fetch('/api/admin/dashboard',{cache:'no-store'}),
				fetch('/api/health',{cache:'no-store'}),
			]);
			const result=await dashboardResponse.json();
			if(!dashboardResponse.ok)throw new Error(result.error||'Unable to load dashboard data.');
			setData(result as DashboardData);
			if(healthResponse.ok){
				try{setHealth(await healthResponse.json() as Health)}
				catch{setHealth({ok:false,database:'unavailable'})}
			}else setHealth({ok:false,database:'unavailable'});
		}catch(exception){setError(exception instanceof Error?exception.message:'Unable to load dashboard data.');}
		finally{setLoading(false);}
	},[]);

	useEffect(()=>{void load()},[load]);
	useEffect(()=>{
		const syncFromHash=()=>setActiveSection(sectionFromHash());
		syncFromHash();
		window.addEventListener('hashchange',syncFromHash);
		return()=>window.removeEventListener('hashchange',syncFromHash);
	},[]);
	useEffect(()=>{
		const timer=window.setInterval(()=>void load(false),60_000);
		return()=>window.clearInterval(timer);
	},[load]);
	const selectSection=(section:AdminSectionId)=>{
		setActiveSection(section);
		window.history.replaceState(null,'',`${window.location.pathname}${window.location.search}#${section}`);
		window.dispatchEvent(new HashChangeEvent('hashchange'));
	};
	const handleSectionTabKeyDown=(event:KeyboardEvent<HTMLButtonElement>)=>{
		const currentIndex=adminSections.findIndex(section=>section.id===activeSection);
		const nextIndex=event.key==='Home'?0:event.key==='End'?adminSections.length-1:event.key==='ArrowRight'?(currentIndex+1)%adminSections.length:event.key==='ArrowLeft'?(currentIndex-1+adminSections.length)%adminSections.length:-1;
		if(nextIndex<0)return;
		event.preventDefault();
		const nextSection=adminSections[nextIndex];
		selectSection(nextSection.id);
		document.getElementById(`admin-tab-${nextSection.id}`)?.focus();
	};
	const selectUser=(email:string)=>{
		setUserSearch(email);
		selectSection('users');
	};

	const hiddenActivityIds=useMemo(()=>new Set(data?.dismissedActivity.map(event=>event.id)||[]),[data?.dismissedActivity]);
	const visibleLiveActivity=data?.recentActivity.filter(event=>!hiddenActivityIds.has(event.id))||[];
	const archivedActivityDays=useMemo(()=>{
		const groups=new Map<string,DashboardActivity[]>();
		for(const event of data?.archivedActivity||[]){
			if(hiddenActivityIds.has(event.id))continue;
			const date=new Date(event.createdAt).toISOString().slice(0,10);
			const day=groups.get(date)||[];
			day.push(event);
			groups.set(date,day);
		}
		return [...groups.entries()];
	},[data?.archivedActivity,hiddenActivityIds]);
	const setActivityVisibility=async(event:DashboardActivity,hidden:boolean)=>{
		setActivityBusyId(event.id);
		setActivityError('');
		try{
			const response=await fetch('/api/admin/dashboard/activity',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({auditLogId:event.id,hidden})});
			const result=await response.json();
			if(!response.ok)throw new Error(result.error||'Unable to update activity visibility.');
			setData(current=>current?{
				...current,
				dismissedActivity:hidden
					?[event,...current.dismissedActivity.filter(item=>item.id!==event.id)]
					:current.dismissedActivity.filter(item=>item.id!==event.id),
			}:current);
		}catch(exception){setActivityError(exception instanceof Error?exception.message:'Unable to update activity visibility.')}
		finally{setActivityBusyId('')}
	};
	const setDashboardActivityVisibility=async(dashboardVisible:boolean)=>{
		if(!data||activityVisibilityBusy||data.showLiveActivity===dashboardVisible)return;
		setActivityVisibilityBusy(true);setActivityError('');
		try{
			const response=await fetch('/api/admin/dashboard/activity',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({dashboardVisible})});
			const result=await response.json();
			if(!response.ok)throw new Error(result.error||'Unable to update dashboard activity visibility.');
			setData(current=>current?{...current,showLiveActivity:dashboardVisible}:current);
		}catch(exception){setActivityError(exception instanceof Error?exception.message:'Unable to update dashboard activity visibility.')}
		finally{setActivityVisibilityBusy(false)}
	};

	const selectedSection=adminSections.find(section=>section.id===activeSection)||adminSections[0];
	return <main className="account-page admin-dashboard-page">
		<header className="admin-dashboard-heading">
			<div><p className="admin-eyebrow">AUREVIA EXCHANGE · CENTRAL ADMINISTRATION</p><h1>Admin Dashboard</h1><p>Live platform operations, reviews, account controls, and system administration.</p></div>
			<div className="admin-dashboard-header-actions">
				<nav className="admin-dashboard-shortcuts" aria-label="Administrator dashboard shortcuts">
					<button type="button" title="Users" aria-label="Users" onClick={()=>selectSection('users')}><UsersRound size={15}/></button>
					<button type="button" title="Deposit review" aria-label="Deposit review" onClick={()=>selectSection('deposits')}><CheckCircle2 size={15}/></button>
					<button type="button" title="Wallet and ledger" aria-label="Wallet and ledger" onClick={()=>selectSection('wallet')}><WalletCards size={15}/></button>
					<button type="button" title="Trading and orders" aria-label="Trading and orders" onClick={()=>selectSection('trading')}><BriefcaseBusiness size={15}/></button>
					<button type="button" title="Markets" aria-label="Markets" onClick={()=>selectSection('markets')}><Activity size={15}/></button>
					<button type="button" title="Settings" aria-label="Settings" onClick={()=>selectSection('settings')}><Settings size={15}/></button>
				</nav>
				<button type="button" className="admin-refresh-button" onClick={()=>void load()} disabled={loading}><RefreshCw size={15} className={loading?'admin-refresh-spinning':''}/>Refresh data</button>
			</div>
		</header>
		<div className="admin-section-tabs" role="tablist" aria-label="Admin dashboard sections">
			{adminSections.map(section=><button key={section.id} id={`admin-tab-${section.id}`} type="button" role="tab" aria-selected={activeSection===section.id} aria-controls={activeSection===section.id?`admin-panel-${section.id}`:undefined} tabIndex={activeSection===section.id?0:-1} onClick={()=>selectSection(section.id)} onKeyDown={handleSectionTabKeyDown}>{section.label}</button>)}
		</div>
		{activeSection==='overview'?<section id="admin-panel-overview" className="admin-dashboard-overview" role="tabpanel" aria-labelledby="admin-tab-overview">
		{data&&<DashboardAssistant data={data}/>}
		{error&&<p className="admin-dashboard-error" role="alert">{error}<button type="button" onClick={()=>void load()}>Retry</button></p>}
		{loading&&!data?<div className="admin-dashboard-loading" role="status"><span className="admin-loading-indicator"/>Loading live platform data…</div>:data&&<>
			<section className="admin-kpi-grid" aria-label="Live platform overview metrics">
				<MetricCard label="Registered users" value={integer.format(data.metrics.users.total)} detail="All customer accounts" icon={UsersRound}/>
				<MetricCard label="Active accounts" value={integer.format(data.metrics.users.active)} detail="Currently active" icon={CheckCircle2}/>
				<MetricCard label="Suspended / frozen" value={integer.format(data.metrics.users.suspended+data.metrics.users.frozen)} detail={`${integer.format(data.metrics.users.suspended)} suspended · ${integer.format(data.metrics.users.frozen)} frozen`} icon={ShieldCheck}/>
				<MetricCard label="New this week" value={integer.format(data.metrics.users.newThisWeek)} detail={`Previous week ${integer.format(data.metrics.users.previousWeek)}`} change={data.metrics.users.previousWeek?((data.metrics.users.newThisWeek-data.metrics.users.previousWeek)/data.metrics.users.previousWeek)*100:null} icon={ArrowUpRight}/>
				<MetricCard label="Pending deposits" value={integer.format(data.queues.pendingDeposits)} detail="Awaiting review" icon={WalletCards}/>
				<MetricCard label="Pending withdrawals" value={integer.format(data.queues.pendingWithdrawals)} detail="In the approval lifecycle" icon={ArrowUpRight}/>
				<MetricCard label="Completed transactions" value={integer.format(data.completedTransactions)} detail="Completed funding and wallet operations" icon={CheckCircle2}/>
			</section>
			<section className="admin-dashboard-main-grid">
				<div className="admin-panel">
					<header className="admin-panel-heading"><div><p className="admin-eyebrow">LIVE SECURITY MONITORING · PAST 24 HOURS</p><h2>Security alerts</h2></div><ShieldCheck size={18} className="admin-panel-icon"/></header>
					<div className="admin-security-summary"><div><b>{integer.format(data.securityAlerts.failedSignIns)}</b><span>Failed sign-ins</span></div><div><b>{integer.format(data.securityAlerts.restrictedAccounts)}</b><span>Restricted accounts</span></div></div>
				</div>
				<div className="admin-panel">
					<header className="admin-panel-heading"><div><p className="admin-eyebrow">CUSTOMER LEDGER · LIVE</p><h2>Wallet balances by mode & currency</h2></div><WalletCards size={18} className="admin-panel-icon"/></header>
					{data.walletBalances.length?<div className="admin-wallet-balance-list">{data.walletBalances.map(row=><div key={`${row.accountMode}-${row.currency}`}><span className={`admin-mode-tag ${row.accountMode.toLowerCase()}`}>{row.accountMode}</span><b>{row.currency}</b><strong>{Number(row.balance).toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2})}</strong></div>)}</div>:<p className="admin-empty-state">No user ledger balances are recorded.</p>}
					<p className="admin-panel-note">Balances are grouped by currency and account mode; values are not converted or combined across currencies.</p>
				</div>
			</section>
			<AdminWorkQueue queues={data.queues} onSelect={selectSection}/>
			<div className="admin-dashboard-main-grid">
				<PlatformChart daily={data.daily}/>
				<div className="admin-dashboard-side-stack">
					<AccountStatus kyc={data.kyc}/>
					<section className="admin-panel" aria-labelledby="admin-account-types-heading">
						<header className="admin-panel-heading"><div><p className="admin-eyebrow">ACCOUNT MODES</p><h2 id="admin-account-types-heading">Account types</h2></div><UsersRound size={18} className="admin-panel-icon"/></header>
						<div className="admin-account-type-list"><div><span className="admin-mode-icon demo"><Activity size={16}/></span><span><b>Demo</b><small>Current account mode</small></span><strong>{integer.format(data.accountTypes.DEMO)}</strong></div><div><span className="admin-mode-icon real"><ShieldCheck size={16}/></span><span><b>Real</b><small>Internal ledger mode</small></span><strong>{integer.format(data.accountTypes.REAL)}</strong></div></div>
						<p className="admin-panel-note">{data.limitations.accountTypesMeaning}</p>
					</section>
				</div>
			</div>
			<section className="admin-quick-actions" aria-labelledby="admin-quick-actions-heading">
				<div><p className="admin-eyebrow">SHORTCUTS</p><h2 id="admin-quick-actions-heading">Quick actions</h2></div>
				<div className="admin-quick-action-list">
					<QuickAction onClick={()=>selectSection('users')} label="Review KYC & users" icon={CheckCircle2}/>
					<QuickAction onClick={()=>selectSection('deposits')} label="Review deposits" icon={WalletCards}/>
					<QuickAction onClick={()=>selectSection('withdrawals')} label="Review withdrawals" icon={ArrowUpRight}/>
					<QuickAction onClick={()=>selectSection('trading')} label="Trading & investments" icon={BriefcaseBusiness}/>
					<QuickAction onClick={()=>selectSection('settings')} label="Cards & services" icon={WalletCards}/>
				</div>
			</section>
			<section className="admin-panel admin-recent-trading" aria-labelledby="admin-recent-trading-heading">
				<header className="admin-panel-heading"><div><p className="admin-eyebrow">RECENT PERSISTED ACTIVITY</p><h2 id="admin-recent-trading-heading">Recent trading activity</h2></div><button type="button" className="admin-panel-link" onClick={()=>selectSection('trading')}>Orders & positions <ArrowRight size={14}/></button></header>
				{data.recentTradingActivity.length?<div className="admin-table-wrap"><table className="admin-dashboard-table"><thead><tr><th>User</th><th>Instrument</th><th>Side / type</th><th>Account</th><th>Status</th><th>Created</th></tr></thead><tbody>{data.recentTradingActivity.map(order=><tr key={order.id}><td>{order.user}</td><td>{order.symbol}</td><td>{order.side} · {order.type} · {Number(order.quantity).toLocaleString()} units</td><td><span className={`admin-mode-tag ${order.accountMode.toLowerCase()}`}>{order.accountMode}</span></td><td>{order.status.replaceAll('_',' ')}</td><td>{new Date(order.createdAt).toLocaleString()}</td></tr>)}</tbody></table></div>:<p className="admin-empty-state">No trading activity has been recorded.</p>}
			</section>
			<div className="admin-dashboard-bottom-grid">
				<section className="admin-panel admin-recent-users" aria-labelledby="admin-recent-users-heading">
					<header className="admin-panel-heading"><div><p className="admin-eyebrow">USER ACCOUNTS</p><h2 id="admin-recent-users-heading">Recent users</h2></div><button type="button" className="admin-panel-link" onClick={()=>selectSection('users')}>All users <ArrowRight size={14}/></button></header>
					<div className="admin-table-wrap"><table className="admin-dashboard-table"><thead><tr><th>User</th><th>Mode</th><th>KYC</th><th>Joined</th><th><span className="sr-only">View user</span></th></tr></thead><tbody>{data.recentUsers.map(user=><tr key={user.id}><td><button type="button" className="admin-user-link" onClick={()=>selectUser(user.email)}><AdminUserPhoto userId={user.id} name={user.name} hasAvatar={user.hasAvatar} compact/><span><b>{user.name||'Unnamed user'}</b><small>{user.email}</small></span></button></td><td><span className={`admin-mode-tag ${user.accountMode.toLowerCase()}`}>{user.accountMode}</span></td><td><span className={`admin-kyc-tag ${user.kycStatus.toLowerCase()}`}>{user.kycStatus.replaceAll('_',' ')}</span></td><td>{new Date(user.createdAt).toLocaleDateString()}</td><td><button type="button" className="admin-row-action" onClick={()=>selectUser(user.email)}>View <ArrowRight size={13}/></button></td></tr>)}</tbody></table></div>
					{data.recentUsers.length===0&&<p className="admin-empty-state">No active users.</p>}
				</section>
				<section className="admin-panel admin-activity-panel" aria-labelledby="admin-activity-heading">
					<header className="admin-panel-heading">
						<div><p className="admin-eyebrow">ADMIN ACTIVITY · PAST 24 HOURS</p><h2 id="admin-activity-heading">Live activity</h2></div>
						<div className="flex flex-wrap items-center gap-2">
							<button type="button" className="btn min-h-10 bg-white/5" aria-controls="admin-live-activity-content" aria-expanded={data.showLiveActivity} disabled={activityVisibilityBusy} onClick={()=>void setDashboardActivityVisibility(!data.showLiveActivity)}>
								{data.showLiveActivity?<EyeOff size={14}/>:<Eye size={14}/>}
								{activityVisibilityBusy?'Saving…':data.showLiveActivity?'Hide activity':'Show activity'}
							</button>
							<button type="button" className="admin-panel-link" onClick={()=>selectSection('audit')}>Audit log <ArrowRight size={14}/></button>
						</div>
					</header>
					{activityError&&<p className="admin-dashboard-error" role="alert">{activityError}</p>}
					<div id="admin-live-activity-content" hidden={!data.showLiveActivity}>
						{visibleLiveActivity.length?<ol className="admin-activity-list">{visibleLiveActivity.map(event=><ActivityRow key={event.id} event={event} reference={new Date(data.generatedAt).getTime()} hidden={false} busy={activityBusyId===event.id} onToggle={setActivityVisibility}/>)}</ol>:<p className="admin-empty-state">No audit activity in the past 24 hours.</p>}
						<details className="admin-activity-hidden">
							<summary>Archived activity · {archivedActivityDays.reduce((count,[,events])=>count+events.length,0)} records by date</summary>
							{archivedActivityDays.length?archivedActivityDays.map(([date,events])=><div className="admin-activity-day" key={date}><h3>{new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined,{dateStyle:'full',timeZone:'UTC'})} · {events.length}</h3><ol className="admin-activity-list">{events.map(event=><ActivityRow key={event.id} event={event} reference={new Date(data.generatedAt).getTime()} hidden={false} busy={activityBusyId===event.id} onToggle={setActivityVisibility}/>)}</ol></div>):<p className="admin-empty-state">No archived activity.</p>}
						</details>
						{data.dismissedActivity.length>0&&<details className="admin-activity-hidden"><summary>Hidden from dashboard · {data.dismissedActivity.length} records</summary><ol className="admin-activity-list">{data.dismissedActivity.map(event=><ActivityRow key={event.id} event={event} reference={new Date(data.generatedAt).getTime()} hidden busy={activityBusyId===event.id} onToggle={setActivityVisibility}/>)}</ol></details>}
						<p className="admin-panel-note">Older activity is archived by date; hiding only removes it from this view, while audit history remains. This dashboard refreshes every minute. Visibility is saved until changed.</p>
					</div>
					{!data.showLiveActivity&&<p className="admin-panel-note">Live activity is hidden. Show it any time; this setting is saved until changed.</p>}
				</section>
			</div>
		</>}
		<footer className="admin-dashboard-footer"><span><i className={health?.ok?'is-online':'is-offline'}/>{health===null?'Checking system health…':health.ok&&health.database==='ok'?'System online · Database responding':'System health unavailable'}</span><span><ShieldCheck size={14}/>Authenticated admin workspace</span><span>{data?`Updated ${new Date(data.generatedAt).toLocaleTimeString()}`:'Live data'}</span></footer>
		</section>:<section id={`admin-panel-${activeSection}`} className="admin-workspace-content" role="tabpanel" aria-labelledby={`admin-tab-${activeSection}`}>
			<AdminSectionHeading title={selectedSection.label} description={selectedSection.description}/>
			{activeSection==='users'&&<><AdminUsersPanel key="users" initialSearch={userSearch}/><AdminWorkspaceDisclosure title="Identity & tier reviews" description="Review submitted identity evidence, verification cases, and account tier decisions."><AdminKycCasesPanel/><AdminTierReviewsPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Approved accounts" description="Inspect approved identity profiles and manage account restrictions."><AdminVerifiedAccountsPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Waitlist" description="Review registration access submissions."><AdminWaitlistPanel/></AdminWorkspaceDisclosure></>}
			{activeSection==='deposits'&&<><AdminPaymentsPanel key="deposit-review" initialType="DEPOSIT"/><AdminWorkspaceDisclosure title="Legacy staged deposit reviews" description="Complete existing staged internal-ledger reviews without changing their approval workflow."><FinancialReviewQueue filter="DEPOSIT"/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Crypto deposits & receiving addresses" description="Manage internal crypto deposit address configuration and review submitted evidence."><AdminCryptoDepositPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Deposit records & receipts" description="Search previous approved, rejected, and pending deposit records."><AdminFundingRecordsPanel title="Deposit history" description="Search internal funding requests and review retained evidence." type="DEPOSIT" initialStatuses=""/><AdminReceiptReviewPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Bank deposit instructions" description="Manage the existing manual bank deposit instructions."><AdminBankDepositInstructionsPanel/></AdminWorkspaceDisclosure></>}
			{activeSection==='withdrawals'&&<><AdminPaymentsPanel key="withdrawal-review" initialType="WITHDRAWAL"/><AdminWorkspaceDisclosure title="Legacy staged withdrawal reviews" description="Complete existing approval and payout confirmation stages."><FinancialReviewQueue filter="WITHDRAWAL"/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Completed withdrawal history" description="Search previous withdrawal decisions and recorded payout references."><AdminFundingRecordsPanel title="Withdrawal history" description="Search internal withdrawal requests and statuses." type="WITHDRAWAL" initialStatuses=""/></AdminWorkspaceDisclosure></>}
			{activeSection==='wallet'&&<><AdminBankPanel/><AdminWorkspaceDisclosure title="Internal wallet credits" description="Use the existing guarded internal wallet-credit workflow."><AdminDirectDepositPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Wallet operations & policies" description="Manage internal payees, transaction policies, schedules, and reconciliation."><AdminWalletOperationsPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Orders & double-entry ledger" description="Inspect persisted order and double-entry ledger records."><AdminOperationsPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Funding settlement history" description="Review settled internal funding records."><AdminFundingRecordsPanel title="Settlements" description="Search settled and reversed funding records." type="DEPOSIT" initialStatuses="COMPLETED,REVERSED"/></AdminWorkspaceDisclosure></>}
			{activeSection==='trading'&&<><AdminOperationsPanel/><AdminPositionsPanel/><AdminInvestmentPanel/><AdminCommunityFinancePanel/></>}
			{activeSection==='demo'&&<><AdminUsersPanel key="demo-users" initialAccountMode="DEMO"/><AdminWorkspaceDisclosure title="DEMO activity management" description="Search and manage individual account activity records."><AdminActivityManagementPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="DEMO trading & orders" description="Inspect persisted DEMO and REAL order history."><AdminOperationsPanel/></AdminWorkspaceDisclosure></>}
			{activeSection==='markets'&&<><AdminMarketsPanel/><AdminWorkspaceDisclosure title="Market data provider health" description="Inspect provider connectivity, data freshness, and internal market feed status."><AdminProvidersPanel/></AdminWorkspaceDisclosure></>}
			{activeSection==='security'&&<><AdminSessionsPanel/><AdminWorkspaceDisclosure title="Account restrictions & deleted items" description="Review restricted accounts and restore deleted accounts through the existing guarded workflows."><AdminDeletedItemsPanel/><AdminVerifiedAccountsPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Identity & verification history" description="Review historical identity records and evidence-retention status."><AdminKycReviewPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Tier review security" description="Inspect account requirements and review history."><AdminTierReviewsPanel/></AdminWorkspaceDisclosure></>}
			{activeSection==='notifications'&&<><AdminNoticesPanel/><AdminNotificationDeliveriesPanel/><AdminBroadcastsPanel/></>}
			{activeSection==='audit'&&<><AdminAuditLogPanel/><AdminWorkspaceDisclosure title="Activity management" description="Search activity records and manage account-visible history."><AdminActivityManagementPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Aurevia AI activity" description="Inspect assistant actions and platform AI service usage."><AureviaAiActivityPanel/></AdminWorkspaceDisclosure></>}
			{activeSection==='settings'&&<><AdminSettingsPanel/><AdminWorkspaceDisclosure title="Provider & command center" description="Inspect integrations and manage existing platform command-center settings."><AdminProvidersPanel/><AdminCommandCenter/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Customer support" description="Review support tickets, attachments, and administrator responses."><AdminSupportPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Cards & tax services" description="Manage card applications and tax service cases through existing internal workflows."><AdminCardsPanel/><AdminTaxServicesPanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Community finance" description="Manage community lending and campaign operations."><AdminCommunityFinancePanel/></AdminWorkspaceDisclosure><AdminWorkspaceDisclosure title="Content & public resources" description="Manage customer stories, news, public links, and story content."><AdminStoriesPanel/><ClientStoriesPanel/><AdminEditorialNewsPanel/><AdminPublicLinksPanel/></AdminWorkspaceDisclosure></>}
		</section>}
	</main>;
}

function AdminWorkQueue({queues,onSelect}:{queues:DashboardData['queues'];onSelect:(section:AdminSectionId)=>void}){
	const items=[
		{label:'Real deposits awaiting review',count:queues.pendingDeposits,section:'deposits' as const,detail:'Review funding evidence'},
		{label:'Real withdrawals in progress',count:queues.pendingWithdrawals,section:'withdrawals' as const,detail:'Approve and complete the withdrawal lifecycle'},
		{label:'Identity cases needing review',count:queues.pendingKycCases,section:'users' as const,detail:'Review first-party KYC submissions'},
		{label:'Tier upgrade requests',count:queues.pendingTierReviews,section:'users' as const,detail:'Review account tier requests'},
		{label:'Support cases needing admin',count:queues.openSupportCases,section:'settings' as const,detail:'Respond to customer support'},
	];
	const total=items.reduce((sum,item)=>sum+item.count,0);
	return <section className="admin-panel admin-work-queue" aria-labelledby="admin-work-queue-heading">
		<header className="admin-panel-heading"><div><p className="admin-eyebrow">ACTION REQUIRED · LIVE QUEUE COUNTS</p><h2 id="admin-work-queue-heading">Admin work queue</h2><p>{total.toLocaleString()} items currently need administrator attention.</p></div><span className="admin-period-label">REFRESHES EVERY MINUTE</span></header>
		<div className="admin-work-queue-list">{items.map(item=><button type="button" onClick={()=>onSelect(item.section)} key={item.label} className="admin-work-queue-item"><span><b>{item.label}</b><small>{item.detail}</small></span><strong aria-label={`${item.count} items`}>{item.count.toLocaleString()}</strong><ArrowRight size={15}/></button>)}</div>
	</section>;
}

function QuickAction({onClick,label,icon:Icon}:{onClick:()=>void;label:string;icon:typeof CheckCircle2}){
	return <button type="button" onClick={onClick} className="admin-quick-action"><Icon size={16}/><span>{label}</span><ArrowRight size={13}/></button>;
}

function AdminWorkspaceDisclosure({title,description,children}:{title:string;description:string;children:React.ReactNode}){
	const [open,setOpen]=useState(false);
	return <details className="admin-workspace-disclosure" open={open} onToggle={event=>setOpen(event.currentTarget.open)}>
		<summary><span><b>{title}</b><small>{description}</small></span><ArrowRight size={15}/></summary>
		{open&&<div className="admin-workspace-disclosure-content">{children}</div>}
	</details>;
}
