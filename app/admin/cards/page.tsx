import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminCardsPanel from '@/components/AdminCardsPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminCardsPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminCardsPanel/></main></>;
}
