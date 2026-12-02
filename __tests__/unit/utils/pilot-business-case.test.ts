import {describe,it,expect} from '@jest/globals';
import {calculatePilotCase,type PilotInputs} from '@/lib/utils/pilot-business-case';
const base:PilotInputs={events:1,flow:2,hours:3,tariff:10,fee:100,realization:50,avoidedRepairs:0,repairCost:45000,monthlyOpex:10,horizon:5,discount:0};
describe('CFO case',()=>{
 it('separates gross water value, avoidable cost and actual expenses',()=>{const r=calculatePilotCase(base);expect(r.waterKl).toBe(6);expect(r.grossWaterValue).toBe(60);expect(r.cashWaterValue).toBe(30);expect(r.repairValue).toBe(0);expect(r.monthlyBenefit).toBe(20);expect(r.npv).toBe(0);expect(r.paybackMonths).toBe(5);expect(r.roiPercent).toBe(0);expect(r.cashFlow.at(-1)?.cumulative).toBe(0);});
 it('does not fabricate payback for negative cash flow',()=>{const r=calculatePilotCase({...base,realization:0});expect(r.paybackMonths).toBeNull();expect(r.npv).toBe(-150);});
 it('does not divide by a zero investment',()=>{expect(calculatePilotCase({...base,fee:0}).roiPercent).toBeNull();});
 it('applies discounting and independent repair assumptions',()=>{const r=calculatePilotCase({...base,avoidedRepairs:1,repairCost:100,discount:12});expect(r.repairValue).toBe(100);expect(r.npv).toBeLessThan(r.netTotal);expect(calculatePilotCase(base,.5).monthlyBenefit).toBe(5);});
});
