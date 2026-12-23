import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as T from "three";
import { motion, onTick } from "./motion";

const vertexShader = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
// Seconds. Keep the no-WebGL phone fades in cinematic.css in sync.
const phoneCycle = { portrait: 4, reveal: 3.5, suit: 1.5, restore: 3 };
const restoreAt = phoneCycle.portrait + phoneCycle.reveal + phoneCycle.suit;
const cycleLength = restoreAt + phoneCycle.restore;
const grain = `
float hash(vec2 p){
 vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float noise(vec2 p){
 vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
 mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
}`;
const ink = `varying vec2 vUv;
uniform sampler2D historyMap;
uniform vec2 prev,pen,axis;
uniform float ratio,radius,decay,draw;
${grain}
float sdSegment(vec2 p,vec2 a,vec2 b){
 vec2 v=b-a;float t=clamp(dot(p-a,v)/max(.000001,dot(v,v)),0.,1.);
 return length(p-a-t*v);
}
void main(){
 vec2 sc=vec2(ratio,1.),p=vUv*sc;
 vec2 old=texture2D(historyMap,vUv).rg;
 float wet=max(0.,old.r*decay-.0022);
 float streak=max(0.,old.g*decay-.003);
 if(draw>.5){
  vec2 n=vec2(-axis.y,axis.x);
  vec2 s=vec2(dot(p,axis),dot(p,n));
  float grooves=noise(s*vec2(13.,280.))-.5;
  float wisps=noise(s*vec2(7.,70.))-.5;
  float grit=hash(floor(p*510.))-.5;
  vec2 jitter=n*(grooves*.006+wisps*.018)+axis*(grooves*.015+wisps*.012);
  float dst=sdSegment(p+jitter,prev*sc,pen*sc)/radius;
  float opacity=1.-smoothstep(.55,1.1,dst+grit*.045);
  wet=max(wet,opacity);
  streak=max(streak,opacity*(.56+.45*grooves+.33*wisps));
 }
 gl_FragColor=vec4(wet,streak,0.,1.);
}`;
// Bake the arrival time and edge softness once. Each bloom starts before the
// previous one finishes. Fixed grain keeps the fibres from shimmering.
const inkMap = `
varying vec2 vUv;
${grain}
float bloom(vec2 p, vec2 center) {
  return length((p-center)*vec2(1.08,.88));
}
void main() {
  vec2 p = vUv;
  vec2 drift = vec2(noise(p*4.2), noise(p*5.1+17.))-.5;
  vec2 q = p + drift*.15;
  float arrival = min(
    min(bloom(q,vec2(.405,.075)), .205+bloom(q,vec2(.615,.315))),
    min(.425+bloom(q,vec2(.365,.565)), .638+bloom(q,vec2(.61,.825)))
  );
  // Warp the coarse outline, then add shorter fibres along the stroke.
  float flecks = noise(q*vec2(22.,15.))-.5;
  float fibres = noise(p*vec2(115.,33.))-.5;
  arrival += .105*(noise(q*9.)-.5)+.058*flecks+.026*fibres;
  float feather = .092+.045*flecks;
  gl_FragColor = vec4((arrival+.16)/1.6, feather*6., 0., 1.);
}`;
const phoneInk = `
uniform float wash;
uniform sampler2D inkMap;
float coverage(vec2 uv) {
  if (wash <= 0. || wash >= 2.) return 0.;
  if (wash == 1.) return 1.;
  bool restoring = wash > 1.;
  vec2 p = vec2(restoring ? 1.-uv.x : uv.x, uv.y);
  vec2 ink = texture2D(inkMap,p).rg;
  float t = restoring ? wash-1. : wash;
  float front = mix(-.12,1.34,mix(t,t*t,.34));
  float arrival = ink.r*1.6-.16;
  float wet = smoothstep(-ink.g,ink.g,(front-arrival)*6.);
  return restoring ? 1.-wet : wet;
}`;
const combine = (phone: boolean) => `varying vec2 vUv;
uniform sampler2D surface,suit,paint;
uniform vec2 size,pen;
uniform float wave,energy;
${phone ? phoneInk : ""}
// Match .hero-art's farthest-corner ellipse in display space. Compositing
// here keeps transparent WebP texels out of the browser's canvas blend.
vec3 backdrop(vec2 p) {
 float d=length((p-vec2(.26,.35))/vec2(.74,.65))*.70710678;
 vec3 c=mix(vec3(229.,235.,239.),vec3(212.,223.,231.),clamp((d-.03)/.42,0.,1.));
 return mix(c,vec3(183.,199.,209.),clamp((d-.45)/.57,0.,1.))/255.;
}
void main(){
 // Keep both photos at their native aspect ratio. See .underlay and .still-cover.
 vec2 screen=vec2(vUv.x,1.-vUv.y);
 float w=min(size.x*1.32,size.y*1.19);
 vec2 st=vec2((screen.x-.5)*size.x/w+.515,(screen.y-.025)*size.y/(1.25*w));
 vec4 photo=texture2D(surface,vec2(st.x,1.-st.y));
 if(st.y<0.) photo=vec4(0.);
 float paintLevel=texture2D(paint,vUv).r;
 float sweep=wave*1.42-.21-screen.y+.08*sin(screen.x*3.14);
 float brush=smoothstep(.07,.60,paintLevel);
 float amount=max(brush,${phone ? "coverage(screen)" : "smoothstep(-.06,.06,sweep)"});
 // Both textures are premultiplied *before* filtering, including at the hairline.
 if(amount>0. && st.y>=0.) {
   vec4 fabric=texture2D(suit,vec2(st.x,1.-st.y));
   photo=mix(photo,fabric,amount);
   float rim=${phone ? "2.4" : "4."}*amount*(1.-amount);
   float highlight=energy*exp(-52.*dot(vUv-pen,vUv-pen));
   photo.rgb+=photo.a*(vec3(.12,.15,.18)*rim+vec3(.04)*highlight*amount);
 }
 gl_FragColor=vec4(min(photo.rgb,vec3(photo.a))+backdrop(screen)*(1.-photo.a),1.);
}`;

