import {readFileSync,writeFileSync} from 'node:fs';
import {generate,validate,markdown,css,compare,industries} from './src/system.mjs';
const read=p=>{if(!p)throw Error('Input file required');const v=readFileSync(p,'utf8');if(v.length>1e6)throw Error('Input too large');return JSON.parse(v);};
const out=(v,p)=>{const value=typeof v==='string'?v:JSON.stringify(v,null,2)+'\n';if(p)writeFileSync(p,value,{flag:'wx'});else process.stdout.write(value);};
const catalog=()=>JSON.parse(readFileSync(new URL('./library/catalog.json',import.meta.url),'utf8'));
try{
 const [cmd,a,b]=process.argv.slice(2);
 if(cmd==='library'){const c=catalog();out({...c,entries:c.entries.filter(e=>!a||e.id.includes(a.toLowerCase()))});}
 else if(cmd==='reference'){const c=catalog(),e=c.entries.find(e=>e.id===a);if(!e)throw Error('Unknown reference');out(e);}
 else if(cmd==='generate'){const s=generate(read(a)),r=validate(s);if(r.errors.length)throw Error(r.errors.join('; '));out(s,b);}
 else if(cmd==='validate'){const r=validate(read(a));out(r);if(r.errors.length)process.exitCode=1;}
 else if(cmd==='design-md')out(markdown(read(a)),b);
 else if(cmd==='css')out(css(read(a)),b);
 else if(cmd==='compare')out(compare(read(a),read(b)));
 else if(cmd==='industries')out(industries);
 else throw Error('Usage: node dsi.mjs library [filter] | reference id | industries | generate brief.json [system.json] | validate system.json | design-md system.json [DESIGN.md] | css system.json [tokens.css] | compare a.json b.json');
}catch(e){console.error(e.message);process.exitCode=1;}
