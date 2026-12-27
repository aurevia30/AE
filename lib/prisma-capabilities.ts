export function isMissingDatabaseTable(error:unknown):boolean{
	if(!error||typeof error!=='object'||!('code' in error))return false;
	return String(error.code)==='P2021';
}
