const C={marron:'#542112',crema:'#f4ead7',dorado:'#f4c430',turquesa:'#1fb4e4',terra:'#b85a3c',noche:'#14213d'};
const DUR=196,$=id=>document.getElementById(id),cv=$('lienzo'),g=cv.getContext('2d');

/* ===== RECURSOS: para reemplazar un archivo, cambie solo estas líneas ===== */
const img=src=>Object.assign(new Image(),{src:'assets/images/'+src});
const F=Object.fromEntries(['233','234','238','244','245'].map(n=>[n,img(`GP010${n}.jpg`)]));
F.dia=img('capilla_dia.jpg'); // opcional: fachada de día
const panuelo=img('panuelo.png'),escudo=img('escudo.png');
// [archivo, inicio, fin] en segundos de la línea de tiempo
const CLIPS=[['248',84,88],['249',88,92],['250',92,96],['251',96,100],['253',100,104],['255',104,108],['256',108,112],['259',120,166]]
 .map(([n,a,b])=>{const v=document.createElement('video');v.src=`assets/videos/GX010${n}.mp4`;v.preload='auto';v.playsInline=true;v.muted=n!=='259';return{v,a,b,n}});
const VOZ=[[2,'Hay momentos que merecen guardarse en el corazón. Este es uno de ellos.'],
 [19,'Todo comenzó con un deseo compartido: estar allí, juntos, como comunidad.'],
 [38,'El lunes nueve de noviembre, a las diez de la noche, partimos desde nuestra capilla hacia Córdoba.'],
 [60,'La noche fue larga y fría. Pero esperar juntos también fue parte del encuentro, hasta que el cielo empezó a encenderse.'],
 [113,'Y entonces, llegó el momento que tanto esperábamos.'],
 [168,'Gracias por cada paso, cada abrazo y cada oración. Gracias por haber sido parte de este camino. Gracias, 2026, por esta maravillosa experiencia.']]
 .map(([t,txt],i)=>{const a=new Audio(`assets/audio/voz${i+1}.mp3`),o={t,txt,a,ok:false};a.oncanplaythrough=()=>o.ok=true;return o});
const musica=new Audio('assets/audio/musica.mp3');let hayMusica=false;musica.loop=true;musica.oncanplaythrough=()=>hayMusica=true;

/* ===== AUDIO ===== */
let ac,master,salida,fondo;
function iniciarAudio(){if(ac)return;ac=new AudioContext();master=ac.createGain();fondo=ac.createGain();salida=ac.createMediaStreamDestination();
 master.gain.value=$('vol').value;master.connect(ac.destination);master.connect(salida);fondo.connect(master);
 [...VOZ.map(o=>o.a),CLIPS[7].v].forEach(m=>ac.createMediaElementSource(m).connect(master));
 ac.createMediaElementSource(musica).connect(fondo);
 if(!hayMusica)[146.8,220,293.7,370].forEach((f,i)=>{const o=ac.createOscillator(),v=ac.createGain(),l=ac.createOscillator(),d=ac.createGain();
  o.frequency.value=f;v.gain.value=.05;l.frequency.value=.07+i*.03;d.gain.value=.03;l.connect(d).connect(v.gain);o.connect(v).connect(fondo);o.start();l.start()});}

/* ===== DIBUJO ===== */
const lim=x=>Math.max(0,Math.min(1,x)),suave=x=>(x=lim(x))*x*(3-2*x);
const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const circ=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const poli=(p,c)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()};
function texto(s,x,y,tam,color,p=1,sans){if(p<=0)return;g.save();g.globalAlpha=suave(p);g.fillStyle=color;g.textAlign='center';
 g.font=`${tam}px ${sans?'system-ui,sans-serif':'Georgia,serif'}`;g.fillText(s,x,y+(1-suave(p))*30);g.restore()}
