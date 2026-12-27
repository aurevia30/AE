import type {ButtonHTMLAttributes,HTMLAttributes,InputHTMLAttributes,ReactNode,SelectHTMLAttributes} from 'react';
import type {LucideIcon} from 'lucide-react';

export function AppButton({className='',children,variant='primary',loading=false,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'|'outline'|'danger';loading?:boolean}){
	return <button className={`aurevia-app-button aurevia-app-button--${variant}${loading?' is-loading':''}${className?` ${className}`:''}`} aria-busy={loading||undefined} disabled={props.disabled||loading} {...props}><span>{children}</span>{loading&&<span className="aurevia-app-button-spinner" aria-hidden="true"/>}</button>;
}

export function IconButton({className='',label,icon:Icon,...props}:ButtonHTMLAttributes<HTMLButtonElement>&{label:string;icon:LucideIcon}){
	return <button type="button" className={`aurevia-icon-button${className?` ${className}`:''}`} aria-label={label} title={label} {...props}><Icon size={18} strokeWidth={1.8}/></button>;
}

export function AppCard({className='',children,...props}:HTMLAttributes<HTMLElement>&{children:ReactNode}){
	return <section className={`aurevia-app-card${className?` ${className}`:''}`} {...props}>{children}</section>;
}

export function StatCard({label,value,detail,icon:Icon,tone='neutral'}:{label:string;value:ReactNode;detail?:ReactNode;icon?:LucideIcon;tone?:'neutral'|'positive'|'negative'|'gold'}){
	return <article className={`aurevia-stat-card aurevia-stat-card--${tone}`}><header><span>{label}</span>{Icon&&<Icon size={17} strokeWidth={1.7}/>}</header><strong>{value}</strong>{detail&&<small>{detail}</small>}</article>;
}

export function StatusBadge({status,tone='neutral'}:{status:ReactNode;tone?:'neutral'|'positive'|'negative'|'warning'|'gold'}){
	return <span className={`aurevia-status-badge aurevia-status-badge--${tone}`}><i aria-hidden="true"/>{status}</span>;
}

export function AppTabs({tabs,value,onChange,label}:{tabs:Array<{id:string;label:string}>;value:string;onChange:(id:string)=>void;label:string}){
	return <div className="aurevia-app-tabs" role="tablist" aria-label={label}>{tabs.map(tab=><button key={tab.id} type="button" role="tab" aria-selected={value===tab.id} onClick={()=>onChange(tab.id)}>{tab.label}</button>)}</div>;
}

export function AppInput({className='',...props}:InputHTMLAttributes<HTMLInputElement>){
	return <input className={`aurevia-app-input${className?` ${className}`:''}`} {...props}/>;
}

export function AppSelect({className='',children,...props}:SelectHTMLAttributes<HTMLSelectElement>&{children:ReactNode}){
	return <select className={`aurevia-app-select${className?` ${className}`:''}`} {...props}>{children}</select>;
}

export function AppToggle({checked,onChange,label}:{checked:boolean;onChange:(checked:boolean)=>void;label:string}){
	return <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`aurevia-app-toggle${checked?' is-on':''}`} onClick={()=>onChange(!checked)}><span/></button>;
}

export function LoadingSkeleton({className='',label='Loading'}:{className?:string;label?:string}){
	return <div className={`aurevia-loading-skeleton${className?` ${className}`:''}`} role="status" aria-label={label}/>;
}

export function EmptyState({title,description,action}:{title:string;description?:string;action?:ReactNode}){
	return <div className="aurevia-app-empty-state" role="status"><h3>{title}</h3>{description&&<p>{description}</p>}{action&&<div>{action}</div>}</div>;
}

export function AppTable({className='',children,...props}:HTMLAttributes<HTMLDivElement>&{children:ReactNode}){
	return <div className={`aurevia-app-table${className?` ${className}`:''}`} {...props}>{children}</div>;
}

export function AppModal({open,title,onClose,children}:{open:boolean;title:string;onClose:()=>void;children:ReactNode}){
	if(!open)return null;
	return <div className="aurevia-app-modal-backdrop" role="presentation" onMouseDown={event=>{if(event.currentTarget===event.target)onClose();}}><section className="aurevia-app-modal" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button type="button" aria-label="Close" onClick={onClose}>&times;</button></header><div>{children}</div></section></div>;
}

export function AppDrawer({open,title,onClose,children}:{open:boolean;title:string;onClose:()=>void;children:ReactNode}){
	if(!open)return null;
	return <><button type="button" className="aurevia-app-drawer-backdrop" aria-label="Close navigation" onClick={onClose}/><aside className="aurevia-app-drawer" role="dialog" aria-modal="true" aria-label={title}><header><h2>{title}</h2><button type="button" aria-label="Close" onClick={onClose}>&times;</button></header><div>{children}</div></aside></>;
}
