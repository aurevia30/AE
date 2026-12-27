import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminSupportPanel from '@/components/AdminSupportPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminSupportPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminSupportPanel/></main></>;
}