const grano=document.createElement('canvas');grano.width=grano.height=256;
{const x=grano.getContext('2d');for(let i=0;i<5000;i++){x.fillStyle=i%2?'#fff2':'#4212';x.fillRect(Math.random()*256,Math.random()*256,2,2)}}
function papel(){g.save();g.fillStyle=g.createPattern(grano,'repeat');g.globalAlpha=.5;g.fillRect(0,0,1920,1080);g.restore()}
/* registro real: se muestra completo, sin filtros, sobre un marco de papel */
function marco(m,x,y,w,h,giro=0){const mw=m.videoWidth||m.naturalWidth,mh=m.videoHeight||m.naturalHeight;if(!mw)return false;
 const k=Math.min(w/mw,h/mh),a=mw*k,b=mh*k;g.save();g.translate(x+w/2,y+h/2);g.rotate(giro);
 g.shadowColor='#0007';g.shadowBlur=40;g.shadowOffsetY=18;rect(-a/2-18,-b/2-18,a+36,b+36,'#fffaf0');g.shadowColor='transparent';
 g.drawImage(m,-a/2,-b/2,a,b);g.restore();return true}
function pano(x,y,w,abre=1){if(!panuelo.width)return;const h=w*panuelo.height/panuelo.width;g.save();g.translate(x,y);g.scale(1,Math.max(.02,suave(abre)));
 g.beginPath();g.moveTo(-w/2,0);g.lineTo(w/2,0);g.lineTo(0,h);g.clip();g.drawImage(panuelo,-w/2,0,w,h);g.restore()}
function sello(x,y,r,p=1){if(!escudo.width||p<=0)return;g.save();g.globalAlpha=suave(p);circ(x,y,r,C.marron);g.clip();g.drawImage(escudo,x-r,y-r,r*2,r*2);g.restore()}
function cruz(x,y,s,c){rect(x-s*.09,y-s/2,s*.18,s,c);rect(x-s*.32,y-s*.27,s*.64,s*.18,c)}
function capilla(x,y,k){g.save();g.translate(x,y);g.scale(k,k);
 rect(-330,-330,500,330,C.crema);poli([[-350,-330],[-80,-470],[190,-330]],C.terra);
 rect(170,-560,150,560,'#e8d9bd');poli([[150,-560],[245,-640],[340,-560]],C.terra);circ(245,-440,38,C.marron);circ(245,-440,28,C.crema);
 [-270,90].forEach(i=>circ(i,-90,34,C.dorado));rect(-145,-150,130,150,C.marron);circ(-80,-150,65,C.marron);
 rect(-130,-300,100,80,C.turquesa);circ(-80,-300,50,C.turquesa);circ(-80,-300,18,C.marron);poli([[-105,-225],[-80,-295],[-55,-225]],C.marron);
 cruz(-80,-500,70,C.marron);g.restore()}
function colectivo(x,y){g.fillStyle=C.dorado;g.beginPath();g.roundRect(x-90,y-70,180,70,18);g.fill();
 for(let i=0;i<4;i++)rect(x-75+i*40,y-58,30,25,C.noche);circ(x-52,y,18,C.marron);circ(x+52,y,18,C.marron)}
/* mapa esquemático (no está a escala) */
function mapa(p,avion){rect(0,0,1920,1080,C.crema);
 poli([[830,90],[990,120],[1100,260],[1260,240],[1150,380],[1170,520],[1010,600],[1000,720],[900,800],[930,900],[870,1010],[820,860],[850,640],[790,500],[760,300]],'#d9c29c');
 const A=avion?[1150,590]:[1080,470],B=[930,390],q=suave(p),M=[(A[0]+B[0])/2,Math.min(A[1],B[1])-170];
 const pt=u=>[0,1].map(i=>(1-u)**2*A[i]+2*u*(1-u)*M[i]+u*u*B[i]);
 g.strokeStyle=C.terra;g.lineWidth=8;g.setLineDash([18,16]);g.beginPath();for(let u=0;u<=q;u+=.02)g.lineTo(...pt(u));g.stroke();g.setLineDash([]);
 [A,B].forEach(P=>circ(...P,16,C.marron));texto('Córdoba',B[0]-140,B[1],48,C.marron);
 if(!avion)texto('Matorrales',A[0]+170,A[1]+15,48,C.marron);
 const [x,y]=pt(q);if(!avion)colectivo(x,y);else{g.save();g.translate(x,y);g.rotate(-2.5);
  poli([[60,0],[-50,-12],[-50,12]],C.noche);poli([[10,0],[-30,-60],[-12,0],[-30,60]],C.noche);g.restore()}}
