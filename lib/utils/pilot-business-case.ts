// Explicitly illustrative municipal cash-flow model; no live financial data.
export type PilotInputs = { events:number; flow:number; hours:number; tariff:number; fee:number; realization:number; avoidedRepairs:number; repairCost:number; monthlyOpex:number; horizon:number; discount:number };
export function calculatePilotCase(p:PilotInputs, factor=1){
 const waterKl=p.events*p.flow*p.hours*factor;
 const grossWaterValue=waterKl*p.tariff;
 const cashWaterValue=grossWaterValue*p.realization/100;
 const repairValue=p.avoidedRepairs*p.repairCost*factor;
 const monthlyBenefit=cashWaterValue+repairValue-p.monthlyOpex;
 const monthlyDiscount=Math.pow(1+p.discount/100,1/12)-1;
 const cashFlow=Array.from({length:p.horizon+1},(_,month)=>({month,net:month===0?-p.fee:monthlyBenefit,cumulative:-p.fee+month*monthlyBenefit}));
 const npv=cashFlow.reduce((s,r)=>s+r.net/Math.pow(1+monthlyDiscount,r.month),0);
 const netTotal=-p.fee+p.horizon*monthlyBenefit;
 return {waterKl,grossWaterValue,cashWaterValue,repairValue,monthlyBenefit,netTotal,npv,cashFlow,
   paybackMonths:monthlyBenefit>0?p.fee/monthlyBenefit:null,
   roiPercent:p.fee>0?100*netTotal/p.fee:null};
}
