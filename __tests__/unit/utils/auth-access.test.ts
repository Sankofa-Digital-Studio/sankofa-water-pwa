import {describe,it,expect} from '@jest/globals';
import {isStaff,safeStaffDestination} from '@/lib/auth/access';
describe('staff access',()=>{
 it('accepts approved server-managed roles',()=>{expect(isStaff('cfo')).toBe(true);expect(isStaff('engineer')).toBe(true);expect(isStaff('visitor')).toBe(false);});
 it('restricts redirect destinations',()=>{expect(safeStaffDestination('/dossiers')).toBe('/dossiers');expect(safeStaffDestination('//example.com')).toBe('/field');expect(safeStaffDestination('https://example.com')).toBe('/field');});
});
