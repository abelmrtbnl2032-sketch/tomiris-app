/* TOMIRIS · repaso inteligente (1, 3 y 7 días) y plan de estudio de 7 días */
(function(){
var DIA=864e5,PASOS=[1,3,7],KR='tm_rep',KP='tm_plan';
function lee(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
function guarda(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function premium(){return !!lee('tomiris_v1',{}).premium}
var PQ={'casos-cardiologia.html':'preguntas-cardiologia.html','casos-endocrinologia-diabetes.html':'preguntas-endocrinologia.html','casos-urgencias-toxicologia.html':'preguntas-urgencias.html','casos-pediatria.html':'preguntas-pediatria.html','casos-infectologia.html':'preguntas-infectologia.html','casos-ginecologia-obstetricia.html':'preguntas-ginecologia-obstetricia.html','casos-nefrologia-urologia.html':'preguntas-nefrologia-urologia.html','casos-neumologia.html':'preguntas-neumologia.html','casos-cirugia-ortopedia.html':'preguntas-cirugia-gastroenterologia.html','casos-gastroenterologia.html':'preguntas-cirugia-gastroenterologia.html','casos-neurologia.html':'preguntas-neurologia-psiquiatria.html','casos-psiquiatria.html':'preguntas-neurologia-psiquiatria.html','casos-hematologia.html':'preguntas-hematologia-reumatologia-dermatologia.html','casos-otras-especialidades.html':'preguntas-hematologia-reumatologia-dermatologia.html'};
var PAGO='https://pay.hotmart.com/D108764744M?offDiscount=VACACIONES';
/* Métricas personales (solo en este navegador): preguntas, aciertos, áreas y días seguidos */
function hoyStr(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
window.tmStat=function(x,bien){var s=lee('tm_stats',{dias:{},areas:{}}),d=hoyStr();s.dias[d]=s.dias[d]||[0,0];s.dias[d][1]++;if(bien)s.dias[d][0]++;var t=x.t||'OTRA';s.areas[t]=s.areas[t]||[0,0];s.areas[t][1]++;if(bien)s.areas[t][0]++;guarda('tm_stats',s)};
window.tmMetricas=function(dias){dias=dias||7;var s=lee('tm_stats',{dias:{},areas:{}}),n=0,ok=0,act=0,i,d=new Date();
 for(i=0;i<dias;i++){var k=hoyStr(new Date(d.getTime()-i*DIA)),v=s.dias[k];if(v){n+=v[1];ok+=v[0];act++}}
 var racha=0;for(i=0;i<400;i++){var kk=hoyStr(new Date(d.getTime()-i*DIA));if(s.dias[kk])racha++;else if(i>0)break}
 var deb=Object.keys(s.areas).filter(function(t){return s.areas[t][1]>=3}).sort(function(a,b){return s.areas[a][0]/s.areas[a][1]-s.areas[b][0]/s.areas[b][1]}).slice(0,3);
 return {dias:dias,preguntas:n,aciertos:ok,pct:n?Math.round(100*ok/n):0,dias_activos:act,racha:racha,debiles:deb.map(function(t){return t+' '+s.areas[t][0]+'/'+s.areas[t][1]}),cola:Object.keys(lee(KR,{})).length}};
window.tmMetricasHTML=function(){var m=tmMetricas(7);return '<div id="tm-metricas" style="background:#161b22;border-radius:8px;padding:14px 16px;margin:16px 0"><p style="margin:0 0 8px"><b>Mis métricas de los últimos 7 días</b></p><p style="margin:0;font-size:15px">Preguntas: '+m.preguntas+' · Acierto: '+m.pct+'% · Días activos: '+m.dias_activos+' de 7 · Días seguidos: '+m.racha+' · Casos en repaso: '+m.cola+'</p><p style="margin:6px 0 0;font-size:15px">Temas débiles: '+(m.debiles.length?m.debiles.join(' · '):'aún sin datos suficientes')+'</p><p style="margin:6px 0 0;font:12px Arial;color:#9aa">Se guardan solo en este navegador.</p></div>'};
window.tmRepCola=function(){return lee(KR,{})};
window.tmRepDue=function(){var c=lee(KR,{}),h=Date.now();return Object.keys(c).filter(function(k){return c[k].due<=h}).map(function(k){return c[k]})};
/* Registra una respuesta: falla -> vuelve en 1 día; acierto de un caso en cola -> 3 días, luego 7, luego sale */
window.tmRep=function(x,bien){tmStat(x,bien);var c=lee(KR,{}),k=x.f+'|'+x.q,h=Date.now(),e=c[k];
 if(!bien){c[k]={f:x.f,t:x.t,c:x.c,q:x.q,o:x.o,a:x.a,e:x.e,n:0,due:h+DIA}}
 else if(e){e.n++;if(e.n>=PASOS.length)delete c[k];else e.due=h+PASOS[e.n]*DIA}
 guarda(KR,c)};
/* Plan de 7 días a partir de las áreas débiles del simulacro */
window.tmPlan=function(r){if(typeof AR==='undefined'||!r)return;
 var ks=Object.keys(AR).sort(function(a,b){return AR[a][0]/AR[a][1]-AR[b][0]/AR[b][1]});
 var deb=ks.filter(function(k){return AR[k][0]<AR[k][1]});var base=deb.length?deb:ks;if(!base.length)return;
 var dias=[];for(var i=0;i<7;i++){var t=base[i%base.length],cp=(typeof MP!=='undefined'&&MP[t])||'casos.html';
  dias.push(i===6?{t:'REPASO GENERAL',txt:'Repasa los casos que fallaste esta semana y repite este simulacro para medir tu avance.',u:'repaso.html'}:
  {t:t,txt:(i<base.length?'Lee 3 casos de ':'Vuelve sobre ')+t.toLowerCase()+' y responde las preguntas del tema. Termina con tu repaso del día.',u:PQ[cp]||cp,u2:cp})}
 guarda(KP,{creado:Date.now(),origen:location.pathname.split('/').pop(),dias:dias});
 r.insertAdjacentHTML('beforeend',window.tmPlanHTML());};
window.tmPlanHTML=function(){var p=lee(KP,null);if(!p)return '';var P=premium();
 var hoy=Math.min(6,Math.floor((Date.now()-p.creado)/DIA));
 var h='<div style="background:#161b22;border:1px solid #c9a24a;border-radius:8px;padding:14px 16px;margin:16px 0"><p style="margin:0 0 4px"><b>Tu plan de estudio de 7 días</b></p><p style="margin:0 0 10px;font:13px Arial;color:#9aa">Armado con tus temas débiles. 20 minutos al día.</p>';
 p.dias.forEach(function(d,i){var abierto=P||i===0;h+='<div style="padding:8px 0;border-top:1px solid #2a2f37;'+(abierto?'':'filter:blur(3px);user-select:none')+'"><b style="color:'+(i===hoy?'#c9a24a':'#e8e2d0')+'">Día '+(i+1)+(i===hoy?' · hoy':'')+': '+d.t+'</b><br><span style="font-size:15px">'+(abierto?d.txt+' <a href="'+d.u+'">Empezar</a>'+(d.u2&&d.u2!==d.u?' · <a href="'+d.u2+'">Casos</a>':''):'Disponible con Premium')+'</span></div>'});
 if(!P)h+='<p style="margin:10px 0 0">El día 1 es gratis. Los 7 días, el repaso inteligente que te devuelve tus errores a los 1, 3 y 7 días y los 150 casos explicados están en TOMIRIS Premium.</p><a class="cta" style="margin:10px 0 0" href="'+PAGO+'" target="_blank" rel="noopener">DESBLOQUEAR MI PLAN COMPLETO</a>';
 return h+'</div>'};
})();
