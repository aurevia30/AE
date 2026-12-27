import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminPaymentsPanel from '@/components/AdminPaymentsPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminPaymentsPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminPaymentsPanel/></main></>;
}
