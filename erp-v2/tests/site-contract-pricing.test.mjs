import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');

test('案場管理可維護物業與保全合約價及稅別',async()=>{
  const[app,migration,schema]=await Promise.all([
    read('assets/app.js'),
    read('database/migration-site-contract-pricing.sql'),
    read('database/schema.sql'),
  ]);
  for(const key of ['property_contract_price','security_contract_price','contract_tax_mode']){
    assert.match(app,new RegExp(key));
    assert.match(migration,new RegExp(key));
    assert.match(schema,new RegExp(key));
  }
  assert.match(app,/物業合約價（元）/);
  assert.match(app,/保全合約價（元）/);
  assert.match(app,/\['tax_included','含稅'\]/);
  assert.match(app,/\['tax_excluded','未含稅'\]/);
  assert.match(app,/contract_tax_mode:'tax_included'/);
  assert.match(migration,/numeric\(14,2\)/);
  assert.match(migration,/site contract pricing installed/);
});

test('案場合約價格會出現在清單、列印、下載及搜尋',async()=>{
  const app=await read('assets/app.js');
  assert.match(app,/\['property_contract_price','物業合約價'\]/);
  assert.match(app,/\['security_contract_price','保全合約價'\]/);
  assert.match(app,/headers=\['案場代碼'[\s\S]*'物業合約價','保全合約價','計價方式'/);
  assert.match(app,/<th>物業合約價<\/th>/);
  assert.match(app,/<th>保全合約價<\/th>/);
  assert.match(app,/物業／保全合約價/);
  assert.match(app,/searchCorpus=row=>normalize\(\[row\.code[\s\S]*row\.property_contract_price,row\.security_contract_price/);
  assert.match(app,/NT\$ \$\{Number\(value\)\.toLocaleString/);
});
