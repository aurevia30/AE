import {redirect} from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import AdminTierReviewsPanel from '@/components/AdminTierReviewsPanel';
import {requireAdmin} from '@/lib/auth';

export default async function AdminTierPage(){
	try{await requireAdmin()}catch{redirect('/admin/login')}
	return <><AdminNav/><main className="admin-panel-route"><AdminTierReviewsPanel/></main></>;
}
