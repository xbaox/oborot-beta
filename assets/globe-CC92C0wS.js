import{n as e}from"./three.module-Cha-ae6O.js";import{$t as t,Q as n,V as r,a as i,en as a,et as o,nt as s,o as c}from"./three.core-D50RXsfu.js";import{a as l,i as u,n as d,o as f}from"./MapScreen-B0DHxi9f.js";var p=Math.PI/180,m=178,h=2.2,g=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]],_=1.7,v=`
uniform mat3 uRot;
uniform vec2 uHalf;
uniform vec2 uMid;
uniform float uR;
uniform float uDpr;
vec4 place(vec3 q) { return vec4((q.xy * uR + uMid) / uHalf, 0.0, 1.0); }
const vec4 AWAY = vec4(2.0, 2.0, 2.0, 1.0);
`,y=`
uniform vec3 uSun;
uniform vec2 uDusk;
float dayAt(float d) { return smoothstep(uDusk.x, uDusk.y, d); }
`,b=`
varying vec2 vPoint;
uniform vec2 uHalf;
uniform vec2 uMid;
void main() {
  vPoint = position.xy * uHalf - uMid;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,x=`
varying vec2 vPoint;
uniform mat3 uBack;
uniform float uR;
uniform float uDpr;
uniform float uFade;
uniform float uGrid;
uniform vec3 uOcean;
uniform vec3 uNight;
uniform vec3 uAir;
uniform vec3 uGlow;
// The theme's strengths: the air, the warm dusk, the sun's glint, the dark of the rim.
uniform vec4 uTone;
${y}
void main() {
  vec2 p = vPoint / uR;
  float r = length(p);
  vec4 color = vec4(0.0);
  // The sun in the axes of the screen: uSun · uBack.
  vec3 sun = uSun * uBack;
  if (r > 0.985) {
    // The air outside: brighter over the day's edge.
    vec2 dir = p / r;
    float lit = smoothstep(-0.45, 0.55, dot(dir, sun.xy));
    float h = pow(clamp(1.0 - (r - 1.0) / 0.085, 0.0, 1.0), 2.4) * mix(0.22, 0.85, lit);
    float a = h * uTone.x;
    color = vec4(uAir * a, a);
  }
  if (r < 1.0) {
    vec3 q = vec3(p, sqrt(1.0 - r * r));
    vec3 n = uBack * q;
    float d = dot(q, sun);
    float day = dayAt(d);
    vec3 o = mix(uNight, uOcean, day);
    float dusk = (d + 0.03) / 0.12;
    o = mix(o, uGlow, exp(-dusk * dusk) * uTone.y);
    o *= mix(uTone.w, 1.03, q.z);
    // The sun's glint on the water.
    o += pow(max(0.0, dot(q, normalize(sun + vec3(0.0, 0.0, 1.0)))), 70.0) * uTone.z * day;
    // Parallels and meridians every 15°, hardly seen.
    float lat = asin(clamp(n.y, -1.0, 1.0)) / 0.2617994;
    float lon = atan(n.x, n.z) / 0.2617994;
    float w = 0.55 / (uR * 0.2617994) / max(q.z, 0.25);
    float wl = w / max(sqrt(1.0 - n.y * n.y), 0.2);
    float grid = max(1.0 - smoothstep(0.0, w, abs(fract(lat + 0.5) - 0.5)),
                     1.0 - smoothstep(0.0, wl, abs(fract(lon + 0.5) - 0.5)));
    o = mix(o, uAir, grid * uGrid * q.z);
    // The air seen through at the rim.
    float rim = pow(1.0 - q.z, 2.6);
    o = mix(o, uAir, rim * mix(0.22, 0.62, day));
    float edge = clamp((1.0 - r) * uR * uDpr / 1.5, 0.0, 1.0);
    color = mix(color, vec4(clamp(o, 0.0, 1.0), 1.0), edge);
  }
  gl_FragColor = color * uFade;
}`,S=`
attribute vec3 aOff;
attribute vec3 aUv;
uniform float uSpread;
varying vec3 vUv;
varying float vFade;
${v}
void main() {
  vec3 q = uRot * (position + aOff * uSpread);
  float z = (uRot * position).z;
  vUv = aUv;
  vFade = smoothstep(0.0, 0.25, z);
  gl_Position = z > 0.0 ? place(q) : AWAY;
}`,C=`
uniform vec3 uAccent;
uniform float uWater;
uniform float uFade;
varying vec3 vUv;
varying float vFade;
void main() {
  // vUv.xy in units of σ·√2: exp(-d/σ²) with d ≈ θ²/2.
  float a = min(vUv.z * exp(-dot(vUv.xy, vUv.xy)), 1.0) * uWater * vFade * uFade;
  gl_FragColor = vec4(uAccent * a, a);
}`,w=`
attribute vec2 aZone;
uniform float uDot;
uniform float uPart;
uniform float uFade;
uniform float uReach;
uniform vec3 uLand;
uniform vec3 uLandNight;
uniform vec3 uAccent;
uniform vec3 uBright;
uniform vec2 uTint;
varying vec4 vColor;
varying float vSize;
${v}
${y}
void main() {
  vec3 q = uRot * position;
  if (q.z < 0.0) {
    gl_Position = AWAY;
    gl_PointSize = 0.0;
    vSize = 1.0;
    vColor = vec4(0.0);
    return;
  }
  gl_Position = place(q);
  float day = dayAt(dot(position, uSun));
  // The zone grows from its city: e^(-d/σ²) with σ times less is the same glow to a power.
  float t = aZone.y > 0.0 ? min(aZone.y * pow(aZone.x / aZone.y, uReach), 1.0) : 0.0;
  vec3 c = mix(uLandNight, uLand, day);
  c = mix(c, mix(uAccent, uBright, smoothstep(0.7, 1.0, t)), smoothstep(0.08, 0.95, t) * uTint.x);
  // A lighter line along the zone's edge.
  float rim = smoothstep(0.16, 0.24, t) * (1.0 - smoothstep(0.24, 0.36, t));
  c = mix(c, uBright, rim * uTint.y);
  gl_PointSize = (1.15 + 0.95 * q.z) * uDot * (1.0 + 0.22 * smoothstep(0.1, 1.0, t)) * uDpr;
  vSize = gl_PointSize;
  float a = (0.3 + 0.7 * q.z) * smoothstep(0.0, 0.18, q.z) * (0.7 + 0.3 * day + 0.15 * t + 0.25 * rim);
  vColor = vec4(c, min(a, 1.0) * uFade * uPart);
}`,T=`
varying vec4 vColor;
varying float vSize;
void main() {
  float r = length(gl_PointCoord * 2.0 - 1.0);
  float a = vColor.a * (1.0 - smoothstep(1.0 - 2.2 / max(vSize, 2.2), 1.0, r));
  gl_FragColor = vec4(vColor.rgb * a, a);
}`,E=`
attribute float aLight;
uniform float uLampSize;
uniform float uFade;
varying float vLight;
${v}
uniform vec3 uSun;
void main() {
  vec3 q = uRot * position;
  float night = 1.0 - smoothstep(-0.16, 0.05, dot(position, uSun));
  if (q.z < 0.02 || night < 0.01) {
    gl_Position = AWAY;
    gl_PointSize = 0.0;
    vLight = 0.0;
    return;
  }
  gl_Position = place(q);
  gl_PointSize = (2.0 + 6.0 * aLight) * uLampSize * uDpr * (0.55 + 0.45 * q.z);
  vLight = night * (0.22 + 0.78 * aLight) * smoothstep(0.02, 0.2, q.z) * uFade;
}`,D=`
uniform vec3 uLamp;
varying float vLight;
void main() {
  float r = length(gl_PointCoord * 2.0 - 1.0);
  float a = (exp(-r * r * 5.0) + 0.6 * exp(-r * r * 40.0)) * vLight * (1.0 - smoothstep(0.85, 1.0, r));
  gl_FragColor = vec4(uLamp * a, 0.0);
}`,O=`
attribute vec2 aCity;
uniform float uFade;
uniform float uFocus;
varying vec2 vCity;
varying float vSide;
varying float vFade;
${v}
void main() {
  vec3 q = uRot * position;
  // aCity: the radius of the point; 1 — the city in focus, 2 — one's own without an avatar.
  vSide = aCity.y >= 2.0 ? aCity.x * 2.0 + 16.0 : aCity.x * 2.0 + 2.0;
  vCity = aCity;
  vFade = smoothstep(0.08, 0.26, q.z) * uFade;
  if (mod(aCity.y, 2.0) < 1.0) vFade *= 1.0 - 0.8 * uFocus;
  gl_Position = q.z > 0.08 ? place(q) : AWAY;
  gl_PointSize = q.z > 0.08 ? vSide * uDpr : 0.0;
}`,k=`
uniform vec3 uAccent;
uniform vec3 uMe;
uniform float uDpr;
varying vec2 vCity;
varying float vSide;
varying float vFade;
void main() {
  float d = length(gl_PointCoord - 0.5) * vSide;
  float core = clamp((vCity.x - d) * uDpr + 0.5, 0.0, 1.0);
  float white = clamp((vCity.x * 0.42 - d) * uDpr + 0.5, 0.0, 1.0);
  vec4 c = vec4(mix(uAccent, vec3(1.0), white), 1.0) * core;
  if (vCity.y >= 2.0) {
    float ring = clamp((1.0 - abs(d - vCity.x - 5.0)) * uDpr + 0.5, 0.0, 1.0);
    c = mix(c, vec4(uMe, 1.0), ring);
  }
  gl_FragColor = c * vFade;
}`,A=([e,t,n])=>[e,t,n],j=([e,t,n],r)=>[e,t,n].map(e=>e+(1-e)*r);function M(v){let y=new e({canvas:v,alpha:!0,antialias:!1,powerPreference:`low-power`});y.setClearColor(0,0),y.sortObjects=!1;let M=new t,N=new n,P={w:1,h:1,dpr:1,cx:.5,cy:.5,r:1},F=!1,I=e=>({value:e}),L={uRot:I(new Float32Array(9)),uBack:I(new Float32Array(9)),uHalf:I([1,1]),uMid:I([0,0]),uR:I(1),uDpr:I(1),uFade:I(0),uFocus:I(0),uSun:I([0,0,1]),uDusk:I([-.2,.26]),uGrid:I(0),uOcean:I([1,1,1]),uNight:I([1,1,1]),uAir:I([1,1,1]),uGlow:I([1,.62,.38]),uTone:I([.5,.045,.14,.9]),uLand:I([1,1,1]),uLandNight:I([1,1,1]),uAccent:I([0,.5,1]),uBright:I([.4,.7,1]),uTint:I([.7,.45]),uWater:I(.09),uSpread:I(0),uReach:I(1),uLamp:I([1,.6,.2]),uLampSize:I(1),uMe:I([0,0,0])},R=(e,t,n={})=>new a({vertexShader:e,fragmentShader:t,transparent:!0,premultipliedAlpha:!0,depthTest:!1,depthWrite:!1,blending:1,uniforms:{...L,...n}}),z=e=>(e.frustumCulled=!1,M.add(e),e);z(new r(new o(2,2),R(b,x)));let B=z(new r(new c,R(S,C))),V=()=>{let e={uDot:I(1),uPart:I(0)},t=z(new s(new c,R(w,T,e)));return t.visible=!1,{points:t,own:e,here:!1}},H={far:V(),near:V()},U=z(new s(new c,R(E,D))),W=z(new s(new c,R(O,k)));U.visible=B.visible=W.visible=!1;let G=(e,t)=>{e.geometry.dispose();let n=new c;for(let[e,[r,a]]of Object.entries(t))n.setAttribute(e,new i(r,a));e.geometry=n,e.visible=Object.values(t).every(([e])=>e.length>0)};return{kind:`webgl`,setLand(e,t,n){G(H[e].points,{position:[t,3],aZone:[n,2]}),H[e].here=!0},setZones(e,t){if(!H[e].here)return;let n=H[e].points.geometry.getAttribute(`aZone`);n.set(t),n.needsUpdate=!0},setLamps(e){let t=e.length/4,n=new Float32Array(t*3),r=new Float32Array(t);for(let i=0;i<t;i++)n.set(e.subarray(i*4,i*4+3),i*3),r[i]=e[i*4+3]??0;G(U,{position:[n,3],aLight:[r,1]})},setCities(e){let t=[...e].sort((e,t)=>e.n-t.n),n=new Float32Array(t.length*3),r=new Float32Array(t.length*2),i=new Float32Array(t.length*18),a=new Float32Array(t.length*18),o=new Float32Array(t.length*18);t.forEach((e,t)=>{let s=e.lat*p,c=e.lon*p,l=[Math.cos(s)*Math.sin(c),Math.sin(s),Math.cos(s)*Math.cos(c)],u=[Math.cos(c),0,-Math.sin(c)],m=[-Math.sin(s)*Math.sin(c),Math.cos(s),-Math.sin(s)*Math.cos(c)];n.set(l,t*3),r.set([d(e.n),+!!e.chosen+(e.me?2:0)],t*2);let{sigma:_,weight:v}=f(e.n),y=_*Math.SQRT2*h;g.forEach(([e,n],r)=>{let s=t*18+r*3;i.set(l,s);for(let t=0;t<3;t++)a[s+t]=((u[t]??0)*e+(m[t]??0)*n)*y;o.set([e*h,n*h,v],s)})}),G(W,{position:[n,3],aCity:[r,2]}),G(B,{position:[i,3],aOff:[a,3],aUv:[o,3]})},setColors(e){F=!0,L.uOcean.value=A(e.ocean),L.uNight.value=A(e.oceanNight),L.uAir.value=A(e.air),L.uLand.value=A(e.landDay),L.uLandNight.value=A(e.landNight),L.uAccent.value=A(e.accent),L.uBright.value=j(e.accent,e.dark?.5:.28),L.uLamp.value=A(e.lamp),L.uMe.value=A(e.me),L.uDusk.value=e.dark?[-.12,.2]:[-.2,.26],L.uTone.value=e.dark?[.62,.055,.22,.78]:[.5,.045,.14,.9],L.uTint.value=e.dark?[.82,.55]:[.7,.45],L.uWater.value=e.dark?.11:.09},resize(e){P=e,y.setPixelRatio(e.dpr),y.setSize(e.w,e.h,!1),L.uHalf.value=[e.w/2,e.h/2],L.uMid.value=[e.cx-e.w/2,e.h/2-e.cy],L.uDpr.value=e.dpr},draw(e,t){if(!F)return;let n=u(P,e.zoom),r=l(e);L.uRot.value=r;let i=e=>r[e]??0;L.uBack.value=new Float32Array([i(0),i(3),i(6),i(1),i(4),i(7),i(2),i(5),i(8)]),L.uR.value=n,L.uFade.value=t.fade,L.uFocus.value=t.focus,L.uSun.value=t.sun,L.uGrid.value=.065*Math.max(.4,Math.min(1.2,1.6-e.zoom*.25));let a=Math.max(.05,t.bloom)/Math.sqrt(Math.max(1,e.zoom/1.6));L.uSpread.value=a,L.uReach.value=1/(a*a);let o=n/m;L.uLampSize.value=Math.sqrt(o);let s=H.near.here?Math.max(0,Math.min(1,(e.zoom-_)/.8))*t.dense:0,c=2.05*o**.62;H.far.own.uPart.value=1-s,H.far.own.uDot.value=c,H.far.points.visible=H.far.here&&s<1,H.near.own.uPart.value=s,H.near.own.uDot.value=c*.56,H.near.points.visible=s>0,y.render(M,N)},dispose(){for(let e of M.children)e.geometry.dispose(),e.material.dispose();y.dispose(),y.forceContextLoss()}}}export{M as createGlobeGL};