(function(root){
  'use strict';
  // Ministry of Labor and NHI tables effective 2027-01-01. Special categories
  // below the full-time minimum require independent eligibility verification.
  const labor=[6000,7500,8700,9900,11100,12540,13500,15840,16500,17280,17880,19047,20008,21009,22000,23100,24000,25250,26400,27600,28590,29500,30900,31800,33300,34800,36300,38200,40100,42000,43900,45800];
  const health=[30900,31800,33300,34800,36300,38200,40100,42000,43900,45800,48200,50600,53000,55400,57800,60800,63800,66800,69800,72800,76500,80200,83900,87600,92100,96600,101100,105600,110100,115500,120900,126300,131700,137100,142500,147900,150000,156400,162800,169200,175600,182000,189500,197000,204500,212000,219500,228200,236900,245600,254300,263000,273000,283000,293000,303000,313000];
  function calculate(selection,month){
    if(!/^2027-(0[1-9]|1[0-2])$/.test(month))throw new Error('僅支援 2027 年薪資月份');
    const l=Number(selection.labor_insured_salary),h=Number(selection.health_insured_salary),d=Number(selection.health_dependents);
    if(!(l===0||labor.includes(l))||!(h===0||health.includes(h))||!Number.isInteger(d)||d<0||d>3)throw new Error('請確認投保級距與眷屬人數');
    const laborFee=Math.floor((l*24+500)/1000),employmentFee=selection.employment_insurance?Math.floor((l*2+500)/1000):0;
    // NHI rounds the per-person premium before multiplying by covered persons.
    return {labor_insurance:laborFee+employmentFee,health_insurance:Math.floor((h*1551+50000)/100000)*(1+d)};
  }
  function selectForMonth(history,month){
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))throw new Error('薪資月份格式錯誤');
    const monthStart=month+'-01';
    if((history||[]).some(row=>typeof row.effective_date==='string'&&row.effective_date.startsWith(month+'-')&&row.effective_date!==monthStart))throw new Error('本月級距於月中變更，請依實際帳單手動確認保費');
    return (history||[]).filter(row=>typeof row.effective_date==='string'&&row.effective_date<=monthStart)
      .sort((a,b)=>b.effective_date.localeCompare(a.effective_date))[0]||null;
  }
  const api={labor,health,calculate,selectForMonth};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.InsuranceGrades2027=api;
})(typeof window!=='undefined'?window:globalThis);
