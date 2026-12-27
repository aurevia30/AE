import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminVerifiedAccountsPanel from '@/components/AdminVerifiedAccountsPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminVerifiedAccountsPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminVerifiedAccountsPanel/></main></>;
}
