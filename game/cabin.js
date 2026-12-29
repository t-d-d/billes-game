// What is behind the glass of a car. No seat is really there: for every point of a window the shader follows the line of
// sight into the car and finds the seat, the wheel, the person or the window on the other side that it meets first.
import { thin } from './lean.js';
import * as THREE from 'three';

const F = x => x.toFixed(3);
const LOOK = (o) => `
float slab(vec2 p,vec2 c,vec2 r,float k){vec2 q=abs(p-c)-r+k;return length(max(q,0.))+min(max(q.x,q.y),0.)-k;}
vec3 cabin(vec3 p,vec3 d,float who){
  vec3 inv=1./(abs(d)+1e-4)*sign(d+1e-6);
  // where the line of sight leaves again
  float tx=(sign(d.x)*${F(o.half)}-p.x)*inv.x,ty=((d.y>0.?${F(o.roof)}:${F(o.floor)})-p.y)*inv.y,tz=((d.z>0.?${F(o.back)}:${F(o.front)})-p.z)*inv.z,out_=min(max(tx,.02),min(max(ty,.02),max(tz,.02)));
  vec3 e=p+d*out_,c=vec3(.012);
  if(out_==ty)c=d.y>0.?vec3(.055,.053,.05):vec3(.006);
  else if(e.y>${F(o.belt + 0.03)}&&e.y<${F(o.roof - 0.07)}&&(out_!=tx||abs(e.z-${F(o.pillar)})>.05))c=mix(vec3(.075,.075,.07),vec3(.3,.35,.4),smoothstep(-.12,.1,d.y));
  else c=vec3(.02)+.012*step(e.y,${F(o.belt - 0.05)});
  float best=out_;
  // the dashboard
  float t=(${F(o.belt - 0.02)}-p.y)*inv.y;vec3 q=p+d*t;
  if(t>0.&&t<best&&q.z<${F(o.dash)}&&q.z>${F(o.front)}){best=t;c=vec3(.028)*(1.+.6*step(.5,fract(q.z*9.))*step(abs(q.x),.3));}
  // seats, and heads above some of them
  float rows[${o.rows.length}];${o.rows.map((z, i) => `rows[${i}]=${F(z)};`).join('')}
  for(int i=0;i<${o.rows.length};i++){
    t=(rows[i]-p.z)*inv.z;q=p+d*t;
    if(t<=0.||t>=best)continue;
    vec2 s=vec2(abs(q.x)-${F(o.seat)},q.y);
    float a=slab(s,vec2(0.,${F(o.belt - 0.12)}),vec2(.235,.4),.09),b=slab(s,vec2(0.,${F(o.belt + 0.35)}),vec2(.125,.075),.05),post=slab(vec2(abs(s.x)-.05,s.y),vec2(0.,${F(o.belt + 0.28)}),vec2(.008,.05),.004);
    float m=min(min(a,b),post);
    if(m<0.){best=t;c=mix(${o.trim},vec3(.012),smoothstep(-.03,-.0,m))*(.7+.5*smoothstep(${F(o.belt - 0.2)},${F(o.belt + 0.4)},q.y));}
  }
  // whoever drives, on the right
  if(fract(who)>.3){
    t=(${F(o.rows[0] - 0.14)}-p.z)*inv.z;q=p+d*t;
    if(t>0.&&t<out_){
      vec2 s=q.xy-vec2(${F(o.seat)},0.);float h=length((s-vec2(0.,${F(o.belt + 0.33)}))/vec2(.082,.115))-1.,n=slab(s,vec2(0.,${F(o.belt + 0.03)}),vec2(.21,.19),.12),tone=fract(who*7.31);
      if(h<0.)c=d.z>0.&&s.y<${F(o.belt + 0.37)}?mix(vec3(.42,.25,.17),vec3(.13,.07,.045),step(.7,tone)):mix(vec3(.03,.02,.015),vec3(.16,.12,.08),step(.8,fract(tone*5.)));
      else if(n<0.)c=mix(vec3(.05,.07,.11),mix(vec3(.2,.05,.04),vec3(.25,.24,.22),step(.5,fract(tone*9.))),step(.4,fract(tone*3.)));
    }
  }
  // the steering wheel
  t=(${F(o.dash + 0.13)}-p.z)*inv.z;q=p+d*t;
  if(t>0.&&t<best){float r=length(q.xy-vec2(${F(o.seat)},${F(o.belt - 0.0)}));if(abs(r-.17)<.014||(r<.17&&abs(q.y-${F(o.belt)})<.018))c=vec3(.012);}
  return c;
}`;
// o: half the width, roof, floor, front, back, belt (where the glass begins), pillar, dash, rows of seats, seat (how far out)
export function glassy(m, o) {
  o = { trim: 'vec3(.045,.043,.042)', extra: '', ...o };
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vIn,vEye;\n#ifdef USE_INSTANCING\nattribute float who;\n#endif\nvarying float vWho;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vIn=position;
#ifdef USE_INSTANCING
vWho=who;vEye=(inverse(modelMatrix*instanceMatrix)*vec4(cameraPosition,1.)).xyz;
#else
vWho=0.;vEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vIn,vEye;varying float vWho;' + LOOK(o))
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 seen=cabin(vIn,normalize(vIn-vEye),vWho)*${F(o.tint ?? 0.8)};float line=0.;
${o.extra}
diffuseColor.rgb=vec3(.004);`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=seen*(1.-line);');
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  return m;
}
export const glass = o => glassy(new THREE.MeshStandardMaterial({ color: '#05070a', roughness: 0.045, metalness: 0, envMapIntensity: 1.5, side: THREE.DoubleSide }), o);

// Sixteen number plates, white and yellow. Their years do not exist yet, so none of them is anybody's
let sheet;
export function plates() {
  if (sheet) return sheet;
  const c = document.createElement('canvas'), x = c.getContext('2d'), A = 'ABCDEFGHJKLMNPRSTUVWXY';
  c.width = 512; c.height = 1024;
  let s = 5;
  const r = n => (s = (s * 16807) % 2147483647) % n;
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 54px "Arial Narrow", Arial, sans-serif';
  for (let i = 0; i < 16; i++) {
    const t = `${'GHB'[r(3)]}${A[r(22)]}${30 + r(18)} ${A[r(22)]}${A[r(22)]}${A[r(22)]}`;
    for (const k of [0, 1]) {
      x.fillStyle = k ? '#e0ad1c' : '#e2e2dc'; x.fillRect(k * 256, i * 64, 256, 64);
      x.fillStyle = '#141518'; x.fillText(t, k * 256 + 128, i * 64 + 35, 236);
    }
  }
  const t = thin(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (sheet = t);
}

// Wheels drawn on plain discs: tread, tyre wall, spokes, nuts, and the brake behind. `hub` says where the middle is, so
// that they can turn. r: how big the tyre is
export function rolling(m) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 hub;attribute float turn,who;varying vec4 vHub;varying float vKind;')
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normal;float ct=cos(turn),st=sin(turn);if(hub.z>0.)objectNormal.yz=mat2(ct,-st,st,ct)*objectNormal.yz;')
      .replace('#include <begin_vertex>', 'vec3 transformed=position;vKind=who;vHub=vec4(0.);if(hub.z>0.){vec2 q=position.yz-hub.xy;vHub=vec4(q,hub.z,hub.w);transformed.yz=hub.xy+mat2(ct,-st,st,ct)*q;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vHub;varying float vKind;')
      .replace('#include <color_fragment>', `#include <color_fragment>
if(vHub.z>0.){
  float r=length(vHub.xy)/vHub.z,a=atan(vHub.x,vHub.y),f=fwidth(r)+.004,sort=floor(mod(vKind,1000.)*.37);
  vec3 rubber=vec3(.022),c=rubber;
  if(vHub.w>.5){float w=vHub.w-2.;c=rubber*(.55+.75*step(.25,fract(a*14.+abs(w)*1.5))*step(.12,abs(fract(w*2.+.5)-.5)));}
  else{
    float n=mod(sort,3.)<.5?5.:mod(sort,3.)<1.5?7.:10.,k=abs(fract(a*n/6.28318+.5)-.5)/n*6.28318*r,wide=(n<6.?.085:n<8.?.055:.036)*(1.25-r*.7);
    float spoke=1.-smoothstep(wide-f,wide+f,k),rim=smoothstep(.61-f,.61+f,r),hubcap=1.-smoothstep(.15-f,.15+f,r),nut=1.-smoothstep(.022,.022+f,length(vec2(r-.105,(abs(fract(a*5./6.28318+.5)-.5))/5.*6.28318*r)));
    vec3 alloy=mod(sort,5.)<1.?vec3(.05):vec3(.42,.43,.45),brake=r<.46?vec3(.16,.155,.15)*(.8+.3*step(.5,fract(r*40.))):vec3(.012);
    c=mix(brake,alloy*(.8+.35*smoothstep(wide,0.,k)),max(max(spoke,rim),hubcap));
    c=mix(c,alloy*.35,nut);c*=1.-.7*smoothstep(.012,.0,abs(r-.625));
    float tyre=smoothstep(.665-f,.665+f,r);
    c=mix(c,rubber*(1.+.5*smoothstep(.01,.0,abs(r-.72))+.7*smoothstep(.01,.0,abs(r-.9))+1.6*step(.79,r)*step(r,.85)*step(.45,fract(a*17.))*step(.2,abs(fract(a*.95)-.5))),tyre);
    c=mix(c,vec3(.13,.115,.095),.3*(1.-tyre)*smoothstep(.2,.62,r)+.12*tyre);
  }
  diffuseColor.rgb=c;
}`);
  };
  m.customProgramCacheKey = () => 'rolling';
  return m;
}
