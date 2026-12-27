import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminMarketsPanel from '@/components/AdminMarketsPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminMarketsPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminMarketsPanel/></main></>;
}
