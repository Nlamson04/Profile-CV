import * as T from "three";

// Store the sharp glyph and two scales of its height field in RGB.
// The shader takes the height gradient to bend the rendered view at each edge.
function lettering() {
  const canvas = document.createElement("canvas"),
    ctx = canvas.getContext("2d")!;
  const texture = new T.CanvasTexture(canvas);
  texture.minFilter = T.LinearFilter;
  texture.generateMipmaps = false;
  let previousName = "";
  function draw(name: string, aspect: number) {
    const two = aspect < 1.03;
    const width = two ? 1200 : 2304;
    // The WebGL storage is immutable. Switching to a two-line caption
    // needs a fresh allocation, not a larger subimage upload.
    if (canvas.width !== width) texture.dispose();
    else if (previousName === name) return canvas.width / canvas.height;
    previousName = name;
    canvas.width = width;
    canvas.height = two ? 904 : 450;
    const { width: w, height: h } = canvas;
    const [first, ...rest] = name.toLocaleUpperCase("vi-VN").split(" ");
    const lines = two
      ? [first, rest.join(" ")]
      : [name.toLocaleUpperCase("vi-VN")];
    ctx.font = '900 200px "Inter Variable", Arial, sans-serif';
    ctx.letterSpacing = "-8px";
    ctx.wordSpacing = "16px";
    const size =
      (w * 0.944 * 200) /
      Math.max(...lines.map((line) => ctx.measureText(line).width));
    ctx.font = "900 " + size + 'px "Inter Variable", Arial, sans-serif';
    ctx.letterSpacing = -size * 0.04 + "px";
    ctx.wordSpacing = size * 0.08 + "px";
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (const [color, blur] of [
      ["#00ff00", size * 0.038],
      ["#0000ff", size * 0.009],
      ["#ff0000", 0],
    ] as const) {
      ctx.filter = blur ? "blur(" + blur + "px)" : "none";
      ctx.fillStyle = color;
      lines.forEach((line, i) =>
        ctx.fillText(
          line,
          w * 0.496,
          h * 0.5 + size * (0.473 + (two ? (i - 0.5) * 1.032 : 0)),
        ),
      );
    }
    texture.needsUpdate = true;
    return w / h;
  }
  return { texture, draw };
}

// Bake tileable fractal noise once. Two filtered samples replace twelve
// dependent texture reads per screen pixel during the cloud transition.
function turbulence() {
  const n = 512,
    pixels = new Float32Array(n * n);
  let seed = 371;
  for (let size = 16; size <= n; size *= 2) {
    const grid = new Float32Array(size * size),
      mask = size - 1;
    for (let i = 0; i < grid.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) | 0;
      grid[i] = (seed >>> 24) * (8 / size);
    }
    for (let y = 0; y < n; y++) {
      const v = (y * size) / n,
        j = Math.floor(v),
        a = size * j,
        b = size * ((j + 1) & mask);
      for (let x = 0; x < n; x++) {
        const u = (x * size) / n,
          i = Math.floor(u),
          k = (i + 1) & mask;
        const top = grid[a + i] + (grid[a + k] - grid[a + i]) * (u - i);
        const bottom = grid[b + i] + (grid[b + k] - grid[b + i]) * (u - i);
        pixels[y * n + x] += top + (bottom - top) * (v - j);
      }
    }
  }
  const texture = new T.DataTexture(new Uint8Array(pixels), n, n, T.RedFormat);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

