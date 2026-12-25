import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),grades=require('../assets/insurance-grades-2027.js');
const app=await readFile(new URL('../assets/app.js',import.meta.url),'utf8');
const moduleSource=await readFile(new URL('../assets/employee-insurance-history.js',import.meta.url),'utf8');
const begin=app.indexOf('  function initPayrollAutoFill()'),end=app.indexOf('\n  function initLeaveBalanceInfo()',begin);
assert.ok(begin>=0&&end>begin);
function setup(selection){
  const inputs={employee_id:{value:'employee-1'},payroll_month:{value:'2027-01'},labor_insurance:{value:'111'},health_insurance:{value:'222'},basic_salary:{value:''},bank_fee_mode:{checked:false},salary_payment_method:{value:'',dispatchEvent(){}},bank_code:{},bank_branch:{},bank_account_no:{},transfer_fee:{value:'0'},group_insurance:{},advance_deduction:{},personal_leave_hours:{},sick_leave_hours:{},unpaid_leave_hours:{}};
  const message={textContent:''};
  const $=selector=>selector==='#formMessage'?message:inputs[selector.match(/name="([^"]+)"/)?.[1]]||null;
  const client={from(table){let row=table==='employee_payroll_profiles'?{basic_salary:40000,labor_insurance:999,health_insurance:888,group_insurance:0}:table==='employees'?{salary_payment_method:'cash',bank_fee_mode:'company_bank'}:[];return {select(){return this},eq(){return this},lt(){return this},async maybeSingle(){return {data:row,error:null}},async single(){return {data:row,error:null}},async order(){return {data:selection,error:null}},then(resolve){resolve({data:row,error:null})}}}};
  const window={InsuranceGrades2027:grades};
  const context={window,client,$,Date,Number,String,Error,Event:class {},loadApprovedPayrollLeaveHours:async()=>({matched_requests:0}),console};
  vm.runInNewContext(moduleSource,context);
  vm.runInNewContext(app.slice(begin,end)+'\ninitPayrollAutoFill();',context);
  return {inputs,message};
}
test('新增薪資依生效級距帶入且未保存舊月份不套用現行保費',async()=>{
  const row={effective_date:'2027-01-01',labor_insured_salary:30900,health_insured_salary:30900,health_dependents:0,employment_insurance:true};
  const {inputs,message}=setup([row]);
  await inputs.payroll_month.onchange();
  assert.equal(inputs.labor_insurance.value,804);assert.equal(inputs.health_insurance.value,479);
  inputs.payroll_month.value='2026-12';await inputs.payroll_month.onchange();
  assert.equal(inputs.labor_insurance.value,'');assert.equal(inputs.health_insurance.value,'');assert.match(message.textContent,/手動填寫/);
});
test('沒有級距時不能默默帶入目前薪資設定',async()=>{
  const {inputs,message}=setup([]);await inputs.payroll_month.onchange();
  assert.equal(inputs.labor_insurance.value,'');assert.equal(inputs.health_insurance.value,'');assert.match(message.textContent,/尚無生效/);
});
test('編輯既有薪資不啟動自動帶入',()=>assert.match(app,/if\(table==='payroll_records'\)\{initSalaryPaymentMethod\(\);if\(!state\.editing\.id\)initPayrollAutoFill\(\);\}/));
