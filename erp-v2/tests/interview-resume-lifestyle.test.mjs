import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');

test('面試履歷框線固定且提供生活習慣勾選欄位',async()=>{
  const[app,html,worker]=await Promise.all([read('assets/app.js'),read('index.html'),read('admin-service-worker.js')]);
  assert.match(app,/\.resume-form table\{margin:0 0 4px;table-layout:fixed\}/);
  assert.match(app,/<h2>二、任職條件<\/h2><table>/);
  assert.match(app,/<th>生活習慣<\/th><td colspan="3">抽菸：□無 □有　喝酒：□無 □有　吃檳榔：□無 □有<\/td>/);
  assert.match(html,/assets\/app\.js\?v=191/);
  assert.match(worker,/hongjia-admin-pwa-v141/);
});