function predio(p){const q=suave(p),cielo=g.createLinearGradient(0,0,0,780);
 cielo.addColorStop(0,C.noche);cielo.addColorStop(1,`rgb(${40+210*q},${50+110*q},${90-20*q})`);rect(0,0,1920,1080,cielo);
 for(let i=0;i<60;i++)circ(i*331%1920,i*137%420,2,`rgba(255,250,230,${1-q})`);
 circ(300+500*p,160+300*p*p,50,`rgba(255,244,210,${1-q*.8})`);circ(960,900-200*q,90,C.dorado);
 rect(0,740,1920,340,'#4a2b20');poli([[760,740],[760,590],[960,520],[1160,590],[1160,740]],C.crema);cruz(960,630,110,C.marron);
 [180,500,1330,1660].forEach(x=>{rect(x,500,140,100,'#111b');rect(x+20,600,12,140,'#222');rect(x+108,600,12,140,'#222');circ(x+70,490,10+4*q,C.dorado)});
 for(let i=0;i<260;i++){const x=i*193%1920,y=770+i*71%300,c=[C.terra,'#e8d9bd','#2b7f97',C.marron][i%4];circ(x,y-26,9,'#2a1710');rect(x-12,y-18,24,32,c)}
 g.strokeStyle=C.crema;g.lineWidth=8;g.beginPath();g.moveTo(1480,980);g.lineTo(1580,860);g.moveTo(1500,890);g.lineTo(1600,980);g.stroke();rect(1610,950,150,45,C.turquesa);
 circ(1770,170,75,C.crema);const h=p*7;g.strokeStyle=C.marron;g.beginPath();g.moveTo(1770,170);g.lineTo(1770+50*Math.sin(h),170-50*Math.cos(h));g.stroke()}

/* ===== ESCENAS ===== */
function escena(t){
 if(t<18){rect(0,0,1920,1080,C.crema);for(let i=0;i<14;i++)circ(960+Math.cos(i/14*6.28+t*.05)*820,540+Math.sin(i/14*6.28+t*.05)*440,14,i%2?C.turquesa:C.dorado);
  cruz(960,190,120*suave(t/3),C.marron);sello(960,880,100,(t-7)/2);
  texto('Un encuentro para recordar',960,500,112,C.marron,(t-2)/2);texto('Un camino de fe, un año para recordar',960,600,48,C.terra,(t-4)/2);
  texto('Capilla San Antonio de Padua, Matorrales',960,710,34,C.marron,(t-6)/2,1)}
 else if(t<27){rect(0,0,1920,1080,C.turquesa);pano(960,150,1500,(t-18)/4);texto('Un deseo compartido',960,1010,64,C.marron,(t-21)/2)}
 else if(t<36){mapa((t-28)/7);texto('Una decisión tomada juntos',420,960,48,C.marron,(t-28)/2)}
 else if(t<58){rect(0,0,1920,1080,C.noche);
  if(t<44){capilla(960+(44-t)*8,920,1.15);rect(0,920,1920,160,C.marron)}
  else if(t<51){if(!marco(F.dia,160,60,1600,840))marco(F['233'],560,70,800,860,-.02)}
  else marco(F['234'],360,60,1200,880,.015);
  texto('Lunes 9 de noviembre — 22:00 hs',960,1030,48,C.crema,(t-38)/2,1)}
 else if(t<72){predio((t-58)/14);texto('La espera en el predio de FADEA',960,110,54,C.crema,(t-59)/2)}
 else if(t<84){rect(0,0,1920,1080,C.marron);const n=['238','244','245'][Math.floor((t-72)/4)],u=(t-72)%4;
  marco(F[n],240-u*8,60-u*5,1440+u*16,960+u*10,.008)}
 else if(t<112){rect(0,0,1920,1080,C.crema);const c=CLIPS.find(c=>t>=c.a&&t<c.b);if(c)marco(c.v,100,70,1720,940)}
 else if(t<120){mapa((t-112)/7,true);texto('La llegada del Papa León XIV',470,900,52,C.marron,(t-113)/2)}
 else if(t<166){rect(0,0,1920,1080,C.noche);marco(CLIPS[7].v,60,34,1800,1012)}
 else if(t<178){rect(0,0,1920,1080,C.marron);pano(960,60,900,(t-166)/3);
  texto('Hay encuentros que duran apenas unos instantes,',960,800,56,C.crema,(t-169)/2);texto('pero recuerdos que nos acompañan toda la vida.',960,880,56,C.crema,(t-171)/2)}
 else if(t<187){rect(0,0,1920,1080,C.crema);capilla(960,1020,.65);
  texto('Desde la Capilla San Antonio de Padua queremos agradecerles',960,230,54,C.marron,(t-178.5)/2);texto('por haber sido parte de este camino.',960,310,54,C.marron,(t-180)/2)}
 else{rect(0,0,1920,1080,C.marron);sello(960,380,210,(t-187)/2);texto('¡Gracias por compartir este camino de fe!',960,760,72,C.crema,(t-188)/2);
    texto('Gracias 2026 por esta maravillosa experiencia',960,880,52,C.dorado,(t-190)/2)}
 papelSi(t);
 /* transición: una franja de papel cruza entre capítulos */
 for(const c of [18,36,58,84,112,166,187]){const d=t-c;if(Math.abs(d)<.6){const x=-2200+(d+.6)/1.2*4400;poli([[x,0],[x+2200,0],[x+2000,1080],[x-200,1080]],C.terra)}}
}
function papelSi(t){if(!(t>=44&&t<58||t>=72&&t<112||t>=120&&t<166))papel()} // sin textura sobre registros reales

