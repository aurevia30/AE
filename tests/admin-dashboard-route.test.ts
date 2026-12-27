import {beforeEach,describe,expect,it,vi} from 'vitest';
import {Prisma} from '@prisma/client';

const mocks=vi.hoisted(()=>({
	requireAdmin:vi.fn(),
	userCount:vi.fn(),
	userGroupBy:vi.fn(),
	userFindMany:vi.fn(),
	fundingAggregate:vi.fn(),
	fundingCount:vi.fn(),
	fundingFindMany:vi.fn(),
	investmentAggregate:vi.fn(),
	kycCount:vi.fn(),
	tierCount:vi.fn(),
	supportCount:vi.fn(),
	settingFindUnique:vi.fn(),
	auditFindMany:vi.fn(),
	auditCount:vi.fn(),
	dismissalFindMany:vi.fn(),
	orderCount:vi.fn(),
	orderFindMany:vi.fn(),
	walletOperationCount:vi.fn(),
	queryRaw:vi.fn(),
}));

vi.mock('@/lib/auth',()=>({requireAdmin:mocks.requireAdmin}));
vi.mock('@/lib/db',()=>({db:{
	user:{count:mocks.userCount,groupBy:mocks.userGroupBy,findMany:mocks.userFindMany},
	fundingRequest:{aggregate:mocks.fundingAggregate,count:mocks.fundingCount,findMany:mocks.fundingFindMany},
	investmentRequest:{aggregate:mocks.investmentAggregate},
	kycVerification:{count:mocks.kycCount},
	tierUpgradeRequest:{count:mocks.tierCount},
	supportConversation:{count:mocks.supportCount},
	systemSetting:{findUnique:mocks.settingFindUnique},
	auditLog:{findMany:mocks.auditFindMany,count:mocks.auditCount},
	adminDashboardActivityDismissal:{findMany:mocks.dismissalFindMany},
	order:{count:mocks.orderCount,findMany:mocks.orderFindMany},
	walletOperation:{count:mocks.walletOperationCount},
	$queryRaw:mocks.queryRaw,
}}));

import {GET} from '@/app/api/admin/dashboard/route';

beforeEach(()=>{
	vi.clearAllMocks();
	mocks.requireAdmin.mockResolvedValue({id:'admin-1'});
	mocks.userCount.mockResolvedValueOnce(125).mockResolvedValueOnce(98).mockResolvedValueOnce(8).mockResolvedValueOnce(6).mockResolvedValueOnce(0);
	mocks.userGroupBy.mockResolvedValue([]);
	mocks.userFindMany.mockResolvedValue([]);
	mocks.fundingAggregate.mockResolvedValue({_sum:{amount:null}});
	mocks.fundingCount.mockResolvedValue(0);
	mocks.fundingFindMany.mockResolvedValue([]);
	mocks.investmentAggregate.mockResolvedValue({_sum:{amount:null}});
	mocks.kycCount.mockResolvedValue(0);
	mocks.tierCount.mockResolvedValue(0);
	mocks.supportCount.mockResolvedValue(0);
	mocks.settingFindUnique.mockResolvedValue({value:'true'});
	mocks.auditFindMany.mockResolvedValue([]);
	mocks.auditCount.mockResolvedValue(0);
	mocks.dismissalFindMany.mockResolvedValue([]);
	mocks.orderCount.mockResolvedValue(7);
	mocks.orderFindMany.mockResolvedValue([]);
	mocks.walletOperationCount.mockResolvedValue(0);
	mocks.queryRaw.mockImplementation((query:{sql:string})=>Promise.resolve(
		query.sql.includes('user_accounts')?[{balance:new Prisma.Decimal('1200.50')}]:[],
	));
});

describe('admin dashboard overview metrics',()=>{
	it('returns live account, wallet, funding queue, and order figures',async()=>{
		const response=await GET();
		const result=await response.json();

		expect(response.status).toBe(200);
		expect(result.metrics.users).toMatchObject({total:125,active:98});
		expect(result.metrics.wallets.realUsdBalance).toBe('1200.50');
		expect(result.metrics.trading.ordersLast7Days).toBe(7);
		expect(result.queues).toMatchObject({pendingDeposits:0,pendingWithdrawals:0});
		const walletQuery=mocks.queryRaw.mock.calls.find(([query])=>query.sql.includes('user_accounts'))?.[0].sql;
		expect(walletQuery).toContain(`"accountMode" = 'REAL'`);
		expect(walletQuery).toContain(`"currency" = 'USD'`);
		expect(walletQuery).toContain(`"code" LIKE 'USER:%'`);
	});

	it('does not query dashboard data without administrator authorization',async()=>{
		mocks.requireAdmin.mockRejectedValue(new Error('FORBIDDEN'));

		const response=await GET();

		expect(response.status).toBe(403);
		expect(mocks.queryRaw).not.toHaveBeenCalled();
		expect(mocks.orderCount).not.toHaveBeenCalled();
	});

	it('keeps unrelated dashboard metrics available when the optional wallet-operation table is missing',async()=>{
		mocks.walletOperationCount.mockRejectedValue(Object.assign(new Error('table missing'),{code:'P2021'}));

		const response=await GET();
		const result=await response.json();

		expect(response.status).toBe(200);
		expect(result.completedTransactions).toBeNull();
		expect(result.walletOperationDataAvailable).toBe(false);
		expect(result.metrics.users).toMatchObject({total:125,active:98});
	});
});