const fragment = `
 varying vec2 uv0;
 uniform sampler2D viewMap,skyMap,typeMap,noiseMap;
 uniform vec2 viewport,captureScale,texel;
 uniform float progress,letterAspect;
 float time;
 float curve(float a,float b){return smoothstep(a,b,time);}
 float cloud(vec2 p){return texture2D(noiseMap,p/16.).r;}
 vec3 displayColor(vec3 c){return sRGBTransferOETF(vec4(c,1.)).rgb;}
 float heightAt(vec2 p){return dot(texture2D(typeMap,p).gb,vec2(.78,.22));}
 // When the tower is mostly veiled, render into a smaller viewport of
 // the allocated texture. Clamp refraction to its last valid texel.
 vec4 exterior(vec2 uv){
   return texture2D(viewMap,clamp(uv*captureScale,texel,captureScale-texel));
 }
 void main(){
   time=progress*.679;
   float aspect=viewport.x/viewport.y;
   vec2 uv=uv0;
   float lift=curve(0.,.37), rise=curve(.22,.53);
   float clear=curve(.413,.595), isolate=curve(.26,.41)*(1.-curve(.454,.631));
   vec2 skyScale=min(vec2(aspect/1.777,1.777/aspect),vec2(1.));
   vec2 skyUV=(uv-.5)*skyScale*(1.-lift*.115)+.5-vec2(.026,.097)*lift;
   float night=curve(.445,.626);
   vec2 halo=(uv-vec2(.51,.45))*vec2(min(aspect,1.8),1.);
   vec3 dusk=vec3(.026,.051,.108)+vec3(.047,.122,.236)*exp(-dot(halo,halo)*5.);
   dusk+=vec3(.195,.032,.06)*exp(-6.*dot(halo-vec2(.43,-.15),halo-vec2(.43,-.15)));
   if(progress>=.935){ gl_FragColor=vec4(dusk,1.); return; }
   vec3 paper=mix(vec3(.961,.957,.941),dusk,night);
   vec3 back=paper;
   if(clear<1.) back=mix(displayColor(texture2D(skyMap,skyUV).rgb),paper,clear);
   vec4 surface=exterior(uv);
   vec3 world=mix(back,displayColor(surface.rgb),surface.a);
   float glass=curve(.085,.22)*(1.-curve(.447,.556));
   vec2 size=vec2(.93-.135*curve(.25,.43)+.21*curve(.46,.578));
   size.y*=aspect/letterAspect;
   vec2 glyph=(uv-vec2(.5,.489+.09*curve(.415,.57)))/size+.5;
   vec3 letter=vec3(0.);
   if(glass>0. && all(lessThan(abs(glyph-.5),vec2(.5)))) letter=texture2D(typeMap,glyph).rgb;
   float mask=letter.r;
   float wind=lift*.72+rise*1.5;
   vec2 q=(uv-vec2(.5,0.))*vec2(min(aspect,1.86),1.);
   float mist=0.;
   if(clear<1.){
     float n=cloud(q*vec2(4.2,6.4)+vec2(.44*wind,-wind));
     float whisp=cloud(q*vec2(9.,18.)+vec2(-wind,-2.*wind));
     // Make the bank more distinct without a third noise sample.
     float edgeY=.122+.22*abs(q.x)+rise*.89;
     float depth=edgeY+.54*(n-.5)+.21*(whisp-.5)-uv.y;
     mist=smoothstep(-.135,.105,depth);
     float light=smoothstep(.26,.77,n+.28*whisp-.46*depth);
     vec3 vapor=mix(vec3(.51,.51,.66),vec3(1.,.9,.84),light);
     back=mix(back,vapor,mist*(1.-clear));
     world=mix(world,vapor,mist*(1.-clear)*(1.-mask*glass)*(.84+.16*rise));
   }
   // Veil the exterior only. The city and window texture behind each
   // letter continue to move, even once the whole facade has disappeared.
   vec3 surround=mix(back,mix(paper,vec3(.71,.797,.94),uv.y),.62);
   vec3 color=mix(world,surround,isolate*(1.-mask*glass));
   if(glass>0. && letter.g>.0001){
     vec2 e=1.8/(viewport*size);
     vec2 slope=vec2(heightAt(glyph-vec2(e.x,0.))-heightAt(glyph+vec2(e.x,0.)),
                     heightAt(glyph-vec2(0.,e.y))-heightAt(glyph+vec2(0.,e.y)));
     vec2 normal=slope*viewport.y/245.;
     vec2 shift=(normal*.029+(uv-.5)*(-.021))*vec2(1./aspect,1.);
     vec4 bent=exterior(uv+shift);
     vec3 transmitted=mix(back,displayColor(bent.rgb),bent.a);
     float sweep=exp(-pow(abs(uv.x+.28*uv.y+.48-3.46*time)*8.,2.));
     float spec=clamp(dot(normal,vec2(-.68,.88)),0.,1.);
     vec3 crystal=transmitted*(.88+.24*uv.y)+vec3(.076,.097,.129)*(1.-.93*isolate);
     crystal+=vec3(.92,.952,1.)*(.16*sweep+.57*spec+.48*(1.-letter.b));
     crystal-=.38*max(0.,dot(normal,vec2(.75,-.66)));
     vec3 border=mix(vec3(.055,.069,.1),vec3(1.),clamp(.6+spec,0.,1.));
     color=mix(color,border,glass*letter.b*(1.-mask)*1.6);
     color=mix(color,crystal,glass*mask);
   }
   float vignette=dot(uv-.5,uv-.5);
   color*=1.-vignette*.29*(1.-clear);
   float dissolve=smoothstep(.625,.911,progress + .055*(1.-uv.y) - .023*uv.x);
   gl_FragColor=vec4(mix(color,dusk,dissolve),1.);
 }`;

