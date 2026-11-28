import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const read=path=>readFile(new URL(path,root),'utf8');

test('服務報價單不顯示人員名稱欄位',async()=>{
  const[quotes,html,worker]=await Promise.all([
    read('assets/tender-quotes.js'),
    read('index.html'),
    read('admin-service-worker.js')
  ]);
  assert.doesNotMatch(quotes,/<th>人員名稱<\/th>/);
  assert.match(quotes,/<th>估價項目<\/th><th>服務項目<\/th><th>單價<\/th><th>人數<\/th><th>合計<\/th>/);
  assert.match(quotes,/colspan="4">\$\{esc\(category\)\}小計/);
  assert.match(quotes,/colspan="5" style="text-align:center">尚無報價項目/);
  assert.match(html,/assets\/tender-quotes\.js\?v=22/);
  assert.match(worker,/hongjia-admin-pwa-v140/);
});
