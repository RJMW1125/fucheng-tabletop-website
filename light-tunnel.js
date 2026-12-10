/* Light Tunnel shader: Copyright (c) 2026 David Haz / React Bits.
 * Adapted for the Fucheng website; see THIRD_PARTY_NOTICES.txt and assets/REACTBITS-LICENSE.txt.
 */
(()=>{
'use strict';
const INTRO_SECONDS = 1.8;

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uCenter;
uniform float uScale;
uniform float uRatio;
uniform float uTime;
uniform float uDrift;
uniform vec2 uSteer;
uniform float uBend;
uniform float uCount;
uniform float uSwing;
uniform float uWave;
uniform float uWidth;
uniform float uPulseWidth;
uniform float uHead;
uniform float uTail;
uniform float uChance;
uniform float uSpacing;
uniform float uPulseSpeed;
uniform float uFlow;
uniform float uHalo;
uniform float uGlow;
uniform float uBrightness;
uniform float uVariance;
uniform float uBody;
uniform float uFadeNear;
uniform float uFadeFar;
uniform vec3 uCable;
uniform vec3 uPulse;
uniform vec3 uTunnel;
uniform vec3 uSurge;
uniform float uReveal;
uniform float uGrain;
uniform float uSeed;
uniform float uLight;
uniform float uOpacity;
out vec4 outColor;

const float TAU = 6.2831853;

vec3 inkOf(vec3 color, float depthOfInk) {
  float luma = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float peak = max(color.r, max(color.g, color.b));
  float chroma = (peak - min(color.r, min(color.g, color.b))) / max(peak, 0.001);
  return color * min(1.0, mix(depthOfInk, depthOfInk * 1.7, chroma) / max(luma, 0.001));
}

float hash(float n) {
  return fract(sin(n * 127.1 + uSeed * 311.7) * 43758.5453);
}

vec2 bendAt(float depth) {
  float reach = 1.0 - exp(-max(depth, 0.0) * 0.55);
  vec2 wobble = vec2(sin(uDrift * 0.37 + depth * 0.31), cos(uDrift * 0.29 + depth * 0.23)) * uBend;
  return (wobble + uSteer) * reach;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution - uCenter) / uScale;
  float depth = -log(max(length(p), 1e-5));
  vec2 q = p;
  for (int i = 0; i < 4; i++) {
    q = p - bendAt(depth);
    depth = -log(max(length(q), 1e-5));
  }
  float r = length(q);
  float px = r * uScale;
  float turn = atan(q.y, q.x) / TAU;
  float s = turn - uSwing - uWave * sin(depth * 1.2 + uDrift * 0.5);
  float cell = floor(s * uCount);
  float spacing = TAU * px / uCount;
  float near = smoothstep(0.55, 1.25, r);
  float width = uWidth * (1.0 + near * 1.2);
  float soft = uRatio * (0.55 + near * 0.9);
  float tight = uRatio * uHalo * (1.0 + near);
  float wide = tight * 4.5;

  float lines = 0.0;
  float body = 0.0;
  vec3 glow = vec3(0.0);
  float strokes = 0.0;
  for (int k = -3; k <= 3; k++) {
    float i = cell + float(k);
    float id = mod(i, uCount);
    float h1 = hash(id);
    float h2 = hash(id + 17.0);
    float h3 = hash(id + 41.0);
    float h4 = hash(id + 73.0);
    float center = (i + 0.5 + (h1 - 0.5) * 0.55) / uCount;
    center += 0.12 * sin(depth * (0.8 + h2 * 0.9) + uDrift * (0.4 + h3 * 0.5) + h4 * TAU) / uCount;
    float d = abs(s - center) * TAU * px;
    float shade = 1.0 + uVariance * (h3 - 0.5) * 0.9;
    float reach = smoothstep(spacing * 2.4, spacing * 1.4, d);

    lines += smoothstep(width + soft, width - soft, d) * shade;
    body += exp(-d / max(spacing * 0.22, 0.001)) * shade * reach;

    float x = depth * uSpacing + uTime * uPulseSpeed * (0.55 + h2 * 0.6) * uFlow + h4 * 7.0;
    float lead = (fract(x) - 0.5) / uSpacing * uFlow;
    float lit = step(hash(id * 3.7 + floor(x) * 13.1), uChance);
    float limit = 0.5 / uSpacing;
    float head = exp(-pow(max(-lead, 0.0) / uHead, 2.0)) * smoothstep(-limit, -limit * 0.8, lead);
    float tail = exp(-max(lead, 0.0) / uTail) * smoothstep(limit, limit * 0.55, lead);
    float pulse = (lead < 0.0 ? head : tail) * lit;
    float ring = uSurge.y * exp(-pow((depth - uSurge.x) / uSurge.z, 2.0));
    pulse = max(pulse, ring);
    float hot = pulse * (lead < 0.0 ? 1.0 : exp(-max(lead, 0.0) / (uTail * 0.35)));

    float core = uPulseWidth * width + 0.35 * uRatio;
    float stroke = smoothstep(core + soft, core - soft, d);
    float bloom = (exp(-d / tight) * 0.7 + exp(-d / wide) * 0.18) * uGlow * reach;
    vec3 tint = mix(uPulse, vec3(1.0), hot * 0.55 * (1.0 - uLight));
    glow += tint * pulse * (stroke * 1.5 + bloom) * shade;
    strokes += pulse * stroke * shade;
  }

  float lod = smoothstep(4.0, 1.2, spacing);
  float average = min(2.0 * uWidth / max(spacing, 0.001), 1.0);
  lines = mix(lines, average, lod);
  glow = mix(glow, uPulse * average * 0.6 * uChance, lod);
  strokes = mix(strokes, average * 0.6 * uChance, lod);
  body = mix(body, 1.0, lod) * uBody;

  float rr = r * 0.25;
  float fade = smoothstep(0.0, uFadeNear, rr) * smoothstep(uFadeFar, uFadeFar * 0.55, rr);
  fade *= smoothstep(uReveal - 0.6, uReveal, depth);

  float grain = 1.0;
  if (uGrain > 0.0) {
    grain += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + uTime * 7.0) * 43758.5453) - 0.5) * uGrain * 4.0;
  }

  if (uLight > 0.5) {
    float hairline = clamp(lines * 0.26 + body * 0.2, 0.0, 1.0);
    float stroke = clamp(strokes * 1.6, 0.0, 1.0);
    float haze = clamp(length(glow) * 0.12, 0.0, 0.25);
    float ink = clamp(hairline + stroke + haze, 0.0, 1.0) * fade * uOpacity * grain;
    vec3 tone = mix(inkOf(uCable, 0.3), inkOf(uPulse, 0.16), clamp(stroke + haze * 2.0, 0.0, 1.0));
    tone = mix(tone, inkOf(uTunnel, 0.3), clamp(body * uBody, 0.0, 1.0) * 0.5);
    outColor = vec4(tone * ink, ink);
    return;
  }

  vec3 light = (uCable * lines * 0.12 + uTunnel * body * 0.35 + glow) * uBrightness * fade * grain;
  vec3 mapped = (1.0 - exp(-light * 1.4)) * uOpacity;
  outColor = vec4(mapped, max(mapped.r, max(mapped.g, mapped.b)));
}`;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const link = gl => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, 'aPosition');
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, uniforms };
};



const host=document.getElementById('lightTunnel');
const motionButton=document.getElementById('backgroundMotion');
if(!host)return;
const canvas=document.createElement('canvas');
canvas.setAttribute('aria-hidden','true');
host.append(canvas);
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const coarse=window.matchMedia('(pointer: coarse)');
let gl;
try{gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});}catch(_){gl=null;}
const fallback=()=>{host.dataset.state='fallback';canvas.hidden=true;if(motionButton)motionButton.hidden=true;};
if(!gl){fallback();return;}
const compiled=link(gl);
if(!compiled){fallback();return;}
const u=compiled.uniforms;
const buffer=gl.createBuffer(),vao=gl.createVertexArray();
if(!buffer||!vao){fallback();return;}
gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
const color=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
const cable=color('#a88c59'),pulse=color('#eed9a8'),tunnel=color('#27747b');
let raf=0,lastPaint=0,time=0,drift=0,reveal=reduce.matches?1:0,frames=0,manualPause=false,lost=false;
let mobile=innerWidth<=800,targetMs=1000/(mobile?24:30);
const pointer={x:0,y:0},steer={x:0,y:0};
const savedData=!!navigator.connection?.saveData;
const isStatic=()=>reduce.matches||savedData||manualPause;
function syncState(){
  host.dataset.state=lost?'fallback':reduce.matches?'reduced-motion':savedData?'save-data':manualPause?'paused':'animated';
  if(motionButton){motionButton.disabled=reduce.matches||savedData;motionButton.setAttribute('aria-pressed',String(!isStatic()));motionButton.textContent=reduce.matches||savedData?'背景靜態顯示':manualPause?'播放背景動態':'暫停背景動態';}
}
function render(){
  if(lost)return;
  const width=canvas.width,height=canvas.height,ratio=width/Math.max(1,host.clientWidth),minSide=Math.min(width,height);
  const eased=reveal*reveal*(3-2*reveal);
  gl.viewport(0,0,width,height);gl.useProgram(compiled.program);gl.bindVertexArray(vao);
  gl.uniform2f(u.uResolution,width,height);
  gl.uniform2f(u.uCenter,minSide*(mobile?.12:.40),minSide*.08);
  gl.uniform1f(u.uScale,minSide*.5*1.2);gl.uniform1f(u.uRatio,ratio);
  gl.uniform1f(u.uTime,time);gl.uniform1f(u.uDrift,drift);gl.uniform2f(u.uSteer,steer.x,steer.y);
  gl.uniform1f(u.uBend,.12*.45);gl.uniform1f(u.uCount,mobile?24:36);
  gl.uniform1f(u.uSwing,(Math.sin(drift*.9)*.14*.5)/(Math.PI*2));gl.uniform1f(u.uWave,.18*.15);
  gl.uniform1f(u.uWidth,(.25+.25*1.5)*ratio);gl.uniform1f(u.uPulseWidth,1.5);
  const length=.28*1.2;gl.uniform1f(u.uHead,length*(.08+.6*.22));gl.uniform1f(u.uTail,length*(.5+.6*.7));
  gl.uniform1f(u.uChance,.46);gl.uniform1f(u.uSpacing,.4);gl.uniform1f(u.uPulseSpeed,.7*4);gl.uniform1f(u.uFlow,-1);
  gl.uniform1f(u.uHalo,1.2+.14*8);gl.uniform1f(u.uGlow,.8);gl.uniform1f(u.uBrightness,.95);
  gl.uniform1f(u.uVariance,1);gl.uniform1f(u.uBody,.06);gl.uniform1f(u.uFadeNear,.35);gl.uniform1f(u.uFadeFar,2);
  gl.uniform3fv(u.uCable,cable);gl.uniform3fv(u.uPulse,pulse);gl.uniform3fv(u.uTunnel,tunnel);
  gl.uniform3f(u.uSurge,0,0,.22);gl.uniform1f(u.uReveal,1.7-eased*3.6);
  gl.uniform1f(u.uGrain,0);gl.uniform1f(u.uSeed,11);gl.uniform1f(u.uLight,0);gl.uniform1f(u.uOpacity,.95);
  gl.drawArrays(gl.TRIANGLES,0,3);frames++;
}
function cancel(){if(raf)cancelAnimationFrame(raf);raf=0;lastPaint=0;}
function frame(now){
  raf=0;
  if(lost||document.hidden||isStatic())return;
  if(lastPaint&&now-lastPaint<targetMs-1){wake();return;}
  const dt=lastPaint?Math.min((now-lastPaint)/1000,.08):targetMs/1000;lastPaint=now;
  time+=dt*.065;drift+=dt*.265;reveal=Math.min(1,reveal+dt/INTRO_SECONDS);
  const follow=1-Math.exp(-dt/.6);steer.x+=(pointer.x-steer.x)*follow;steer.y+=(pointer.y-steer.y)*follow;
  render();wake();
}
function wake(){if(!raf&&!lost&&!document.hidden&&!isStatic())raf=requestAnimationFrame(frame);}
function resize(){
  mobile=innerWidth<=800;targetMs=1000/(mobile?24:30);
  const width=Math.max(1,host.clientWidth),height=Math.max(1,host.clientHeight);
  const cap=mobile?340000:1050000;
  const dpr=Math.min(devicePixelRatio||1,mobile?1:1.25,Math.sqrt(cap/(width*height)));
  canvas.width=Math.max(1,Math.round(width*dpr));canvas.height=Math.max(1,Math.round(height*dpr));
  if(isStatic())reveal=1;
  render();wake();
}
function updateMotion(){cancel();syncState();if(isStatic()){reveal=1;render();}else wake();}
motionButton?.addEventListener('click',()=>{manualPause=!manualPause;updateMotion();});
reduce.addEventListener('change',updateMotion);
window.addEventListener('pointermove',event=>{
  if(coarse.matches||event.pointerType!=='mouse'||isStatic())return;
  pointer.x=(event.clientX/Math.max(1,innerWidth)-.5)*.035;
  pointer.y=(.5-event.clientY/Math.max(1,innerHeight))*.035;
},{passive:true});
document.addEventListener('visibilitychange',()=>{cancel();if(!document.hidden){render();wake();}});
window.addEventListener('pagehide',cancel);
window.addEventListener('pageshow',()=>{lastPaint=0;wake();});
canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;cancel();fallback();});
const observer=new ResizeObserver(resize);observer.observe(host);
window.addEventListener('resize',resize,{passive:true});
window.FuchengLightTunnel={
  pause(){manualPause=true;updateMotion();},
  resume(){manualPause=false;updateMotion();},
  get state(){return {mode:host.dataset.state,frames,pixels:canvas.width*canvas.height,width:canvas.width,height:canvas.height,frameLimit:1000/targetMs};}
};
syncState();resize();
})();
