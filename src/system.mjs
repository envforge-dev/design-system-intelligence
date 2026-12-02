// Original deterministic design-system engine; no network, model API or dependencies.
const profiles=Object.freeze({
 corporate:{accent:'#174C63',canvas:'#FFFFFF',ink:'#20262A',heading:'system-ui, sans-serif',body:'system-ui, sans-serif',sizes:[32,54],principle:'Organize around services, verifiable credentials and customer questions; clear hierarchy and calm spacing.',references:['ibm','oracle','sap']},
 product:{accent:'#285C48',canvas:'#FAF9F6',ink:'#242925',heading:'system-ui, sans-serif',body:'system-ui, sans-serif',sizes:[34,60],principle:'Make the real product and documented specifications immediately recognizable; prioritize approved photography.',references:['apple','nike']},
 retail:{accent:'#803C23',canvas:'#FFFFFF',ink:'#252321',heading:'system-ui, sans-serif',body:'system-ui, sans-serif',sizes:[30,52],principle:'Make product categories, price, availability and purchasing steps easy to understand.',references:['nike','shopify']},
 hospitality:{accent:'#654B31',canvas:'#FAF8F2',ink:'#292722',heading:'Georgia, serif',body:'system-ui, sans-serif',sizes:[32,56],principle:'Use authentic property or service photography and practical location and booking information.',references:['airbnb','apple']},
 software:{accent:'#205C70',canvas:'#FFFFFF',ink:'#20252B',heading:'system-ui, sans-serif',body:'system-ui, sans-serif',sizes:[32,56],principle:'Explain actual workflows and outcomes through real product screens, examples and clear documentation.',references:['vercel','notion']},
 education:{accent:'#305A41',canvas:'#FCFBF7',ink:'#242824',heading:'Georgia, serif',body:'system-ui, sans-serif',sizes:[30,48],principle:'Prioritize readable lesson content, clear navigation, search and learning progression.',references:['mintlify','ibm']}
});
export const industries=Object.freeze(Object.keys(profiles));
const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const plain=(v,name,max=500)=>{if(typeof v!=='string'||!v.trim()||v.length>max||/[\x00-\x1f\x7f<>]/.test(v))throw Error('Invalid '+name);return v.trim();};
const escapeMd=s=>s.replace(/[\\\x60*_[\]{}()#+.!|~]/g,'\\$&');
export function contrast(a,b){
 if(!hex(a)||!hex(b))throw Error('Expected opaque #RRGGBB colors');
 const lum=h=>{const c=[1,3,5].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4;});return c[0]*.2126+c[1]*.7152+c[2]*.0722;};
 const l=[lum(a),lum(b)].sort((x,y)=>y-x);return (l[0]+.05)/(l[1]+.05);
}
const roles=['canvas','ink','accent','onAccent'];
const typeRoles=['body','heading','caption'];
const fonts=new Set(['system-ui, sans-serif','Georgia, serif','monospace']);
export function validate(s){
 const errors=[],checks=[];
 if(!s||typeof s!=='object'||Array.isArray(s))return {status:'BLOCKED',errors:['Expected design-system object'],checks};
 if(s.version!==1)errors.push('Unsupported version');
 if(!industries.includes(s.industry))errors.push('Invalid industry');
 for(const k of ['name','offer','audience','visitorQuestion']){try{plain(s[k],k)}catch(e){errors.push(e.message);}}
 if(!['proposed','client-supplied'].includes(s.brandStatus))errors.push('Invalid brandStatus');
 const c=s.colors??{};
 for(const k of roles)if(!hex(c[k]))errors.push('Invalid color '+k);
 for(const [a,b] of [['ink','canvas'],['accent','canvas'],['onAccent','accent']]){
  if(hex(c[a])&&hex(c[b])){const ratio=contrast(c[a],c[b]);checks.push({pair:a+'/'+b,ratio:Number(ratio.toFixed(3)),minimum:4.5,pass:ratio>=4.5});if(ratio<4.5)errors.push('Insufficient text contrast: '+a+'/'+b);}
 }
 for(const k of ['headingFont','bodyFont'])if(!fonts.has(s.typography?.[k]))errors.push('Unsupported safe font stack: '+k);
 for(const k of typeRoles){const p=s.typography?.sizes?.[k];if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<(k==='caption'?12:k==='body'?16:24)||p[1]<p[0]||p[1]>96)errors.push('Invalid type range '+k);}
 const sp=s.spacing;if(!Array.isArray(sp)||sp.length<3||sp.length>10||sp.some((n,i)=>!Number.isInteger(n)||n<4||n>160||(i>0&&n<=sp[i-1])))errors.push('Invalid increasing spacing scale');
 if(!Number.isInteger(s.mobile?.touchTarget)||s.mobile.touchTarget<44||s.mobile.touchTarget>80)errors.push('Invalid touch target');
 if(s.mobile?.minViewport!==320||s.mobile?.maxViewport!==1440)errors.push('Expected 320–1440 viewport range');
 return {status:errors.length?'BLOCKED':'TOKEN_CHECKS_PASSED',errors,checks,scope:'Opaque token contrast and schema checks only; no rendered accessibility, originality, licensing or launch certification.'};
}
export function generate(brief){
 if(!brief||typeof brief!=='object'||Array.isArray(brief))throw Error('Expected brief object');
 const industry=brief.industry;if(!industries.includes(industry))throw Error('Choose industry: '+industries.join(', '));
 const p=profiles[industry],s={version:1,industry,name:plain(brief.name,'name',120),offer:plain(brief.offer,'offer'),audience:plain(brief.audience,'audience'),visitorQuestion:plain(brief.visitorQuestion,'visitorQuestion'),brandStatus:brief.accent===undefined?'proposed':'client-supplied',
 colors:{canvas:p.canvas,ink:p.ink,accent:brief.accent??p.accent,onAccent:'#FFFFFF'},
 typography:{headingFont:p.heading,bodyFont:p.body,sizes:{body:[16,18],heading:[...p.sizes],caption:[13,14]}},spacing:[4,8,12,16,24,32,48,64,96],mobile:{minViewport:320,maxViewport:1440,touchTarget:44},principle:p.principle,references:[...p.references]};
 if(!hex(s.colors.accent))throw Error('Accent must be #RRGGBB');
 if(contrast('#000000',s.colors.accent)>contrast('#FFFFFF',s.colors.accent))s.colors.onAccent='#000000';
 return s;
}
const num=n=>Number(n.toFixed(5));
export function fluid([lo,hi]){const slope=(hi-lo)/1120;return lo===hi?num(lo/16)+'rem':'clamp('+num(lo/16)+'rem, calc('+num((lo-slope*320)/16)+'rem + '+num(slope*100)+'vw), '+num(hi/16)+'rem)';}
function requireValid(s){const r=validate(s);if(r.errors.length)throw Error(r.errors.join('; '));}
export function css(s){
 requireValid(s);
 return ':root {\n'+roles.map(k=>'  --dsi-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+': '+s.colors[k]+';').join('\n')+'\n  --dsi-heading-font: '+s.typography.headingFont+';\n  --dsi-body-font: '+s.typography.bodyFont+';\n'+typeRoles.map(k=>'  --dsi-type-'+k+': '+fluid(s.typography.sizes[k])+';').join('\n')+'\n'+s.spacing.map((n,i)=>'  --dsi-space-'+(i+1)+': '+num(n/16)+'rem;').join('\n')+'\n  --dsi-touch-target: '+s.mobile.touchTarget+'px;\n}\n';
}
export function markdown(s){
 requireValid(s);
 const p=profiles[s.industry];
 return ['# DESIGN.md — '+escapeMd(s.name),'','Status: proposed design direction; client approval and rendered checks required. Brand accent: '+s.brandStatus+'.','','## Context','- Offer: '+escapeMd(s.offer),'- Audience: '+escapeMd(s.audience),'- Visitor question: '+escapeMd(s.visitorQuestion),'','## Art direction',p.principle,'','## Colors',...roles.map(k=>'- '+k+': '+s.colors[k]),'','## Typography','- Heading: '+s.typography.headingFont,'- Body: '+s.typography.bodyFont,...typeRoles.map(k=>'- '+k+': '+fluid(s.typography.sizes[k])),'','## Spacing',s.spacing.join(', ')+' CSS px; choose by content relationship, not rigid section templates.','','## Mobile and interaction','Start at 320px. Adapt composition for wider screens; preserve zoom, keyboard access, readable text and a '+s.mobile.touchTarget+'px preferred touch area. Verify portrait, landscape and real devices. Respect reduced motion.','','## Imagery and layout','Use real approved assets, relevant subject matter and content-led layout. Do not invent metrics, photos, testimonials or product interfaces. No decorative gradients, pill badges, fake browser frames, repeated landing-page cards, background grids or perpetual motion.','','## References','Study general principles only: '+p.references.join(', ')+'. Do not reuse third-party logos, fonts, brand colors as a set, assets or distinctive layouts.','','## Verification','Run token checks and inspect actual pages for contrast, responsiveness, content fit, keyboard interaction and distinctiveness. This document is not a release approval.',''].join('\n');
}
export function compare(a,b){requireValid(a);requireValid(b);const changes=[];for(const k of roles)if(a.colors[k]!==b.colors[k])changes.push({token:'colors.'+k,from:a.colors[k],to:b.colors[k]});for(const k of typeRoles)if(JSON.stringify(a.typography.sizes[k])!==JSON.stringify(b.typography.sizes[k]))changes.push({token:'typography.'+k,from:a.typography.sizes[k],to:b.typography.sizes[k]});for(const k of ['headingFont','bodyFont'])if(a.typography[k]!==b.typography[k])changes.push({token:'typography.'+k,from:a.typography[k],to:b.typography[k]});for(const k of ['spacing','mobile'])if(JSON.stringify(a[k])!==JSON.stringify(b[k]))changes.push({token:k,from:a[k],to:b[k]});return {changes,scope:'Token comparison, not a visual similarity score.'};}
