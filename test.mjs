import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const source = readFileSync(new URL('./alphaXiv.js', import.meta.url), 'utf8');
const boundary = source.indexOf('\n}\n') + 2;
const metadata = JSON.parse(source.slice(0, boundary));
function load(Zotero = {}) { return vm.createContext({ Zotero }); }
function run(context) { vm.runInContext(source.slice(boundary), context); return context; }
test('detect valid alphaXiv paths and preserve version', () => {
 const ctx = run(load());
 for (const path of ['abs/1706.03762', 'overview/1706.03762v7?foo=1#paper', 'pdf/1706.03762v7.pdf', 'abs/hep-th/9901001v2', 'abs/math.GT/0309136/']) {
  const url = 'https://www.alphaxiv.org/' + path;
  assert.match(url, new RegExp(metadata.target));
  assert.equal(ctx.detectWeb(null, url), 'preprint');
 }
 assert.equal(ctx.arxivID('https://alphaxiv.org/abs/1706.03762v7?x=1'), '1706.03762v7');
});
test('reject malformed paths and unrelated hosts', async () => {
 const ctx = run(load());
 for (const url of ['https://alphaxiv.org/abs/1706.03762/garbage', 'https://alphaxiv.org/abs/1706.03762v0', 'https://alphaxiv.org/abs/no-id', 'https://evil.alphaxiv.org/abs/1706.03762', 'https://alphaxiv.org.evil/abs/1706.03762']) {
  assert.equal(ctx.detectWeb(null, url), false);
  await assert.rejects(ctx.doWeb(null, url), /unsupported paper URL/);
 }
});
test('delegate exact ID to official arXiv and complete valid item', async () => {
 let handler, delegated, completed = false;
 const doc = {};
 const translator = {setTranslator(id) {assert.equal(id, 'ecddda2e-4fc6-4aea-9f17-ef3b56d7377a');}, setDocument(d) {assert.equal(d, doc);}, setHandler(name, fn) {assert.equal(name, 'itemDone'); handler = fn;}, async getTranslatorObject() {return { async doWeb(d, url) {delegated = url; handler(null, {title:'Attention Is All You Need', creators:[{}], attachments:[{url:'https://arxiv.org/pdf/1706.03762v7',mimeType:'application/pdf'}], complete(){completed=true;}});}};}};
 const ctx = run(load({loadTranslator(type){assert.equal(type,'web');return translator;}}));
 await ctx.doWeb(doc, 'https://www.alphaxiv.org/overview/1706.03762v7?x=1');
 assert.equal(delegated, 'https://arxiv.org/abs/1706.03762v7'); assert.equal(completed,true);
 for (const item of [{title:'',creators:[],attachments:[]}, {title:'Valid',creators:[{}],attachments:[]}]) assert.throws(()=>handler(null,item), /incomplete metadata|no PDF/);
});
test('missing official translator is an explicit error', async () => {
 const ctx=run(load({loadTranslator(){return {setTranslator(){},setDocument(){},setHandler(){},async getTranslatorObject(){return null;}};}}));
 await assert.rejects(ctx.doWeb({},'https://alphaxiv.org/abs/1706.03762'), /translator is unavailable/);
});
