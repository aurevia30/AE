import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminBankPanel from '@/components/AdminBankPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminBankPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminBankPanel/></main></>;
}
