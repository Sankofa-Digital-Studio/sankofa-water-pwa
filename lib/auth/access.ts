export const STAFF_ROLES=['admin','supervisor','engineer','technician','operator','cfo','auditor'] as const;
export function isStaff(role:unknown){return typeof role==='string'&&STAFF_ROLES.some(r=>r===role);}
export function safeStaffDestination(value:string|null|undefined){return value==='/dossiers'?'/dossiers':'/field';}
export function isLocalDemo(){return process.env.NODE_ENV!=='production'&&process.env.NEXT_PUBLIC_ALLOW_DEMO==='true';}
