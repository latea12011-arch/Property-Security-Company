import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const grades=require('../assets/insurance-grades-2027.js');

test('2027 勞保與健保依官方級距及分項四捨五入計算',()=>{
  assert.deepEqual(grades.calculate({labor_insured_salary:30900,health_insured_salary:30900,health_dependents:1,employment_insurance:true},'2027-01'),{labor_insurance:804,health_insurance:958});
  assert.deepEqual(grades.calculate({labor_insured_salary:45800,health_insured_salary:53000,health_dependents:2,employment_insurance:false},'2027-12'),{labor_insurance:1099,health_insurance:2466});
  assert.throws(()=>grades.calculate({labor_insured_salary:30300,health_insured_salary:30900,health_dependents:0},'2027-01'));
  assert.throws(()=>grades.calculate({labor_insured_salary:30900,health_insured_salary:30900,health_dependents:0},'2026-12'));
  assert.deepEqual(grades.calculate({labor_insured_salary:0,health_insured_salary:0,health_dependents:0,employment_insurance:false},'2027-01'),{labor_insurance:0,health_insurance:0});
  assert.deepEqual(grades.calculate({labor_insured_salary:11100,health_insured_salary:30900,health_dependents:0,employment_insurance:true},'2027-01'),{labor_insurance:288,health_insurance:479});
});

test('歷史設定依月份第一天選擇，不使用未生效的設定',()=>{
  const rows=[{effective_date:'2027-01-01',labor_insured_salary:30900},{effective_date:'2027-03-01',labor_insured_salary:31800}];
  assert.equal(grades.selectForMonth(rows,'2026-12'),null);
  assert.equal(grades.selectForMonth(rows,'2027-02').labor_insured_salary,30900);
  assert.equal(grades.selectForMonth(rows,'2027-03').labor_insured_salary,31800);
  assert.throws(()=>grades.selectForMonth(rows,'2027-13'));
  assert.throws(()=>grades.selectForMonth([...rows,{effective_date:'2027-02-15'}],'2027-02'),/月中變更/);
});
