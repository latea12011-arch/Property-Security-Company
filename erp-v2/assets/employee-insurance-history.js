(function(root){
  'use strict';
  const grades=root.InsuranceGrades2027;
  const options=values=>'<option value="">請選擇</option><option value="0">不投保／0 元</option>'+values.map(v=>`<option value="${v}">${v.toLocaleString('zh-TW')} 元</option>`).join('');
  async function mount(client,employeeId,host){
    if(!client||!employeeId||!host)return;
    const box=document.createElement('section');
    box.className='wide insurance-auto-box';
    box.innerHTML=`<strong>2027 年勞健保投保級距</strong><small>請依實際申報級距選擇；修改不會重算已儲存的薪資。30,900 元以下的勞保級距僅適用特定身分，部分工時、補助、加退保與其他特殊情況請依實際帳單手動確認。</small><label>生效日期（每月 1 日）<input class="insurance-date" type="date" min="2027-01-01" max="2027-12-01"></label><label>勞保月投保薪資<select class="insurance-labor">${options(grades.labor)}</select></label><label>健保月投保金額<select class="insurance-health">${options(grades.health)}</select></label><label>健保眷屬人數<select class="insurance-family"><option value="0">0 人</option><option value="1">1 人</option><option value="2">2 人</option><option value="3">3 人以上</option></select></label><label>就業保險<select class="insurance-employment"><option value="true">參加</option><option value="false">不參加</option></select></label><button type="button" class="btn ghost insurance-save">儲存級距設定</button><small class="insurance-message" aria-live="polite"></small>`;
    host.prepend(box);
    const message=box.querySelector('.insurance-message'),date=box.querySelector('.insurance-date'),labor=box.querySelector('.insurance-labor'),health=box.querySelector('.insurance-health'),family=box.querySelector('.insurance-family'),employment=box.querySelector('.insurance-employment'),button=box.querySelector('.insurance-save');
    const {data,error}=await client.from('employee_insurance_grade_history').select('*').eq('employee_id',employeeId).order('effective_date',{ascending:false});
    if(error){message.textContent='級距紀錄讀取失敗：'+error.message;button.disabled=true;return}
    const latest=(data||[])[0];if(latest){date.value=latest.effective_date;labor.value=String(latest.labor_insured_salary);health.value=String(latest.health_insured_salary);family.value=String(latest.health_dependents);employment.value=String(latest.employment_insurance);message.textContent='目前顯示最近一筆設定；修改日期可新增另一筆。'}
    button.onclick=async()=>{if(!date.value||!date.value.endsWith('-01')||!labor.value||!health.value){message.textContent='請填寫每月 1 日的生效日期並選擇兩項級距。';return}const row={employee_id:employeeId,effective_date:date.value,labor_insured_salary:Number(labor.value),health_insured_salary:Number(health.value),health_dependents:Number(family.value),employment_insurance:employment.value==='true'};try{grades.calculate(row,date.value.slice(0,7))}catch(e){message.textContent=e.message;return}button.disabled=true;message.textContent='儲存中…';const result=await client.from('employee_insurance_grade_history').upsert(row,{onConflict:'employee_id,effective_date'});button.disabled=false;message.textContent=result.error?'儲存失敗：'+result.error.message:'級距已儲存，不會修改既有薪資明細。'};
  }
  async function forPayroll(client,employeeId,month){
    if(!/^2027-/.test(month))return null;
    const [year,number]=month.split('-').map(Number),next=new Date(Date.UTC(year,number,1)).toISOString().slice(0,10);
    const {data,error}=await client.from('employee_insurance_grade_history').select('*').eq('employee_id',employeeId).lt('effective_date',next).order('effective_date',{ascending:false});
    if(error)throw new Error('級距讀取失敗：'+error.message);
    const selection=grades.selectForMonth(data,month);
    if(!selection)throw new Error('此月份尚無生效的勞健保級距，請先於員工資料建立；特殊情況請人工確認。');
    return grades.calculate(selection,month);
  }
  root.EmployeeInsuranceHistory={mount,forPayroll};
})(window);