/* ===== LÍNEA DE TIEMPO ===== */
let t=0,play=false,antes=0,rec,voz=-1;
function sincronizar(){
 for(const c of CLIPS){const v=c.v,on=t>=c.a&&t<c.b,want=on?t-c.a:0;
  if(on){if(Math.abs(v.currentTime-want)>.35)v.currentTime=want;if(play&&v.paused)v.play().catch(()=>{});if(!play)v.pause()}
  else if(!v.paused)v.pause()}
 let i=VOZ.findLastIndex(o=>t>=o.t);
 if(play&&i!==voz){VOZ.forEach(o=>o.a.pause());speechSynthesis.cancel();voz=i;const o=VOZ[i];
  if(o&&t-o.t<1){if(o.ok){o.a.currentTime=0;o.a.play()}else{const u=new SpeechSynthesisUtterance(o.txt);u.lang='es-AR';u.rate=.9;u.volume=+$('vol').value;speechSynthesis.speak(u)}}}
 if(fondo)fondo.gain.value=(t>=120&&t<166?0:.6)*lim((DUR-t)/4);
}
function cuadro(ahora){if(play){t+=Math.min(.1,(ahora-antes)/1000);if(t>=DUR){t=DUR-.01;pausar();if(rec){rec.stop();rec=null}}}
 antes=ahora;sincronizar();g.clearRect(0,0,1920,1080);escena(t);$('barra').value=t;
 $('reloj').textContent=Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');requestAnimationFrame(cuadro)}
async function reproducir(){iniciarAudio();await ac.resume();if(t>DUR-1)t=0;play=true;voz=-1;if(hayMusica)musica.play();$('play').textContent='Pausar'}
function pausar(){play=false;musica.pause();VOZ.forEach(o=>o.a.pause());speechSynthesis.cancel();ac?.suspend();$('play').textContent='Reproducir'}
$('play').onclick=()=>play?pausar():reproducir();
$('barra').oninput=e=>{t=+e.target.value;voz=-1};
$('vol').oninput=e=>{if(master)master.gain.value=e.target.value};
$('full').onclick=()=>cv.requestFullscreen();
$('grabar').onclick=async()=>{if(rec)return;t=0;await reproducir();
 const s=new MediaStream([...cv.captureStream(30).getTracks(),...salida.stream.getTracks()]),partes=[];
 rec=new MediaRecorder(s,{mimeType:'video/webm',videoBitsPerSecond:12e6});rec.ondataavailable=e=>partes.push(e.data);
 rec.onstop=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(partes,{type:'video/webm'}));a.download='un_encuentro_para_recordar.webm';a.click()};
 rec.start(1000);$('aviso').textContent='Grabando: deje esta pestaña visible hasta el final.'};
if(location.protocol==='file:')$('aviso').textContent='Para que funcionen el sonido y la grabación, abra el proyecto con iniciar.bat (ver LEEME.txt).';
requestAnimationFrame(cuadro);