// One color capture, then one full-screen optical pass, no per-letter scene renders.
export function makeLens(sky: T.Texture) {
  const target = new T.WebGLRenderTarget(8, 8, {
    colorSpace: T.SRGBColorSpace,
    samples: 2,
  });
  // Resolve MSAA only at rest. Keep text and optical edges at display
  // resolution, even when the moving 3D capture is downsampled.
  const preview = new T.WebGLRenderTarget(8, 8, {
    colorSpace: T.SRGBColorSpace,
  });
  const type = lettering(),
    noise = turbulence();
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    viewMap: { value: target.texture },
    skyMap: { value: sky },
    typeMap: { value: type.texture },
    noiseMap: { value: noise },
    progress: { value: 0 },
    viewport: { value: new T.Vector2() },
    captureScale: { value: new T.Vector2(1, 1) },
    texel: { value: new T.Vector2() },
    letterAspect: { value: 1 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
    varying vec2 uv0;
    void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: fragment,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  const scale = (w: number, h: number) =>
    Math.min(1, Math.sqrt(810000 / (w * h)));
  // Change only the moving tower viewport. The optical pass and lettering
  // stay sharp, and a pause restores the full multisampled facade.
  let lastFrame = 0,
    pressure = 0;
  return {
    prime(gl: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
      const { x, y } = gl.getDrawingBufferSize(uniforms.viewport.value);
      const ratio = scale(x, y);
      preview.setSize(Math.round(x * ratio), Math.round(y * ratio));
      gl.setRenderTarget(preview);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
    },
    spell(name: string, aspect: number) {
      uniforms.letterAspect.value = type.draw(name, aspect);
    },
    render(
      gl: T.WebGLRenderer,
      scene: T.Scene,
      camera: T.Camera,
      progress: number,
      moving: boolean,
    ) {
      gl.getDrawingBufferSize(uniforms.viewport.value);
      const { x, y } = uniforms.viewport.value;
      if (!x || !y) return;
      const capture = moving ? preview : target;
      const ratio = moving ? scale(x, y) : 1;
      capture.setSize(Math.round(x * ratio), Math.round(y * ratio));
      uniforms.viewMap.value = capture.texture;
      uniforms.progress.value = progress;
      const now = performance.now();
      if (moving && lastFrame) {
        const interval = now - lastFrame;
        if (interval > 22) pressure = Math.min(1, pressure + 0.16);
        else if (interval < 18) pressure = Math.max(0, pressure - 0.012);
      }
      lastFrame = moving ? now : 0;
      const veil = moving ? T.MathUtils.smoothstep(progress, 0.355, 0.58) : 0;
      const fill = moving ? (1 - 0.22 * veil) * (1 - 0.2 * pressure) : 1;
      const w = Math.max(1, Math.round(capture.width * fill)),
        h = Math.max(1, Math.round(capture.height * fill));
      capture.viewport.set(0, 0, w, h);
      uniforms.captureScale.value.set(w / capture.width, h / capture.height);
      uniforms.texel.value.set(0.5 / capture.width, 0.5 / capture.height);
      if (progress < 0.935) {
        gl.setRenderTarget(capture);
        gl.setClearAlpha(0);
        gl.render(scene, camera);
        gl.setRenderTarget(null);
      }
      gl.render(quad, ortho);
    },
    dispose() {
      type.texture.dispose();
      noise.dispose();
      target.dispose();
      preview.dispose();
      material.dispose();
      quad.geometry.dispose();
    },
  };
}