type Props = {
  surface: string;
  suit: string;
  phone: boolean;
  scanning: boolean;
  full: boolean;
  active: boolean;
  host: React.RefObject<HTMLButtonElement | null>;
  fail: () => void;
  ready: () => void;
};
function Brush(props: Props) {
  const live = useRef(props);
  const playback = useRef<(active: boolean) => void>(() => {});
  live.current = props;
  const gl = useThree((s) => s.gl);
  useFrame(() => {}, 1);
  const { surface, suit, host, fail, ready, phone } = props;
  useEffect(() => {
    const el = host.current!,
      canvas = gl.domElement;
    let disposed = false,
      loaded = 0,
      dirty = true,
      started = false;
    const lose = (event: Event) => {
      event.preventDefault();
      if (!disposed) fail();
    };
    canvas.addEventListener("webglcontextlost", lose);
    const target = (side = 512) =>
      new T.WebGLRenderTarget(side, side, {
        type: T.UnsignedByteType,
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        depthBuffer: false,
        stencilBuffer: false,
      });
    let a = target(),
      b = target();
    const washMap = phone ? target(384) : null;
    const geom = new T.PlaneGeometry(2, 2),
      scene = new T.Scene(),
      cam = new T.Camera();
    const pen = new T.Vector2(0.5, 0.75),
      goal = pen.clone(),
      prev = pen.clone(),
      axis = new T.Vector2(1, 0);
    const brush = new T.ShaderMaterial({
      vertexShader,
      fragmentShader: ink,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        prev: { value: prev },
        pen: { value: pen },
        axis: { value: axis },
        ratio: { value: 1 },
        radius: { value: 0.1 },
        decay: { value: 1 },
        draw: { value: 0 },
        historyMap: { value: a.texture },
      },
    });
    const render = new T.ShaderMaterial({
      vertexShader,
      fragmentShader: combine(phone),
      depthTest: false,
      depthWrite: false,
      uniforms: {
        surface: { value: null },

        suit: { value: null },
        paint: { value: null },
        size: { value: new T.Vector2() },
        pen: { value: pen },
        wave: { value: 0 },
        wash: { value: live.current.full ? 1 : 0 },
        inkMap: { value: washMap?.texture },
        energy: { value: 0 },
      },
    });
    const quad = new T.Mesh(geom, brush);
    quad.frustumCulled = false;
    scene.add(quad);
    if (washMap) {
      const bake = new T.ShaderMaterial({
        vertexShader,
        fragmentShader: inkMap,
        depthTest: false,
        depthWrite: false,
      });
      const previousTarget = gl.getRenderTarget();
      quad.material = bake;
      gl.setRenderTarget(washMap);
      gl.render(scene, cam);
      gl.setRenderTarget(previousTarget);
      quad.material = brush;
      bake.dispose();
    }
    const loader = new T.TextureLoader();
    const textures = (
      [
        ["surface", surface],
        ["suit", suit],
      ] as const
    ).map(([key, path]) =>
      loader.load(
        path,
        (t) => {
          if (disposed) {
            t.dispose();
            return;
          }
          t.premultiplyAlpha = true;
          t.minFilter = T.LinearMipmapLinearFilter;
          render.uniforms[key].value = t;
          loaded++;
          dirty = true;
        },
        undefined,
        () => {
          if (!disposed) fail();
        },
      ),
    );
    let elapsed = 0,
      inkPending = true,
      inside = false,
      pending = false,
      teleport = true,
      lastMark = -10,
      energy = 0,
      wave = live.current.full ? 1 : 0,
      lastScroll = -1;

    const observe = new ResizeObserver(() => {
      dirty = true;
    });
    observe.observe(el);
    let touchStart: [number, number] | null = null;
    let touchMode = matchMedia(
      "(any-pointer: coarse), (max-width: 900px)",
    ).matches;
    function point(e: PointerEvent) {
      if (e.pointerType === "touch") {
        touchMode = true;
        if (e.type === "pointerdown") {
          touchStart = [e.clientX, e.clientY];
          return;
        }
        if (!touchStart) return;
        const dx = Math.abs(e.clientX - touchStart[0]),
          dy = Math.abs(e.clientY - touchStart[1]);
        if (!inside && (dx < 16 || dx < dy * 1.5)) return;
      }
      if (!e.isPrimary) return;
      goal.set(e.offsetX / el.clientWidth, 1 - e.offsetY / el.clientHeight);
      teleport = teleport || !inside;
      inside = true;
      pending = true;
    }
    const end = () => {
      touchStart = null;
      inside = false;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") end();
    };
    el.addEventListener("pointermove", point);
    el.addEventListener("pointerdown", point);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointerleave", end);
    el.addEventListener("pointercancel", end);
    function draw(time: number, delta: number) {
      const { full, scanning } = live.current;
      if (loaded !== 2 || document.hidden) return;

      const dt = Math.min(0.095, delta);
      const reduced = motion.reduced;
      if (phone) {
        const wash = render.uniforms.wash;
        const previous = wash.value;
        // 0 → 1 reveals the suit, 1 → 2 restores the face from the top.
        // Start a fresh hold after a tap, horizontal brush or offscreen pause.
        elapsed = scanning && !reduced ? (elapsed + dt) % cycleLength : 0;
        if (elapsed >= phoneCycle.portrait) {
          wash.value =
            Math.min(1, (elapsed - phoneCycle.portrait) / phoneCycle.reveal) +
            Math.max(0, (elapsed - restoreAt) / phoneCycle.restore);
        } else {
          const target = full ? 1 : previous > 1 ? 2 : 0;
          const next = T.MathUtils.damp(previous, target, 7, dt);
          wash.value =
            reduced || Math.abs(next - target) < 0.001 ? Number(full) : next;
        }
        if (wash.value !== previous) dirty = true;
      }
      const scroll =
        reduced || motion.coarse || touchMode
          ? 0
          : T.MathUtils.smoothstep(motion.scroll, 0.012, 0.315);
      const desired = full ? 1 : scroll;
      const before = wave;
      wave = reduced
        ? desired
        : T.MathUtils.lerp(wave, desired, 1 - Math.exp(-8 * dt));
      if (Math.abs(desired - wave) < 0.001) wave = desired;
      const moving = pending || goal.distanceToSquared(pen) > 0.0000008;
      const working = moving && !reduced;
      if (
        !dirty &&
        !moving &&
        wave === before &&
        lastScroll === scroll &&
        time - lastMark > 1.65 &&
        energy === 0
      )
        return;
      if (wave !== before || (dirty && (!phone || lastScroll < 0)))
        el.parentElement?.style.setProperty("--reveal", String(wave));
      lastScroll = scroll;
      dirty = false;
      const u = brush.uniforms,
        r = render.uniforms;
      gl.getSize(r.size.value);
      const ratio = r.size.value.x / Math.max(1, r.size.value.y);
      if (teleport && pending) {
        prev.copy(goal);
        pen.copy(goal);
        teleport = false;
      }
      prev.copy(pen);
      pen.lerp(goal, reduced ? 1 : 1 - Math.exp(-36 * dt));
      const dx = (pen.x - prev.x) * ratio,
        dy = pen.y - prev.y;
      if (dx * dx + dy * dy > 0.000001) axis.set(dx, dy).normalize();
      if (working) {
        lastMark = time;
        energy = 1;
      } else energy = Math.max(0, energy - dt * 1.3);
      const hold = inside && !reduced && time - lastMark < 0.22;
      pending = false;
      u.ratio.value = ratio;
      u.radius.value =
        0.156 * Math.min(1, ratio) + Math.min(0.035, Math.hypot(dx, dy) * 0.34);
      u.decay.value =
        (time - lastMark > 1.5 && !hold) || reduced
          ? 0
          : Math.pow(0.968, dt * 60);
      u.draw.value = Number((working || hold) && !full && !reduced);
      // No history pass for automatic or scroll-driven reveals.
      if (inkPending || u.draw.value || u.decay.value > 0) {
        u.historyMap.value = a.texture;
        quad.material = brush;
        gl.setRenderTarget(b);
        gl.render(scene, cam);
        [a, b] = [b, a];
        inkPending = u.draw.value > 0 || u.decay.value > 0;
      }
      r.wave.value = wave;

      r.energy.value = energy;
      r.paint.value = a.texture;
      quad.material = render;
      gl.setRenderTarget(null);
      gl.render(scene, cam);
      if (!started) {
        started = true;
        ready();
      }
    }
    let off: (() => void) | undefined;
    playback.current = (active) => {
      if (active) {
        off ??= onTick(draw);
      } else {
        off?.();
        off = undefined;
        elapsed = 0;
        if (phone) render.uniforms.wash.value = live.current.full ? 1 : 0;
        dirty = true;
      }
    };
    playback.current(live.current.active);
    return () => {
      disposed = true;
      off?.();
      playback.current = () => {};
      observe.disconnect();
      canvas.removeEventListener("webglcontextlost", lose);
      el.removeEventListener("pointermove", point);
      el.removeEventListener("pointerdown", point);
      el.removeEventListener("pointerleave", end);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", end);
      washMap?.dispose();
      [...textures, geom, brush, render, a, b].forEach((v) => v.dispose());
    };
  }, [gl, host, ready, fail, surface, suit, phone]);
  useEffect(() => playback.current(props.active), [props.active]);
  return null;
}
export default function RevealCanvas(props: Props) {
  return (
    <Canvas
      className="pointer-events-none"
      gl={{ alpha: false, antialias: false, premultipliedAlpha: true }}
      resize={{ scroll: false }}
      dpr={[1, props.phone ? 1.6 : 1.25]}
      frameloop="never"
    >
      <Brush {...props} />
    </Canvas>
  );
}
