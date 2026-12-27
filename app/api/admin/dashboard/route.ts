import {NextResponse} from 'next/server';
import {AccountMode,FundingStatus,FundingType,InvestmentStatus,KycStatus,KycVerificationStatus,Prisma,SupportStatus,TierUpgradeStatus,UserStatus} from '@prisma/client';
import {requireAdmin} from '@/lib/auth';
import {db} from '@/lib/db';
import {ADMIN_DASHBOARD_ACTIVITY_VISIBLE_SETTING} from '@/lib/admin-dashboard-settings';

export const dynamic='force-dynamic';

const activeUsersWhere={role:'USER' as const,status:{notIn:[UserStatus.CLOSED,UserStatus.DELETED]}};
const approvedDepositStatuses=[FundingStatus.APPROVED,FundingStatus.COMPLETED];
const settledWithdrawalStatuses=[FundingStatus.COMPLETED];
const includedInvestmentStatuses=[InvestmentStatus.ACTIVE,InvestmentStatus.PAUSED,InvestmentStatus.COMPLETED,InvestmentStatus.SETTLED];
const activeKycStatuses=[KycStatus.PENDING,KycStatus.APPROVED,KycStatus.REJECTED,KycStatus.NEEDS_CHANGES];

type DailyFundingRow={day:Date;type:FundingType;amount:Prisma.Decimal};
type WalletBalanceRow={accountMode:AccountMode;currency:string;balance:Prisma.Decimal};

function dayKey(date:Date){
	return date.toISOString().slice(0,10);
}

function percentChange(current:number,previous:number){
	return previous>0?Math.round(((current-previous)/previous)*100):null;
}

function isMissingWalletOperationTable(error:unknown){
	return error!==null&&typeof error==='object'&&'code'in error&&String(error.code)==='P2021';
}

