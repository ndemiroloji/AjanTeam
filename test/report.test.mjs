import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const sandbox={Office:{}};vm.runInNewContext(await readFile(new URL('../dist/report.js',import.meta.url),'utf8'),sandbox);const render=sandbox.Office.renderMarkdown;
test('rapor tabloları, listeler ve kaynak atıfları okunabilir HTML olur',()=>{const html=render('# Özet\n\n| Adım | Sonuç |\n| --- | --- |\n| Kaynak | [S1] |\n\n- **Kontrol**\n- Tamam');assert.match(html,/<table>/);assert.match(html,/<th>Adım<\/th>/);assert.match(html,/href="#report-source-S1"/);assert.match(html,/<ul><li><strong>Kontrol/)});
test('model veya yedek metni çalıştırılabilir HTML üretemez',()=>{const html=render('<img src=x onerror=alert(1)>\n<script>bad()</script>\n[jump](javascript:alert(1))');assert.ok(!html.includes('<img'));assert.ok(!html.includes('<script>'));assert.ok(!html.includes('href="javascript:'));assert.match(html,/&lt;img/)});
