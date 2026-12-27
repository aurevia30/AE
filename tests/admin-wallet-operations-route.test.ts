import {beforeEach,describe,expect,it,vi} from 'vitest';

const mocks=vi.hoisted(()=>({
	requireAdmin:vi.fn(),
	walletOperationCount:vi.fn(),
	walletOperationFindMany:vi.fn(),
	walletOperationGroupBy:vi.fn(),
}));

vi.mock('@/lib/auth',()=>({
	requireAdmin:mocks.requireAdmin,
	authFailureStatus:(error:unknown)=>error instanceof Error
		?(error.message==='UNAUTHORIZED'?401:error.message==='FORBIDDEN'?403:null)
		:null,
}));
vi.mock('@/lib/db',()=>({db:{walletOperation:{
	count:mocks.walletOperationCount,
	findMany:mocks.walletOperationFindMany,
	groupBy:mocks.walletOperationGroupBy,
}}}));
vi.mock('@/lib/platform-bank',()=>({assertActiveBankAdmin:vi.fn()}));
vi.mock('@/lib/wallet-operations',()=>({
	refundWalletOperation:vi.fn(),
	WalletOperationError:class extends Error{},
}));

import {GET} from '@/app/api/admin/wallet/operations/route';

beforeEach(()=>{
	vi.clearAllMocks();
	mocks.requireAdmin.mockResolvedValue({id:'admin-1'});
	mocks.walletOperationCount.mockResolvedValue(0);
	mocks.walletOperationFindMany.mockResolvedValue([]);
	mocks.walletOperationGroupBy.mockResolvedValue([]);
});

describe('admin wallet-operation report',()=>{
	it('preserves authorization failures',async()=>{
		mocks.requireAdmin.mockRejectedValue(new Error('FORBIDDEN'));

		const response=await GET(new Request('https://aurevia.test/api/admin/wallet/operations'));

		expect(response.status).toBe(403);
		expect(mocks.walletOperationCount).not.toHaveBeenCalled();
	});

	it('returns a service error when the required wallet-operation table is missing',async()=>{
		mocks.walletOperationCount.mockRejectedValue(Object.assign(new Error('table missing'),{code:'P2021'}));
		const consoleError=vi.spyOn(console,'error').mockImplementation(()=>undefined);

		try{
			const response=await GET(new Request('https://aurevia.test/api/admin/wallet/operations'));
			expect(response.status).toBe(503);
			expect(await response.json()).toMatchObject({error:'Wallet operation data is unavailable until the database migration is applied.'});
			expect(consoleError).not.toHaveBeenCalled();
		}finally{
			consoleError.mockRestore();
		}
	});
});
