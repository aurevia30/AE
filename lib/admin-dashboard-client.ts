export type AdminDashboardHealth={ok:boolean;database:string};
type DashboardFetcher=(input:RequestInfo|URL,init?:RequestInit)=>Promise<Response>;

const unavailableHealth:AdminDashboardHealth={ok:false,database:'unavailable'};

export function loadAdminDashboard(
	fetcher:DashboardFetcher,
	includeHealth:boolean,
):{dashboard:Promise<unknown>;health:Promise<AdminDashboardHealth>|null}{
	const health=includeHealth
		?fetcher('/api/health',{cache:'no-store'})
			.then(async response=>{
				if(!response.ok)return unavailableHealth;
				const result:unknown=await response.json();
				if(!result||typeof result!=='object'||!('ok'in result)||typeof result.ok!=='boolean'||!('database'in result)||typeof result.database!=='string')return unavailableHealth;
				return {ok:result.ok,database:result.database};
			})
			.catch(()=>unavailableHealth)
		:null;

	const dashboard=fetcher('/api/admin/dashboard',{cache:'no-store'}).then(async response=>{
		const result:unknown=await response.json();
		if(!response.ok){
			const message=result&&typeof result==='object'&&'error'in result&&typeof result.error==='string'
				?result.error
				:'Unable to load dashboard data.';
			throw new Error(message);
		}
		return result;
	});
	return {dashboard,health};
}
