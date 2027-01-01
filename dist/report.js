(()=>{
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function inline(s){return escape(s).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\[([MS]\d+)\]/g,'<a class="citation" href="#report-source-$1">[$1]</a>')}
function renderMarkdown(text){
const lines=String(text).split(/\r?\n/),out=[];let i=0;
while(i<lines.length){const line=lines[i];
 if(!line.trim()){i++;continue}
 if(/^```/.test(line)){const code=[];i++;while(i<lines.length&&!/^```/.test(lines[i]))code.push(lines[i++]);i++;out.push('<pre><code>'+escape(code.join('\n'))+'</code></pre>');continue}
 if(line.includes('|')&&i+1<lines.length&&/^\s*\|?\s*:?-{3,}/.test(lines[i+1])){
  const cells=s=>s.trim().replace(/^\||\|$/g,'').split('|').slice(0,20).map(c=>c.trim());const headers=cells(line);i+=2;const rows=[];while(i<lines.length&&lines[i].includes('|')&&lines[i].trim())rows.push(cells(lines[i++]));out.push('<div class="report-table"><table><thead><tr>'+headers.map(c=>'<th>'+inline(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+headers.map((_,n)=>'<td>'+inline(row[n]||'')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');continue;
 }
 if(/^#{1,6}\s/.test(line)){out.push('<h3>'+inline(line.replace(/^#{1,6}\s/,''))+'</h3>');i++;continue}
 if(/^\s*[-*]\s/.test(line)){const items=[];while(i<lines.length&&/^\s*[-*]\s/.test(lines[i]))items.push('<li>'+inline(lines[i++].replace(/^\s*[-*]\s/,''))+'</li>');out.push('<ul>'+items.join('')+'</ul>');continue}
 if(/^\s*\d+\.\s/.test(line)){const items=[];while(i<lines.length&&/^\s*\d+\.\s/.test(lines[i]))items.push('<li>'+inline(lines[i++].replace(/^\s*\d+\.\s/,''))+'</li>');out.push('<ol>'+items.join('')+'</ol>');continue}
 if(/^\s*---+\s*$/.test(line)){out.push('<hr>');i++;continue}
 out.push('<p>'+inline(line)+'</p>');i++;
}return out.join('');
}
Office.renderMarkdown=renderMarkdown;
})();
