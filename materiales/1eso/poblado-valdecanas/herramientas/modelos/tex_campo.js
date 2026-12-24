// Dibuja en un canvas las láminas de cereal, leguminosa, pasto y hojas, y el perfil de las sierras.
// Uso: node tex_campo.js  →  campo-raw.png, hojas-raw.png, sierras-raw.png (los remata tex_campo.py)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch(),p=await b.newPage();
const r=await p.evaluate(()=>{
 let s=7;const q=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;},R=(a,b)=>a+(b-a)*q();
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;},rgb=(c,k=1)=>`rgb(${c.map(v=>Math.min(255,v*k)|0)})`;
 const S=1024,c=cv(S*4,S),g=c.getContext('2d');g.lineCap='round';
 const curva=(x0,h,dx,dob)=>t=>[x0+dx*t+dob*t*t*t,S-h*t+Math.abs(dob)*.35*Math.pow(t,5)];
 const cinta=(f,w0,w1,col,k0,k1,n=14,t0=0)=>{for(let i=0;i<n;i++){const a=t0+(1-t0)*i/n,b2=t0+(1-t0)*(i+1.3)/n,A=f(a),B=f(Math.min(1,b2)),m=i/n;g.strokeStyle=rgb(col,k0+(k1-k0)*m);g.lineWidth=w0+(w1-w0)*m;g.beginPath();g.moveTo(...A);g.lineTo(...B);g.stroke();}};
 const tile=(i,f)=>{g.save();g.beginPath();g.rect(i*S+2,0,S-4,S);g.clip();g.translate(i*S,0);f();g.restore();};
 const espiga=(f,t0,L,col,barbas,gr)=>{const P=f(1),Q=f(.97),a=Math.atan2(P[1]-Q[1],P[0]-Q[0]);const n=11;
   for(const l of[-1,1])for(let k=0;k<n;k++){const d=L*k/n,x=P[0]+Math.cos(a)*d,y=P[1]+Math.sin(a)*d,ab=a+l*(barbas>1?.13:.24)+R(-.05,.05),lb=L*(barbas>1?1.25:.6)*R(.8,1.1);g.strokeStyle=rgb(col,.85+q()*.3);g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(ab)*lb*.5,y+Math.sin(ab)*lb*.5,x+Math.cos(ab-l*.05)*lb,y+Math.sin(ab-l*.05)*lb+lb*.04);g.stroke();}
   for(let k=0;k<n;k++)for(const l of[-1,1]){const tp=k>n-4?(n-k)/4*.7+.2:k<1?.75:1,d=L*(k+.4*(l>0))/n,x=P[0]+Math.cos(a)*d-Math.sin(a)*l*gr*.42*tp,y=P[1]+Math.sin(a)*d+Math.cos(a)*l*gr*.42*tp;g.fillStyle=rgb(col,(l>0?1.08:.78)*(.9+q()*.25));g.beginPath();g.ellipse(x,y,L/n*1.05,gr*.36*tp+1.5,a+l*.42,0,7);g.fill();}};
 const cereal=(tonos,alto,barbas)=>{for(let k=0;k<46;k++){const z=k/46,col=tonos[q()*tonos.length|0],h=S*alto*R(.80,1)*(.93+.07*z),L=R(74,98),f=curva(R(50,S-50),h,R(-40,40),R(-34,34)*barbas),luz=.55+.5*z;
     cinta(f,8,5.5,col,luz*.55,luz*1.0);
     if(q()<.6){const t=R(.25,.6),B=f(t),l=q()<.5?-1:1,le=R(70,150);const h2=u=>[B[0]+l*le*u*.8,B[1]-le*.55*u*(1.35-1.25*u)+le*.5*u*u];cinta(h2,9,1.5,col,luz*.8,luz*.95,10);}
     espiga(f,1,L,col.map((v,i)=>v*luz*[1.05,1,.92][i]),barbas,barbas>1?14:17);}};
 tile(0,()=>cereal([[206,176,112],[196,164,98],[214,188,128],[182,150,92]],.80,1));
 tile(1,()=>cereal([[222,196,136],[208,180,118],[196,170,104],[228,206,150]],.74,2));
 tile(2,()=>{for(let k=0;k<30;k++){const z=k/30,sec=q(),col=sec<.4?[150,140,78]:[108,122,62],h=S*R(.45,.93),f=curva(R(180,S-180),h,R(-230,230),R(-60,60)),l0=.5+.55*z;cinta(f,8,3,[132,120,70],l0*.6,l0);
     for(let t=.12;t<1;t+=.10){const B=f(t);for(const l of[-1,1]){const an=l*R(.5,1.2)-1.57,le=R(48,96);for(let u=0;u<4;u++){const x=B[0]+Math.cos(an)*le*(u+.5)/3.4,y=B[1]+Math.sin(an)*le*(u+.5)/3.4;for(const w of[-1,1]){g.fillStyle=rgb(col,l0*(.7+q()*.5));g.beginPath();g.ellipse(x+w*9*Math.sin(an),y-w*9*Math.cos(an),15,7.5,an+w*.9,0,7);g.fill();}}
       if(q()<.28){g.fillStyle=rgb([182,158,92],l0*(.8+q()*.4));g.beginPath();g.ellipse(B[0]+l*14,B[1]+18,24,7,1.3*l,0,7);g.fill();}}}}});
 tile(3,()=>{for(let k=0;k<150;k++){const z=k/150,v=q(),col=v<.24?[122,132,68]:v<.6?[196,172,104]:[176,150,86],h=S*Math.pow(R(.25,.97),1.15),f=curva(S/2+R(-300,300)*(.5+.5*q()),h,R(-170,170),R(-150,150)),l0=.45+.62*z;cinta(f,R(6,10),1.6,col,l0*.5,l0*1.08);
     if(v>.55&&h>S*.6)for(let i=0;i<9;i++){const B=f(1-i*.022);g.fillStyle=rgb(col,l0*(.95+q()*.35));g.beginPath();g.ellipse(B[0]+(i%2?5:-5),B[1],9,3.6,-1.2+(i%2?.6:-.6),0,7);g.fill();}}});
 // ramitas: encina (hoja pequeña y coriácea), alcornoque, ribera (hoja alargada), jara-retama
 const H=512,c2=cv(H*4,H),e=c2.getContext('2d');
 const rama=(i,n,la,an,cols,nerv)=>{e.save();e.beginPath();e.rect(i*H+2,2,H-4,H-4);e.clip();e.translate(i*H,0);
   const hoja=(x,y,a,k,l)=>{const L=la*k,W=an*k,col=cols[q()*cols.length|0];e.save();e.translate(x,y);e.rotate(a);
      for(const lado of[-1,1]){e.fillStyle=rgb(col,l*(lado>0?1.12:.84));e.beginPath();e.moveTo(0,0);e.quadraticCurveTo(L*.42,lado*W*1.25,L,0);e.closePath();e.fill();}
      e.strokeStyle=rgb(nerv,l);e.lineWidth=1.4;e.beginPath();e.moveTo(0,0);e.lineTo(L*.94,0);e.stroke();e.restore();};
   for(let k=0;k<n;k++){const z=k/n,ab=R(-1.05,1.05),f=t=>[H/2+Math.sin(ab)*t*H*.50,H*.97-Math.cos(ab*.72)*t*H*.80+R(-2,2)];e.strokeStyle='#4b3b28';e.lineWidth=4;e.beginPath();e.moveTo(...f(0));e.lineTo(...f(.9));e.stroke();
     for(let t=.16;t<1.02;t+=.095)for(const l of[-1,1]){const B=f(t);hoja(B[0],B[1],-1.57+ab*.8+l*R(.45,1.2),R(.75,1.2),(.52+.58*z)*R(.82,1.18));}}e.restore();};
 rama(0,9,58,20,[[92,108,66],[104,120,76],[80,96,56],[122,132,92]],[150,156,112]);
 rama(1,9,66,22,[[112,128,74],[126,140,84],[98,114,62],[142,150,98]],[166,170,116]);
 rama(2,9,84,17,[[112,142,66],[128,156,78],[98,126,56],[150,170,102]],[176,188,122]);
 rama(3,13,50,11,[[96,110,62],[110,122,70],[84,98,54],[128,132,80]],[140,142,92]);
 // sierras (Gredos al norte, u = 0,5): alturas aparentes calculadas de forma aproximada
 const hs=(i,j)=>{const v=Math.sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v);},n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),a=x-i,d=y-j,u=a*a*(3-2*a),v=d*d*(3-2*d);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v;},fb=(x,y)=>n2(x,y)*.55+n2(x*2.1+5,y*2.1+1)*.3+n2(x*4.3+9,y*4.3+7)*.15;
 const W=4096,A=512,c3=cv(W,A),m=c3.getContext('2d');const norte=u=>Math.exp(-(((u-.5)/.15)**2)),sur=u=>Math.exp(-(((u<.5?u:1-u)/.13)**2)),HZ=A*.138;
 const cresta=u=>HZ+A*(.012+.03*fb(u*9,3)+.21*norte(u)*(.38+.72*Math.pow(fb(u*30,1),1.1)+.14*(fb(u*120,5)-.5))+.115*sur(u)*(.12+1.05*Math.pow(fb(u*26,8),1.3)+.12*(fb(u*90,4)-.5)));
 const id=m.createImageData(W,A),d=id.data,capas=[[u=>HZ+A*(.004+.035*norte(u)+.03*sur(u)+.022*fb(u*14,4)+.008*fb(u*70,8)),[146,158,152]],[u=>HZ+A*(.012*fb(u*24,7)+.005*fb(u*110,2)),[152,156,130]]];
 for(let x=0;x<W;x++){const u=x/W,t0=A-cresta(u),t1=A-capas[0][0](u),t2=A-capas[1][0](u);for(let y=Math.max(0,Math.floor(t0));y<A;y++){const k=(y*W+x)*4;let v,al=Math.min(1,y+1-t0);
   const w=y-t0,qq=1-Math.abs(2*fb(x*.022+w*.012,w*.010+2)-1),l=.80+.42*(qq-.55)+.16*(fb(x*.09-w*.05,w*.06)-.5),hz=Math.min(1,w/(A*.2)),nv=(A-y-HZ)/A>.17&&qq<.5&&fb(x*.05,w*.08+9)>.6?.35:0;
   v=[112,128,152].map((z,i)=>{let a=z*l;a+=([236,240,246][i]-a)*nv;return a+([168,180,194][i]-a)*hz*.75;});
   for(const [T,col,ka] of[[t1,capas[0][1],.05],[t2,capas[1][1],.09]])if(y>T){const kk=Math.min(1,y-T),lz=.93+.16*(fb(x*ka*1.6,y*ka*2.2+T)-.5);v=v.map((a,i)=>a+(col[i]*lz-a)*kk);}
   const b=(y-(A-HZ-A*.004))/(A*.054);if(b>0)al*=Math.max(0,1-b);d[k]=v[0];d[k+1]=v[1];d[k+2]=v[2];d[k+3]=al*255;}}
 m.putImageData(id,0,0);
 return[c,c2,c3].map(x=>x.toDataURL('image/png'));});
['campo','hojas','sierras'].forEach((n,i)=>fs.writeFileSync(n+'-raw.png',Buffer.from(r[i].split(',')[1],'base64')));await b.close();})();
