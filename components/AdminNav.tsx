'use client';

import {type FormEvent,useCallback,useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {signOut,useSession} from 'next-auth/react';
import {usePathname,useRouter} from 'next/navigation';
import {Activity,ArrowLeft,ArrowRight,Bell,BriefcaseBusiness,Building2,LayoutDashboard,LogOut,Menu,ReceiptText,Search,Settings2,ShieldCheck,SlidersHorizontal,UsersRound,WalletCards,X} from 'lucide-react';
import AureviaIcon from '@/components/AureviaIcon';
import ProfileAvatar from '@/components/ProfileAvatar';
import ThemeToggle from '@/components/ThemeToggle';
import GlobalMarketTicker from '@/components/GlobalMarketTicker';
import {removeCurrentBrowserPushSubscription} from '@/lib/push-browser';

const groups=[
	{title:'Admin dashboard',links:[
		{href:'/admin#overview',label:'Overview',icon:LayoutDashboard},
		{href:'/admin#users',label:'User Management',icon:UsersRound},
		{href:'/admin#deposits',label:'Deposit Review',icon:ReceiptText},
		{href:'/admin#withdrawals',label:'Withdrawal Review',icon:ReceiptText},
		{href:'/admin#wallet',label:'Wallet & Ledger Management',icon:WalletCards},
		{href:'/admin#trading',label:'Trading & Orders',icon:BriefcaseBusiness},
		{href:'/admin#demo',label:'DEMO / REMOTE Management',icon:Building2},
		{href:'/admin#markets',label:'Market Management',icon:Settings2},
		{href:'/admin#security',label:'Security & Access Control',icon:ShieldCheck},
		{href:'/admin#notifications',label:'Notifications',icon:Bell},
		{href:'/admin#audit',label:'Audit Logs',icon:Activity},
		{href:'/admin#settings',label:'Platform Settings',icon:SlidersHorizontal},
	]},
	{title:'Account review',links:[
		{href:'/admin/users',label:'Users',icon:UsersRound},
		{href:'/admin/reviews',label:'Financial reviews',icon:ReceiptText},
		{href:'/admin/kyc',label:'Identity verification',icon:ShieldCheck},
		{href:'/admin/verified-accounts',label:'Verified accounts',icon:ShieldCheck},
		{href:'/admin/tiers',label:'Tier reviews',icon:UsersRound},
		{href:'/admin/waitlist',label:'Waitlist',icon:UsersRound},
		{href:'/admin/sessions',label:'Sessions',icon:ShieldCheck},
	]},
	{title:'Finance & operations',links:[
		{href:'/admin/payments',label:'Payments',icon:WalletCards},
		{href:'/admin/approved-deposits',label:'Approved deposits',icon:ReceiptText},
		{href:'/admin/approved-withdrawals',label:'Approved withdrawals',icon:ReceiptText},
		{href:'/admin/settlements',label:'Settlements',icon:WalletCards},
		{href:'/admin/wallet',label:'Wallet',icon:WalletCards},
		{href:'/admin/bank',label:'Platform bank',icon:Building2},
		{href:'/admin/crypto-deposits',label:'Crypto deposits',icon:WalletCards},
		{href:'/admin/receipts',label:'Receipts',icon:ReceiptText},
		{href:'/admin/operations',label:'Orders & ledger',icon:BriefcaseBusiness},
		{href:'/admin/positions',label:'Positions',icon:BriefcaseBusiness},
		{href:'/admin/investments',label:'Investments',icon:BriefcaseBusiness},
		{href:'/admin/community',label:'Community finance',icon:Building2},
		{href:'/admin/cards',label:'Cards',icon:WalletCards},
		{href:'/admin/tax-services',label:'Tax services',icon:ReceiptText},
	]},
	{title:'Platform & content',links:[
		{href:'/admin/markets',label:'Markets',icon:Settings2},
		{href:'/admin/providers',label:'Providers',icon:Building2},
		{href:'/admin/command-center',label:'Command center',icon:SlidersHorizontal},
		{href:'/admin/settings',label:'Settings',icon:Settings2},
		{href:'/admin/assistant',label:'AI activity',icon:Activity},
		{href:'/admin/notices',label:'Notices',icon:Bell},
		{href:'/admin/broadcasts',label:'Broadcasts',icon:Bell},
		{href:'/admin/support',label:'Support',icon:UsersRound},
		{href:'/admin/content',label:'Content',icon:LayoutDashboard},
		{href:'/admin/news-feed',label:'News feed',icon:LayoutDashboard},
		{href:'/admin/stories',label:'Stories',icon:LayoutDashboard},
	]},
	{title:'Records & activity',links:[
		{href:'/admin/audit-logs',label:'Audit logs',icon:Activity},
		{href:'/admin/activity',label:'Activity management',icon:Activity},
		{href:'/admin/deleted-items',label:'Deleted items',icon:ReceiptText},
	]},
];

export default function AdminNav(){
	const {data,status}=useSession();
	const pathname=usePathname();
	const router=useRouter();
	const [open,setOpen]=useState(false);
	const [loggingOut,setLoggingOut]=useState(false);
	const [search,setSearch]=useState('');
	const [searchOpen,setSearchOpen]=useState(false);
	const [currentHash,setCurrentHash]=useState('overview');
	const [now,setNow]=useState<Date|null>(null);
	const [hasUnreadActivity,setHasUnreadActivity]=useState(false);
	const latestActivityRef=useRef<string|null>(null);
	const isAdmin=status==='authenticated'&&data?.user?.role==='ADMIN';
	const matchingDestinations=search.trim()?groups.flatMap(group=>group.links
		.filter(link=>`${link.label} ${group.title}`.toLowerCase().includes(search.trim().toLowerCase()))
		.map(link=>({...link,group:group.title}))).slice(0,6):[];
	const close=()=>setOpen(false);
	const title=groups.flatMap(group=>group.links).find(link=>{
		const [path,hash]=link.href.split('#');
		return pathname===path&&(path!=='/admin'||currentHash===(hash||'overview'));
	})?.label||'Admin workspace';
	const goBack=useCallback(()=>{
		if(window.history.length>1)router.back();
		else if(pathname!=='/admin')router.push('/admin');
	},[pathname,router]);

	useEffect(()=>{setOpen(false)},[pathname]);
	useEffect(()=>{
		const updateHash=()=>setCurrentHash(window.location.hash.slice(1)||'overview');
		updateHash();
		window.addEventListener('hashchange',updateHash);
		return()=>window.removeEventListener('hashchange',updateHash);
	},[pathname]);
	useEffect(()=>{
		const update=()=>setNow(new Date());
		update();
		const timer=window.setInterval(update,60_000);
		return ()=>window.clearInterval(timer);
	},[]);
	useEffect(()=>{
		if(!isAdmin||!data?.user?.id)return;
		const storageKey=`aurevia-admin-activity-seen:${data.user.id}`;
		let active=true;
		async function refreshActivity(){
			try{
				const response=await fetch('/api/admin/activity/unread',{cache:'no-store'});
				const result=await response.json();
				if(!response.ok)throw new Error(result.error||'Unable to check new admin activity.');
				if(!active)return;
				const latest=typeof result.latestActivityAt==='string'?result.latestActivityAt:null;
				latestActivityRef.current=latest;
				if(pathname==='/admin/audit-logs'||(pathname==='/admin'&&currentHash==='audit')){
					if(latest)localStorage.setItem(storageKey,latest);
					setHasUnreadActivity(false);
					return;
				}
				const seen=localStorage.getItem(storageKey);
				setHasUnreadActivity(Boolean(latest&&(!seen||latest>seen)));
			}catch(error){
				if(active)console.error('Admin activity notification status unavailable.',error instanceof Error?error.name:'UnknownError');
			}
		}
		void refreshActivity();
		const timer=window.setInterval(()=>void refreshActivity(),30_000);
		const onStorage=(event:StorageEvent)=>{if(event.key===storageKey&&event.newValue)setHasUnreadActivity(Boolean(latestActivityRef.current&&latestActivityRef.current>event.newValue))};
		window.addEventListener('storage',onStorage);
		return()=>{active=false;window.clearInterval(timer);window.removeEventListener('storage',onStorage)};
	},[currentHash,data?.user?.id,isAdmin,pathname]);
	useEffect(()=>{
		function handleBackShortcut(event:KeyboardEvent){
			const target=event.target;
			const editing=target instanceof HTMLElement&&(target.isContentEditable||target.matches('input,textarea,select,[role="textbox"]'));
			if(editing)return;
			if((event.altKey&&event.key==='ArrowLeft')||event.key==='Backspace'){
				event.preventDefault();
				goBack();
			}
		}
		window.addEventListener('keydown',handleBackShortcut);
		return ()=>window.removeEventListener('keydown',handleBackShortcut);
	},[goBack]);

	function submitSearch(event:FormEvent<HTMLFormElement>){
		event.preventDefault();
		const query=search.trim();
		if(!query)return;
		if(matchingDestinations[0]){
			router.push(matchingDestinations[0].href);
			setSearch('');
			setSearchOpen(false);
			return;
		}
		router.push(`/admin?search=${encodeURIComponent(query)}#users`);
		setSearchOpen(false);
	}

	function openDestination(href:string){
		router.push(href);
		setSearch('');
		setSearchOpen(false);
	}

	async function logout(){
		if(loggingOut)return;
		setLoggingOut(true);
		try{await removeCurrentBrowserPushSubscription()}
		catch(error){console.warn('Unable to remove the browser push subscription during admin logout.',{errorName:error instanceof Error?error.name:'UnknownError'})}
		try{await signOut({callbackUrl:'/admin/login'})}
		catch(error){setLoggingOut(false);console.error('Administrator sign-out failed.',{errorName:error instanceof Error?error.name:'UnknownError'})}
	}

	return <div className="admin-shell-chrome admin-scope">
		{open&&<button type="button" className="admin-sidebar-backdrop" aria-label="Close admin navigation" onClick={close}/>}
		<aside className={`admin-sidebar ${open?'is-open':''}`}>
			<Link href="/" className="admin-brand" onClick={close}>
				<span className="admin-brand-mark"><Image src="/aurevia-logo.png" alt="" width={34} height={34}/></span>
				<span className="admin-brand-type"><b>AUREVIA</b><small>ADMIN</small></span>
			</Link>
			<nav id="admin-navigation" aria-label="Administrator navigation" className="admin-sidebar-navigation">
				{status==='loading'?<p className="admin-nav-loading" role="status">Restoring administrator session…</p>:isAdmin?<div className="admin-command-groups">{groups.map(group=><section className="admin-command-group" key={group.title} aria-label={group.title}>
					<h2>{group.title}</h2>
					{group.links.map(({href,label,icon:Icon})=>{
						const [path,hash]=href.split('#');
						const isActive=pathname===path&&(path!=='/admin'||currentHash===(hash||'overview'));
						return <Link key={href} href={href} title={label} onClick={close} aria-current={isActive?'page':undefined}><AureviaIcon icon={Icon} size={16}/><span>{label}</span>{href==='/admin#audit'&&hasUnreadActivity&&<span className="admin-unread-dot" aria-label="New admin activity"/>}</Link>;
					})}
				</section>)}</div>:<p className="admin-nav-loading">Administrator access required</p>}
			</nav>
			<div className="admin-sidebar-footer">
				<ProfileAvatar className="admin-profile-avatar" size={34} alt="Administrator profile picture"/>
				<span className="admin-profile-copy"><b>{data?.user?.name||'Administrator'}</b><small>ADMINISTRATOR</small></span>
				<div className="admin-theme-preference"><span>Appearance</span><ThemeToggle/></div>
				<button type="button" className="admin-sidebar-logout" disabled={!isAdmin||loggingOut} onClick={()=>void logout()} aria-label="Sign out" title="Sign out"><LogOut size={16}/></button>
			</div>
		</aside>
		<header className="admin-topbar">
			<button className="admin-menu-button" type="button" aria-label={open?'Close admin menu':'Open admin menu'} aria-expanded={open} aria-controls="admin-navigation" onClick={()=>setOpen(value=>!value)}>{open?<X size={19}/>:<Menu size={19}/>}</button>
			<button type="button" className="admin-back-button" onClick={goBack} aria-label="Go back" title="Go back · Alt+Left"><ArrowLeft size={16}/><span>Back</span></button>
			<div className="admin-topbar-heading"><span>ADMINISTRATION</span><b>{title}</b></div>
			<form className="admin-global-search" role="search" onSubmit={submitSearch}>
				<Search size={16} aria-hidden="true"/>
				<input aria-label="Search admin pages or users" autoComplete="off" placeholder="Search admin pages or users" value={search} onFocus={()=>setSearchOpen(true)} onBlur={()=>setSearchOpen(false)} onChange={event=>setSearch(event.target.value)}/>
				<button type="submit">Search</button>
				{searchOpen&&search.trim()&&<div className="admin-search-results" role="region" aria-label="Administrator search results">
					{matchingDestinations.length>0?<section aria-label="Admin pages"><h2>Admin pages</h2>{matchingDestinations.map(item=><button type="button" key={item.href} onMouseDown={event=>event.preventDefault()} onClick={()=>openDestination(item.href)}><span><b>{item.label}</b><small>{item.group}</small></span><ArrowRight size={13}/></button>)}</section>:<p>No admin pages match. Press Enter to search users by name, email, or ID.</p>}
				</div>}
			</form>
			<div className="admin-topbar-meta">
				<time className="admin-clock" dateTime={now?.toISOString()}>{now?now.toLocaleString(undefined,{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'—'}</time>
				<ThemeToggle/>
				<Link href="/admin#audit" className="admin-topbar-icon" aria-label={hasUnreadActivity?'View notifications and audit activity, new activity':'View notifications and audit activity'} title="Notifications & audit"><Bell size={17}/>{hasUnreadActivity&&<span className="admin-unread-dot" aria-label="New admin activity"/>}</Link>
				<details className="admin-account-menu">
					<summary className="admin-topbar-profile"><ProfileAvatar className="admin-profile-avatar" size={30} alt=""/><span><b>{data?.user?.name||'Administrator'}</b><small>ADMIN</small></span></summary>
					<div className="admin-account-menu-panel"><Link href="/admin#settings">Account settings</Link><button type="button" disabled={!isAdmin||loggingOut} onClick={()=>void logout()}><LogOut size={14}/>{loggingOut?'Signing out…':'Sign out'}</button></div>
				</details>
			</div>
		</header>
		<GlobalMarketTicker/>
	</div>;
}
