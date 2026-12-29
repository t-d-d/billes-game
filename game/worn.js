// Things that have been used: dust near the ground, small marks, and the gaps between panels, worked out for every point
// from its place on the model. Pictures would do the same, but these need no download.
import { thin } from './lean.js';
import * as THREE from 'three';
import { GRIT } from './ground.js';

// seams: lines of code that raise `seam` (a gap between panels) or change `c` (the colour there). at is the place, n the way
// the surface faces. dirt: how much dust, from which height down it lies
export function worn(m, { seams = '', dirt = 0.5, low = 0.6, grain = 0.1, size = 3, shine = '' } = {}) {
  const was = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    was?.call(m, s, r);
    s.uniforms.grit = { value: GRIT };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOn,vFace;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOn=position;vFace=normal;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vOn,vFace;uniform sampler2D grit;float seam,dusty,wornBy;
float ln(float d,float w){float f=fwidth(d)+.00002;return (1.-smoothstep(w,w+f*1.3,abs(d)))*min(1.,w*2.5/max(f,.0001));}
float in_(float x,float a,float b){float w=fwidth(x)+.0005;return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
float ring(vec2 p,vec2 r,float w){float k=length(p/r);return ln((k-1.)*min(r.x,r.y),w);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 at=vOn,n=normalize(vFace),c=diffuseColor.rgb;seam=0.;float ax=abs(at.x);
vec3 way=abs(n);vec2 on=way.y>max(way.x,way.z)?at.xz:way.x>way.z?at.zy:at.xy;
vec3 g1=texture2D(grit,on*${(size * 0.21).toFixed(3)}).rgb,g2=texture2D(grit,on*${size.toFixed(2)}+.37).rgb;
float blot=g1.g,fine=g2.r;
${seams}
c*=1.+(fine-.5)*${(grain * 2).toFixed(3)};
c*=1.-.82*clamp(seam,0.,1.);
dusty=clamp(${dirt.toFixed(2)}*smoothstep(${low.toFixed(2)},${(low * 0.3).toFixed(2)},at.y+(blot-.5)*.5)*(.5+fine)+${(dirt * 0.16).toFixed(3)}*smoothstep(.45,.7,blot)*(.5+.5*n.y),0.,.85);
c=mix(c,vec3(.17,.145,.115),dusty);wornBy=clamp(seam,0.,1.);
diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+dusty*.6+wornBy*.5+(fine-.5)*.12,.03,1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor*=1.-dusty*.8;')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_CLEARCOAT
material.clearcoat*=1.-clamp(dusty*1.3+wornBy,0.,1.);
#endif
${shine}`);
  };
  m.customProgramCacheKey = () => seams + dirt + low + grain + size + shine;
  return m;
}

// A number plate. The letters are ours and belong to nobody
let plates = {};
export function plate(back) {
  if (plates[back]) return plates[back];
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = 256; c.height = back === 'square' ? 192 : 56;
  x.fillStyle = back ? '#e3b21f' : '#e4e4de'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#16171a'; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (back === 'square') { x.font = 'bold 92px Arial, sans-serif'; x.fillText('BR44', 128, 54); x.fillText('HTN', 128, 142); }
  else { x.font = 'bold 50px Arial, sans-serif'; x.fillText('BR44 HTN', 128, 31, 236); }
  x.strokeStyle = '#4a3f1c'; x.lineWidth = 4; x.strokeRect(1, 1, 254, c.height - 2);
  const t = thin(new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (plates[back] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }));
}