export async function GET(){
	try{
		await requireAdmin();
		const now=new Date();
		const today=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()));
		const tomorrow=new Date(today);
		tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
		const seriesStart=new Date(today);
		seriesStart.setUTCDate(seriesStart.getUTCDate()-13);
		const currentWeekStart=new Date(today);
		currentWeekStart.setUTCDate(currentWeekStart.getUTCDate()-6);
		const previousWeekEnd=currentWeekStart;
		const previousWeekStart=new Date(previousWeekEnd);
		previousWeekStart.setUTCDate(previousWeekStart.getUTCDate()-7);
		const activityCutoff=new Date(now.getTime()-24*60*60*1000);

		const depositsWhere={
			type:FundingType.DEPOSIT,
			accountMode:AccountMode.REAL,
			currency:'USD',
			status:{in:approvedDepositStatuses},
		};
		const withdrawalsWhere={
			type:FundingType.WITHDRAWAL,
			accountMode:AccountMode.REAL,
			currency:'USD',
			status:{in:settledWithdrawalStatuses},
		};
		const investmentsWhere={
			accountMode:AccountMode.REAL,
			status:{in:includedInvestmentStatuses},
		};

		const [
			totalUsers,activeUsers,newUsersCurrent,newUsersPrevious,
			kycGroups,accountModeGroups,userStatusGroups,
			depositsTotal,withdrawalsTotal,investmentsTotal,
			investmentsCurrent,investmentsPrevious,
			fundingDays,recentUsers,recentActivity,archivedActivity,dismissedActivity,
			pendingDeposits,pendingWithdrawals,pendingKycCases,pendingTierReviews,openSupportCases,activityVisibility,
			walletBalances,completedFundingTransactions,walletOperationMetric,recentTradingActivity,failedLoginEvents,restrictedAccounts,
			realUsdWalletBalance,tradingOrders,
		]=await Promise.all([
			db.user.count({where:{role:'USER'}}),
			db.user.count({where:{role:'USER',status:UserStatus.ACTIVE}}),
			db.user.count({where:{...activeUsersWhere,createdAt:{gte:currentWeekStart,lt:tomorrow}}}),
			db.user.count({where:{...activeUsersWhere,createdAt:{gte:previousWeekStart,lt:previousWeekEnd}}}),
			db.user.groupBy({by:['kycStatus'],where:{...activeUsersWhere,kycStatus:{in:activeKycStatuses}},_count:{_all:true}}),
			db.user.groupBy({by:['accountMode'],where:activeUsersWhere,_count:{_all:true}}),
			db.user.groupBy({by:['status'],where:{role:'USER'},_count:{_all:true}}),
			db.fundingRequest.aggregate({where:depositsWhere,_sum:{amount:true}}),
			db.fundingRequest.aggregate({where:withdrawalsWhere,_sum:{amount:true}}),
			db.investmentRequest.aggregate({where:investmentsWhere,_sum:{amount:true}}),
			db.investmentRequest.aggregate({where:{...investmentsWhere,activatedAt:{gte:currentWeekStart,lt:tomorrow}},_sum:{amount:true}}),
			db.investmentRequest.aggregate({where:{...investmentsWhere,activatedAt:{gte:previousWeekStart,lt:previousWeekEnd}},_sum:{amount:true}}),
			db.$queryRaw<DailyFundingRow[]>(Prisma.sql`
				SELECT date_trunc('day', event_at) AS day, type, SUM(amount) AS amount
				FROM (
					SELECT "type", "amount",
						CASE WHEN "type" = 'WITHDRAWAL'
							THEN COALESCE("settledAt", "reviewedAt")
							ELSE COALESCE("reviewedAt", "createdAt")
						END AS event_at
					FROM "FundingRequest"
					WHERE "accountMode" = 'REAL'
						AND "currency" = 'USD'
						AND (
							("type" = 'DEPOSIT' AND "status" IN ('APPROVED', 'COMPLETED'))
							OR ("type" = 'WITHDRAWAL' AND "status" = 'COMPLETED')
						)
				) AS approved_funding
				WHERE event_at >= ${seriesStart} AND event_at < ${tomorrow}
				GROUP BY date_trunc('day', event_at), type
				ORDER BY day ASC
			`),
			db.user.findMany({
				where:activeUsersWhere,
				select:{id:true,name:true,email:true,accountMode:true,kycStatus:true,status:true,createdAt:true,avatarKey:true},
				orderBy:{createdAt:'desc'},
				take:8,
			}),
			db.auditLog.findMany({
				where:{createdAt:{gte:activityCutoff}},
				select:{id:true,action:true,entity:true,createdAt:true,actor:{select:{name:true}}},
				orderBy:{createdAt:'desc'},
				take:100,
			}),
			db.auditLog.findMany({
				where:{createdAt:{lt:activityCutoff}},
				select:{id:true,action:true,entity:true,createdAt:true,actor:{select:{name:true}}},
				orderBy:{createdAt:'desc'},
				take:500,
			}),
			db.adminDashboardActivityDismissal.findMany({
				where:{restoredAt:null},
				select:{
					auditLog:{select:{id:true,action:true,entity:true,createdAt:true,actor:{select:{name:true}}}},
				},
				orderBy:{hiddenAt:'desc'},
			}),
			db.fundingRequest.count({where:{accountMode:AccountMode.REAL,type:FundingType.DEPOSIT,status:{in:[FundingStatus.PENDING,FundingStatus.PENDING_REVIEW]}}}),
			db.fundingRequest.count({where:{accountMode:AccountMode.REAL,type:FundingType.WITHDRAWAL,status:{in:[FundingStatus.PENDING,FundingStatus.PENDING_REVIEW,FundingStatus.APPROVED,FundingStatus.PROCESSING]}}}),
			db.kycVerification.count({where:{status:{in:[KycVerificationStatus.SUBMITTED,KycVerificationStatus.PENDING_REVIEW,KycVerificationStatus.NEEDS_REVIEW,KycVerificationStatus.RESUBMISSION_REQUIRED]}}}),
			db.tierUpgradeRequest.count({where:{status:TierUpgradeStatus.PENDING_REVIEW}}),
			db.supportConversation.count({where:{status:{in:[SupportStatus.OPEN,SupportStatus.IN_REVIEW,SupportStatus.AWAITING_ADMIN]}}}),
			db.systemSetting.findUnique({where:{key:ADMIN_DASHBOARD_ACTIVITY_VISIBLE_SETTING},select:{value:true}}),
			db.$queryRaw<WalletBalanceRow[]>(Prisma.sql`
				SELECT account."accountMode" AS "accountMode", account."currency" AS "currency",
					COALESCE(SUM(account."startingBalance" + COALESCE(balance."amount", 0)), 0) AS "balance"
				FROM "LedgerAccount" AS account
				LEFT JOIN (
					SELECT entry."accountId",
						SUM(CASE WHEN entry."type" = 'CREDIT' THEN entry."amount" ELSE -entry."amount" END) AS "amount"
					FROM "LedgerEntry" AS entry
					GROUP BY entry."accountId"
				) AS balance ON balance."accountId" = account."id"
				WHERE account."userId" IS NOT NULL
				GROUP BY account."accountMode", account."currency"
				ORDER BY account."accountMode", account."currency"
			`),
			db.fundingRequest.count({where:{status:FundingStatus.COMPLETED}}),
			db.walletOperation.count({where:{status:'COMPLETED'}}).then(count=>({available:true as const,count})).catch(error=>{
				if(!isMissingWalletOperationTable(error))throw error;
				console.warn('Admin dashboard wallet-operation metric unavailable because its database table is missing.',{errorCode:'P2021'});
				return {available:false as const,count:null};
			}),
			db.order.findMany({
				select:{id:true,side:true,type:true,status:true,accountMode:true,quantity:true,createdAt:true,user:{select:{name:true,email:true}},instrument:{select:{symbol:true}}},
				orderBy:{createdAt:'desc'},
				take:8,
			}),
			db.auditLog.count({where:{action:'LOGIN_FAILED',createdAt:{gte:activityCutoff}}}),
			db.user.count({where:{role:'USER',accountRestricted:true,status:{notIn:[UserStatus.CLOSED,UserStatus.DELETED]}}}),
			db.$queryRaw<Array<{balance:Prisma.Decimal}>>(Prisma.sql`
				WITH user_accounts AS (
					SELECT "id", "startingBalance"
					FROM "LedgerAccount"
					WHERE "userId" IS NOT NULL
						AND "accountMode" = 'REAL'
						AND "currency" = 'USD'
						AND "code" LIKE 'USER:%'
				), ledger_balances AS (
					SELECT entry."accountId",
						SUM(CASE WHEN entry."type" = 'CREDIT' THEN entry."amount" ELSE -entry."amount" END) AS balance
					FROM "LedgerEntry" AS entry
					INNER JOIN user_accounts AS account ON account."id" = entry."accountId"
					GROUP BY entry."accountId"
				)
				SELECT COALESCE(SUM(account."startingBalance" + COALESCE(ledger.balance, 0)), 0) AS balance
				FROM user_accounts AS account
				LEFT JOIN ledger_balances AS ledger ON ledger."accountId" = account."id"
			`),
			db.order.count({where:{createdAt:{gte:currentWeekStart,lt:tomorrow}}}),
		]);

		const kyc={verified:0,pending:0,rejected:0};
		for(const row of kycGroups){
			if(row.kycStatus===KycStatus.APPROVED)kyc.verified=row._count._all;
			else if(row.kycStatus===KycStatus.REJECTED)kyc.rejected=row._count._all;
			else kyc.pending+=row._count._all;
		}
		const accountTypes={DEMO:0,REAL:0};
		for(const row of accountModeGroups)accountTypes[row.accountMode]=row._count._all;
		const userStatuses={active:0,suspended:0,frozen:0};
		for(const row of userStatusGroups){
			if(row.status===UserStatus.ACTIVE)userStatuses.active=row._count._all;
			else if(row.status===UserStatus.SUSPENDED)userStatuses.suspended=row._count._all;
			else if(row.status===UserStatus.FROZEN)userStatuses.frozen=row._count._all;
		}

		const days=new Map<string,{depositsUsd:number;withdrawalsUsd:number}>();
		for(let offset=13;offset>=0;offset--){
			const date=new Date(today);
			date.setUTCDate(date.getUTCDate()-offset);
			days.set(dayKey(date),{depositsUsd:0,withdrawalsUsd:0});
		}
		for(const row of fundingDays){
			const day=days.get(dayKey(row.day));
			if(!day)continue;
			if(row.type===FundingType.DEPOSIT)day.depositsUsd=Number(row.amount);
			else day.withdrawalsUsd=Number(row.amount);
		}
		const daily=Array.from(days,([date,amounts])=>({date,...amounts}));
		const previousDaily=daily.slice(0,7);
		const currentDaily=daily.slice(7);
		const currentDeposits=currentDaily.reduce((sum,row)=>sum+row.depositsUsd,0);
		const previousDeposits=previousDaily.reduce((sum,row)=>sum+row.depositsUsd,0);
		const currentWithdrawals=currentDaily.reduce((sum,row)=>sum+row.withdrawalsUsd,0);
		const previousWithdrawals=previousDaily.reduce((sum,row)=>sum+row.withdrawalsUsd,0);
		const currentInvestments=Number(investmentsCurrent._sum.amount??0);
		const previousInvestments=Number(investmentsPrevious._sum.amount??0);

		return NextResponse.json({
			generatedAt:now.toISOString(),
			metrics:{
				users:{total:totalUsers,active:activeUsers,suspended:userStatuses.suspended,frozen:userStatuses.frozen,newThisWeek:newUsersCurrent,previousWeek:newUsersPrevious},
				wallets:{realUsdBalance:(realUsdWalletBalance[0]?.balance??new Prisma.Decimal(0)).toFixed(2)},
				trading:{ordersLast7Days:tradingOrders},
				deposits:{
					totalUsd:(depositsTotal._sum.amount??new Prisma.Decimal(0)).toFixed(2),
					last7DaysUsd:currentDeposits.toFixed(2),
					changePercent:percentChange(currentDeposits,previousDeposits),
				},
				withdrawals:{
					totalUsd:(withdrawalsTotal._sum.amount??new Prisma.Decimal(0)).toFixed(2),
					last7DaysUsd:currentWithdrawals.toFixed(2),
					changePercent:percentChange(currentWithdrawals,previousWithdrawals),
				},
				investments:{
					totalUsd:(investmentsTotal._sum.amount??new Prisma.Decimal(0)).toFixed(2),
					last7DaysUsd:currentInvestments.toFixed(2),
					changePercent:percentChange(currentInvestments,previousInvestments),
				},
			},
			daily:currentDaily,
			kyc,
			accountTypes,
			queues:{pendingDeposits,pendingWithdrawals,pendingKycCases,pendingTierReviews,openSupportCases},
			walletBalances:walletBalances.map(row=>({accountMode:row.accountMode,currency:row.currency,balance:row.balance.toString()})),
			completedTransactions:walletOperationMetric.available
				?completedFundingTransactions+walletOperationMetric.count
				:null,
			walletOperationDataAvailable:walletOperationMetric.available,
			recentTradingActivity:recentTradingActivity.map(order=>({
				id:order.id,
				user:order.user.name||order.user.email,
				symbol:order.instrument.symbol,
				side:order.side,
				type:order.type,
				status:order.status,
				accountMode:order.accountMode,
				quantity:order.quantity.toString(),
				createdAt:order.createdAt.toISOString(),
			})),
			securityAlerts:{failedSignIns:failedLoginEvents,restrictedAccounts},
			recentUsers:recentUsers.map(({avatarKey,...user})=>({...user,hasAvatar:Boolean(avatarKey)})),
			recentActivity,
			archivedActivity,
			dismissedActivity:dismissedActivity.map(item=>item.auditLog),
			showLiveActivity:activityVisibility?.value!=='false',
			limitations:{
				financialCurrency:'USD',
				financialAccountMode:'REAL',
				investmentTotalStatuses:includedInvestmentStatuses,
				investmentTotalMeaning:'Sum of amounts for active, paused, completed, and settled Real investment requests.',
				accountTypesMeaning:'Current account mode for active, non-closed customer accounts.',
			},
		},{headers:{'Cache-Control':'private, no-store'}});
	}catch(error){
		const status=error instanceof Error&&error.message==='UNAUTHORIZED'?401:error instanceof Error&&error.message==='FORBIDDEN'?403:500;
		if(status===500)console.error('Admin dashboard data query failed.',error instanceof Error?error.name:'UnknownError');
		return NextResponse.json({error:status===500?'Unable to load dashboard data.':status===401?'Unauthorized':'Forbidden'},{status,headers:{'Cache-Control':'private, no-store'}});
	}
}
