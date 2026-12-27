import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminTaxServicesPanel from '@/components/AdminTaxServicesPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminTaxServicesPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminTaxServicesPanel/></main></>;
}
