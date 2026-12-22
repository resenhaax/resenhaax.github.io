
(()=>{const MK='\u2063TAG:';
const el1=el;el=(m,p)=>{if(m.type=='text'&&typeof m.x=='string'&&m.x.startsWith(MK)){const t=CFG.tags.find(x=>x.id==m.x.slice(MK.length));const d=document.createElement('div');d.className='sysmsg';d.dataset.id=m.id;
const a=new Image(28,28);a.src=av(m.u);a.style.cssText='border-radius:50%;object-fit:cover';const s=document.createElement('span');s.innerHTML=`<b>@${esc(m.u)}</b> recebeu a tag `;d.append(a,s);if(t){d.append(tagCv(t.id),Object.assign(document.createElement('b'),{textContent:t.nome}))}return d}return el1(m,p)};
const inc1=incoming;incoming=m=>{inc1(m);try{if(m&&m.pid&&typeof m.x=='string'&&m.x.startsWith(MK))window._apply(m.pid,m.u,m.tags||[])}catch(e){}};
const st1=start;start=(...a)=>{const r=st1(...a);setTimeout(()=>{try{if(!S.p)return;const now=(S.p.tags||[])[0]||'',was=localStorage.getItem('tag_last');localStorage.setItem('tag_last',now);if(now&&was!==null&&was!==now){window._apply(window._ID,S.p.user,S.p.tags);send({type:'text',x:MK+now})}else if(was===null)localStorage.setItem('tag_last',now)}catch(e){}},1500);return r};
})();
