import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),grades=require('../assets/insurance-grades-2027.js');
const source=await readFile(new URL('../assets/employee-insurance-history.js',import.meta.url),'utf8');
const window={InsuranceGrades2027:grades};
vm.runInNewContext(source,{window,Date,Number,String,Error});
function client(rows,error=null){return {from(){return {select(){return this},eq(){return this},lt(key,value){this.end=value;return this},async order(){return {data:rows,error}}}}};}
test('薪資查找使用生效級距，零元保持零元',async()=>{
  const rows=[{effective_date:'2027-01-01',labor_insured_salary:30900,health_insured_salary:30900,health_dependents:1,employment_insurance:true}];
  const result=await window.EmployeeInsuranceHistory.forPayroll(client(rows),'e','2027-01');
  assert.equal(result.labor_insurance,804);assert.equal(result.health_insurance,958);
  const zero=await window.EmployeeInsuranceHistory.forPayroll(client([{...rows[0],labor_insured_salary:0,health_insured_salary:0}]),'e','2027-01');
  assert.equal(zero.labor_insurance,0);assert.equal(zero.health_insurance,0);
  assert.equal(await window.EmployeeInsuranceHistory.forPayroll(client(rows),'e','2026-12'),null);
  await assert.rejects(window.EmployeeInsuranceHistory.forPayroll(client([]),'e','2027-01'),/尚無生效/);
  await assert.rejects(window.EmployeeInsuranceHistory.forPayroll(client([],{message:'denied'}),'e','2027-01'),/讀取失敗/);
});
test('員工選單可以儲存零元級距並保留獨立生效日期',async()=>{
  let saved;
  const fields={'.insurance-message':{textContent:''},'.insurance-date':{value:'2027-02-01'},'.insurance-labor':{value:'0'},'.insurance-health':{value:'0'},'.insurance-family':{value:'0'},'.insurance-employment':{value:'false'},'.insurance-save':{disabled:false}};
  const box={querySelector:key=>fields[key],set innerHTML(value){this.html=value},className:''};
  const host={prepend(value){assert.equal(value,box)}};
  const window={InsuranceGrades2027:grades},document={createElement:()=>box};
  vm.runInNewContext(source,{window,document,Date,Number,String,Error});
  const db={from(){return {select(){return this},eq(){return this},async order(){return {data:[],error:null}},async upsert(row){saved=row;return {error:null}}}}};
  await window.EmployeeInsuranceHistory.mount(db,'employee-1',host);
  await fields['.insurance-save'].onclick();
  assert.equal(saved.employee_id,'employee-1');assert.equal(saved.effective_date,'2027-02-01');
  assert.equal(saved.labor_insured_salary,0);assert.equal(saved.health_insured_salary,0);
  assert.match(fields['.insurance-message'].textContent,/已儲存/);
});
