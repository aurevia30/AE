import {describe,expect,it,vi} from 'vitest';
import {loadAdminDashboard} from '@/lib/admin-dashboard-client';

describe('admin dashboard client loading',()=>{
	it('loads dashboard data without waiting for the separate health request',async()=>{
		const healthRequest=new Promise<Response>(()=>{});
		const fetcher=vi.fn((input:RequestInfo|URL)=>{
			if(String(input)==='/api/health')return healthRequest;
			return Promise.resolve(Response.json({metrics:{users:{total:1}}}));
		});

		const result=loadAdminDashboard(fetcher,true);

		await expect(result.dashboard).resolves.toEqual({metrics:{users:{total:1}}});
		expect(result.health).toBeInstanceOf(Promise);
	});

	it('reports health as unavailable without failing loaded dashboard data',async()=>{
		const fetcher=vi.fn((input:RequestInfo|URL)=>{
			if(String(input)==='/api/health')return Promise.reject(new Error('network unavailable'));
			return Promise.resolve(Response.json({metrics:{users:{total:1}}}));
		});

		const result=loadAdminDashboard(fetcher,true);

		await expect(result.dashboard).resolves.toEqual({metrics:{users:{total:1}}});
		await expect(result.health).resolves.toEqual({ok:false,database:'unavailable'});
	});

	it('surfaces a dashboard API failure while keeping the health request independent',async()=>{
		const fetcher=vi.fn((input:RequestInfo|URL)=>{
			if(String(input)==='/api/health')return Promise.resolve(Response.json({ok:true,database:'ok'}));
			return Promise.resolve(Response.json({error:'Dashboard data is temporarily unavailable.'},{status:503}));
		});

		const result=loadAdminDashboard(fetcher,true);

		await expect(result.dashboard).rejects.toThrow('Dashboard data is temporarily unavailable.');
	});
});
