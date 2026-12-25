/*! terre.js — la Terre en haute résolution pour l'Atlas des histoires humaines.
 *  Module sans dépendance : rendu WebGL (un seul appel de dessin : ciel étoilé, atmosphère et Terre),
 *  repli automatique en canvas 2D. Texture : Natural Earth II (domaine public), ré-étalonnée.
 *  API : createTerre(canvas, options) → { render, project, invert, resize, setTexture, destroy, view, stats, d3 }
 *  Voir README.md.
 */
(function (root) {
  "use strict";

  var RAD = Math.PI / 180, PI = Math.PI, HALF = Math.PI / 2, TAU = Math.PI * 2;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  /* passage du globe à la carte (0 < t < 1) : x = (1-t)·cosφ·sinλ + t·λ, y = (1-t)·sinφ + t·φ, repère tourné ; inverse par dichotomie
     (y ne dépend que de φ, x croît avec |λ| jusqu'au repli) → direction [x, y, z], ou null hors de la Terre. Même calcul que le shader. */
  function morphInv(x, y, t) {
    var u = 1 - t, c0 = -t / u, lo = -HALF, hi = HALF, m, i;
    if (Math.abs(y) > u + t * HALF) return null;
    for (i = 0; i < 20; i++) { m = (lo + hi) / 2; if (u * Math.sin(m) + t * m < y) lo = m; else hi = m; }
    var ph = (lo + hi) / 2, cf = Math.cos(ph), L = c0 <= -cf ? PI : Math.acos(c0 / cf), ax = Math.abs(x);
    if (ax > u * cf * Math.sin(L) + t * L + 1e-4) return null;   // marge : φ approché, bord du repli très sensible
    for (lo = 0, hi = L, i = 0; i < 20; i++) { m = (lo + hi) / 2; if (u * cf * Math.sin(m) + t * m < ax) lo = m; else hi = m; }
    var la = (x < 0 ? -1 : 1) * (lo + hi) / 2;
    return [cf * Math.sin(la), Math.sin(ph), cf * Math.cos(la)];
  }
  function wrap180(d) { return ((d + 180) % 360 + 360) % 360 - 180; }

  /* ------------------------------------------------------------------ *
   *  Projections (identiques à d3.geoOrthographic / d3.geoEquirectangular
   *  avec .rotate([-lon,-lat]).scale(R).translate([cx,cy]))
   * ------------------------------------------------------------------ */
  // v : vue {cx, cy, R, lon, lat} ; mode 0 = globe, 1 = carte plane ; out = [x, y, visible, cosc]
  function projeter(v, lon, lat, mode, out) {
    out = out || [0, 0, false, 0];
    var l = (lon - v.lon) * RAD, f = lat * RAD, f0 = v.lat * RAD;
    var cf = Math.cos(f), sf = Math.sin(f), c0 = Math.cos(f0), s0 = Math.sin(f0), cl = Math.cos(l);
    var X = cf * Math.sin(l), Y = sf * c0 - cf * cl * s0, Z = cf * cl * c0 + sf * s0; // repère tourné : x à droite, y en haut, z vers l'œil
    if (mode) {
      out[0] = v.cx + v.R * Math.atan2(X, Z); out[1] = v.cy - v.R * Math.asin(clamp(Y, -1, 1)); out[2] = true; out[3] = Z;
    } else {
      out[0] = v.cx + v.R * X; out[1] = v.cy - v.R * Y; out[2] = Z > 0; out[3] = Z;
    }
    return out;
  }
  // inverse : pixel CSS → [lon, lat] (degrés), ou null hors de la Terre
  function inverser(v, x, y, mode, out) {
    var xs = (x - v.cx) / v.R, ys = (v.cy - y) / v.R, X, Y, Z;
    if (mode) {
      if (ys > HALF || ys < -HALF || xs > PI || xs < -PI) return null;
      var c = Math.cos(ys); X = c * Math.sin(xs); Y = Math.sin(ys); Z = c * Math.cos(xs);
    } else {
      var q = xs * xs + ys * ys; if (q > 1) return null;
      X = xs; Y = ys; Z = Math.sqrt(1 - q);
    }
    var f0 = v.lat * RAD, s0 = Math.sin(f0), c0 = Math.cos(f0);
    out = out || [0, 0];
    out[0] = wrap180(v.lon + Math.atan2(X, Z * c0 - Y * s0) / RAD);
    out[1] = Math.asin(clamp(Z * s0 + Y * c0, -1, 1)) / RAD;
    return out;
  }

  /* ------------------------------------------------------------------ *
   *  Nuanceurs
   * ------------------------------------------------------------------ */
  var VERT = "attribute vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}";

  // Écrit en GLSL ES 1.00 ; adapté à WebGL 2 par quelques substitutions (voir compile()).
  var FRAG = [
    "uniform vec2 uRes;",        // taille du tampon, en pixels réels
    "uniform vec2 uPx;",         // pixels CSS par pixel réel
    "uniform vec2 uC;",          // centre de la Terre, pixels CSS
    "uniform float uR;",         // rayon, pixels CSS
    "uniform vec4 uRot;",        // sin(lat0), cos(lat0), lon0 (rad), aplatissement 0..1
    "uniform sampler2D uTex;",
    "uniform sampler2D uTex2;",
    "uniform float uMix;",       // fondu vers une texture plus fine
    "uniform sampler2D uDet;",   // tuiles de détail (option detail) : fenêtre de n × n tuiles, alpha 0 là où rien n'est chargé
    "uniform vec4 uDetB;",       // fenêtre en coordonnées de texture : u0, v0, largeur, hauteur
    "uniform float uDetOn;",
    "uniform vec3 uLight;",
    "uniform vec4 uFx;",         // ombrage, atmosphère, étoiles, nébulosité
    "uniform vec3 uSpace;",
    "uniform vec2 uStar;",       // décalage du ciel (parallaxe), pixels CSS
    "const float PI=3.14159265358979;",

    "vec4 hash4(vec2 p){vec4 q=fract(vec4(p.xyxy)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}",
    "float hash1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}",
    "float vnoise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);",
    " return mix(mix(hash1(i),hash1(i+vec2(1.,0.)),f.x),mix(hash1(i+vec2(0.,1.)),hash1(i+vec2(1.,1.)),f.x),f.y);}",

    // une couche d'étoiles : au plus une étoile par cellule, tache gaussienne (pas de scintillement)
    "vec3 couche(vec2 q,float cell,float dens,float seed,float gain){",
    " vec2 g=q/cell,id=floor(g),f=g-id;",
    " vec4 h=hash4(mod(id,64.)+seed);",
    " if(h.x>dens)return vec3(0.);",
    " float m=h.w*h.w;m*=m;",                                   // rares étoiles brillantes
    " float rad=max(.60,.85*uPx.x)*(1.+1.1*m*m);",
    " float d=length(f-(.2+.6*h.yz))*cell;",
    " float I=(.16+.84*m)*gain*exp(-d*d/(rad*rad));",
    " float k=fract(h.x*57.31/dens);",
    " vec3 t=k<.14?vec3(1.,.90,.74):k<.30?vec3(.80,.88,1.):vec3(.96,.97,1.);",
    " return t*I;}",

    "vec3 ciel(vec2 px){",
    " vec3 c=uSpace;",
    " vec2 q=px+uStar;",
    " if(uFx.w>0.){",
    "  vec2 s=q/max(uRes.x*uPx.x,uRes.y*uPx.y);",              // coordonnées relatives à l'écran
    "  float n=vnoise(s*2.3+3.7)*.62+vnoise(s*5.9+11.3)*.27+vnoise(s*13.+1.9)*.11;",
    "  float bande=exp(-pow((s.y-.62+.55*(s.x-.5))*2.6,2.));",  // traînée diffuse en diagonale
    "  c+=uFx.w*(vec3(.020,.040,.066)*smoothstep(.38,.85,n)+vec3(.046,.044,.040)*bande*(.35+.65*n));",
    " }",
    " if(uFx.z>0.){",
    "  c+=uFx.z*(couche(q,37.,.50,0.,.78)+couche(q*1.+uStar*.35,89.,.55,17.,1.)+couche(q+uStar*.8,233.,.50,41.,1.35));",
    " }",
    " return c;}",

    // direction (repère tourné) → coordonnées de texture (u non replié)
    "vec2 uvDe(vec3 n){",
    " float sy=clamp(n.z*uRot.x+n.y*uRot.y,-1.,1.);",
    " float den=n.z*uRot.y-n.y*uRot.x;",
    " den+=step(abs(n.x)+abs(den),1e-7)*1e-6;",
    " return vec2((uRot.z+atan(n.x,den))/(2.*PI)+.5,.5-asin(sy)/PI);}",

    "vec3 texel(sampler2D t,vec2 uv){",
    "#if MODE_GRAD==2",                                         // WebGL 2 : gradients explicites, couture corrigée
    " vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);",
    " return textureGrad(t,uv,dx,dy).rgb;",
    "#elif MODE_GRAD==1",                                       // WebGL 1 + dérivées : choix de la paramétrisation continue
    " float ua=fract(uv.x),ub=fract(uv.x+.5)-.5;",
    " return TEX2D(t,vec2(fwidth(ua)<=fwidth(ub)?ua:ub,uv.y)).rgb;",
    "#else",
    " return TEX2D(t,uv).rgb;",
    "#endif",
    "}",
    "vec3 terre(vec2 uv){vec3 c=texel(uTex,uv);if(uMix>0.)c=mix(c,texel(uTex2,uv),uMix);",
    " if(uDetOn>0.){vec2 w=vec2(fract(uv.x-uDetB.x),uv.y-uDetB.y)/uDetB.zw;",   // lu hors de tout test : dérivées valides
    "  vec4 d=TEX2D(uDet,w);vec2 e=smoothstep(0.,.04,w)*smoothstep(0.,.04,1.-w);c=mix(c,d.rgb,d.a*e.x*e.y);}",
    " return c;}",

    "void main(){",
    " vec2 px=vec2(gl_FragCoord.x*uPx.x,(uRes.y-gl_FragCoord.y)*uPx.y);",
    " vec2 p=vec2(px.x-uC.x,uC.y-px.y)/uR;",
    " float aa=uPx.x/uR,apl=uRot.w;",
    " vec3 col=vec3(0.);",
    " if(apl<=0.){",                                            // ---- globe orthographique
    "  float r=length(p);",
    "  vec2 pc=p/max(r,1.);",
    "  vec3 n=vec3(pc,sqrt(max(0.,1.-dot(pc,pc))));",
    "  vec3 t=terre(uvDe(n));",
    "  float disque=clamp((1.-r)/aa+.5,0.,1.);",
    "  float lam=dot(n,uLight);",
    "  float jour=smoothstep(-.45,.95,lam);",
    "  float sh=mix(.46,1.10,jour)*mix(.66,1.,smoothstep(0.,.42,n.z));",   // lumière douce + assombrissement au limbe
    "  t*=mix(1.,sh,uFx.x);",
    "  float rim=pow(1.-n.z,3.2);",
    "  t+=uFx.y*vec3(.20,.42,.78)*rim*(.25+.75*jour)*.62;",    // voile bleuté au limbe
    "  vec3 fond=vec3(0.);",
    "  if(disque<1.){",
    "   fond=ciel(px);",
    "   float h=max(r-1.,0.);",
    "   float cote=.30+.70*smoothstep(-.9,.8,dot(pc,normalize(uLight.xy+vec2(1e-5))));",
    "   fond+=uFx.y*cote*(vec3(.30,.56,1.)*.50*exp(-h/.030)+vec3(.55,.78,1.)*.30*exp(-h/.0065));",
    "  }",
    "  col=mix(fond,t,disque);",
    " }",
    " else if(apl<1.){",                                        // ---- passage : une seule image, chaque point glisse du globe à la carte
    "  float u=1.-apl,c0=-apl/u,ym=u+apl*PI*.5,lo=-PI*.5,hi=PI*.5,ax=abs(p.y);",   // x=u·cosφ·sinλ+apl·λ, y=u·sinφ+apl·φ (même formule que la page)
    "  for(int i=0;i<20;i++){float m=.5*(lo+hi);if(u*sin(m)+apl*m<p.y)lo=m;else hi=m;}",   // φ par dichotomie (y croît avec φ)
    "  float ph=.5*(lo+hi),cf=cos(ph),L=c0<=-cf?PI:acos(c0/cf),xm=u*cf*sin(L)+apl*L;",   // au-delà de L le dessin se replierait
    "  ax=abs(p.x);lo=0.;hi=L;",
    "  for(int i=0;i<20;i++){float m=.5*(lo+hi);if(u*cf*sin(m)+apl*m<ax)lo=m;else hi=m;}",
    "  float la=sign(p.x)*.5*(lo+hi);",
    "  vec3 n=vec3(cf*sin(la),sin(ph),cf*cos(la));",
    "  vec3 t=terre(uvDe(n));",
    "  float dedans=clamp((xm-ax)/aa+.5,0.,1.)*clamp((ym-abs(p.y))/aa+.5,0.,1.);",
    "  float jour=smoothstep(-.45,.95,dot(n,uLight));",
    "  t*=mix(1.,mix(.46,1.10,jour)*mix(.66,1.,smoothstep(0.,.42,n.z)),uFx.x*u);",
    "  t+=u*uFx.y*vec3(.20,.42,.78)*pow(1.-clamp(n.z,0.,1.),3.2)*(.25+.75*jour)*.62;",
    "  vec3 fond=vec3(0.);",
    "  if(dedans<1.){float h=max(max(ax-xm,abs(p.y)-ym),0.);fond=ciel(px)+u*uFx.y*(vec3(.30,.56,1.)*.50*exp(-h/.030)+vec3(.55,.78,1.)*.30*exp(-h/.0065));}",
    "  col=mix(fond,t,dedans);",
    " }",
    " else{",                                                   // ---- carte plane (équirectangulaire tournée)
    "  float cf=cos(p.y);",
    "  vec3 n=vec3(cf*sin(p.x),sin(p.y),cf*cos(p.x));",
    "  vec3 t=terre(uvDe(n));",
    "  float dedans=clamp((PI-abs(p.x))/aa+.5,0.,1.)*clamp((PI*.5-abs(p.y))/aa+.5,0.,1.);",
    "  col=mix(ciel(px),t,dedans);",
    " }",
    " col+=(hash1(gl_FragCoord.xy)-.5)/255.;",                  // tramage : pas de bandes dans les dégradés sombres
    " SORTIE=vec4(col,1.);",
    "}"
  ].join("\n");

  /* ------------------------------------------------------------------ *
   *  createTerre
   * ------------------------------------------------------------------ */
  var DEFAUT = {
    texture: null,            // texture de base (URI de données, URL, image, canvas, ImageBitmap) ; défaut : createTerre.textures[2048]
    textures: null,           // textures plus fines : [{size:4096,url:"terre_4096.jpg",js:"terre_4096.js"}, …]
    progressive: true,        // charger les textures plus fines
    large: 1200,              // plus grand côté de l'écran (pixels CSS) à partir duquel la texture 8192 est chargée
    r0: 0.43,                 // rayon du globe à z = 1, en fraction de min(largeur, hauteur)
    flatRange: [2.25, 2.8],   // zooms entre lesquels le globe s'aplatit ; null : jamais
    dprMax: 2,
    scale: 1,                 // facteur de résolution interne (1 = pleine résolution)
    adaptive: true,           // mesure le coût d'une image au démarrage et réduit la résolution interne si besoin
    budgetMs: 11,
    stars: 1, nebula: 1, atmosphere: 1, shade: 1,
    parallax: 0.55,           // déplacement du ciel, en pixels CSS par degré de rotation de la Terre
    light: [-0.42, 0.5, 0.76],
    space: [5, 7, 13],        // --space
    anisotropy: 8,
    autoResize: true,
    forceCanvas2D: false,
    detail: null,             // dossier des tuiles de détail <i>_<j>.jpg (refonte/globe/outils/tuiles.py), ex. "terre_detail/" ; null : aucune
    onTexture: null,          // (taille) quand une texture devient active
    onFallback: null          // (raison) quand le rendu passe en canvas 2D
  };

  function createTerre(canvas, options) {
    var o = {}, k;
    for (k in DEFAUT) o[k] = DEFAUT[k];
    for (k in (options || {})) if (options[k] !== undefined) o[k] = options[k];
    var L = o.light, ln = Math.hypot(L[0], L[1], L[2]) || 1; L = [L[0] / ln, L[1] / ln, L[2] / ln];

    var view = { W: 0, H: 0, dpr: 1, scale: o.scale, cx: 0, cy: 0, R: 1, lon: 0, lat: 0, z: 1, flat: 0, mode: 0 };
    var stats = { renderer: "", gpu: "", webgl: 0, texture: 0, detail: 0, maxTexture: 0, anisotropy: 0, scale: o.scale, benchMs: null, frames: 0, fallback: null };
    var mort = false, lastCam = null, raf = 0, lastRenderT = -1e9;
    var starLon = 0, starLat = 0, prevLon = null, prevLat = null;
    var gl = null, prog = null, U = {}, buf = null, glv = 0, extAniso = null, perdu = false, lent = false, logiciel = false;
    var texA = null, texB = null, fadeT0 = 0, FADE = 420;   // texA : active ; texB : en cours de fondu
    var baseImg = null;                                     // image de base (pour le repli 2D et après une restauration de contexte)
    var c2d = null;                                         // rendu de repli
    var ro = null, chargeId = 0;
    var det = null, dcache = new Map(), DT = 1024, DPAS = 15, vide = null;   // détail : texture de la fenêtre, images des tuiles (les plus récentes)

    /* ---------- dimensions ---------- */
    function resize() {
      if (mort) return api;
      var W = canvas.clientWidth || canvas.width || 1, H = canvas.clientHeight || canvas.height || 1;
      var dpr = Math.min(o.dprMax, root.devicePixelRatio || 1);
      var s = clamp(view.scale, 0.3, 1);
      var w = Math.max(1, Math.round(W * dpr * s)), h = Math.max(1, Math.round(H * dpr * s));
      view.W = W; view.H = H; view.dpr = dpr;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      if (gl && !perdu) gl.viewport(0, 0, w, h);
      if (c2d) c2d.resize();
      return api;
    }
    function surResize() { if (mort) return; resize(); if (lastCam) dessiner(); }

    /* ---------- caméra ---------- */
    function poser(cam) {
      cam = cam || {};
      var ll = cam.ll;
      view.lon = +(ll ? ll[0] : cam.lon != null ? cam.lon : view.lon) || 0;
      view.lat = clamp(+(ll ? ll[1] : cam.lat != null ? cam.lat : view.lat) || 0, -90, 90);
      view.z = cam.z != null ? +cam.z : view.z;
      view.R = cam.R != null ? +cam.R : o.r0 * Math.min(view.W, view.H) * view.z;
      view.cx = cam.cx != null ? +cam.cx : view.W / 2;
      view.cy = cam.cy != null ? +cam.cy : view.H / 2;
      view.flat = cam.flat != null ? clamp(+cam.flat, 0, 1) : (o.flatRange ? smooth(o.flatRange[0], o.flatRange[1], view.z) : 0);
      view.mode = view.flat >= 0.5 ? 1 : 0;
      // parallaxe du ciel : on cumule les petits déplacements (pas de saut au passage de l'antiméridien)
      if (prevLon != null) {
        var dl = wrap180(view.lon - prevLon), dp = view.lat - prevLat;
        if (Math.abs(dl) < 60) { starLon += dl; starLat += dp; }
      }
      prevLon = view.lon; prevLat = view.lat;
    }

    function render(cam) {
      if (mort) return view;
      if ((root.devicePixelRatio || 1) !== render._dpr) { render._dpr = root.devicePixelRatio || 1; resize(); }
      poser(cam); lastCam = true;
      // image inchangée (caméra, taille, réglages) : on ne relance pas le nuanceur plein écran (l'hôte redessine sa couche à chaque image,
      // la Terre seulement si elle bouge) ; textures, tuiles et taille redessinent d'elles-mêmes (dessiner)
      var k = [view.lon, view.lat, view.R, view.cx, view.cy, view.flat, canvas.width, canvas.height, o.shade, o.atmosphere, o.stars, o.nebula].join();
      if (k === render._k && !texB) return view;   // render._k = null force le dessin : une photo (atlasPhoto) d'un canevas WebGL ne se lit que juste après son dessin, sinon elle est noire
      render._k = k; dessiner();
      return view;
    }

    function dessiner() {
      lastRenderT = now(); stats.frames++;
      if (gl && !perdu && !lent && texA) dessinerGL(); else if (c2d) c2d.draw();
      if (texB && !raf) raf = root.requestAnimationFrame(tic);   // fondu en cours : on continue même si l'hôte ne redessine pas
    }
    function tic() {
      raf = 0; if (mort || !lastCam) return;
      if (now() - lastRenderT > 12) dessiner(); else if (texB) raf = root.requestAnimationFrame(tic);
    }
    function now() { return root.performance && performance.now ? performance.now() : Date.now(); }

    /* ---------- WebGL ---------- */
    function compile(type, src) {
      var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { var log = gl.getShaderInfoLog(s); gl.deleteShader(s); throw new Error("terre.js : nuanceur — " + log); }
      return s;
    }
    function initGL() {
      var attrs = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" };
      var g = null; glv = 0;
      try { g = canvas.getContext("webgl2", attrs); if (g) glv = 2; } catch (e) { g = null; }
      if (!g) { try { g = canvas.getContext("webgl", attrs) || canvas.getContext("experimental-webgl", attrs); if (g) glv = 1; } catch (e) { g = null; } }
      if (!g) return false;
      gl = g;
      try {
        var hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT), prec = hp && hp.precision > 0 ? "highp" : "mediump";
        var mode = 0, head;
        if (glv === 2) { mode = 2; head = "#version 300 es\nprecision " + prec + " float;\nprecision " + prec + " sampler2D;\nout vec4 sortie;\n#define SORTIE sortie\n#define TEX2D texture\n"; }
        else {
          head = "";
          if (gl.getExtension("OES_standard_derivatives")) { mode = 1; head += "#extension GL_OES_standard_derivatives : enable\n"; }
          head += "precision " + prec + " float;\n#define SORTIE gl_FragColor\n#define TEX2D texture2D\n";
        }
        head += "#define MODE_GRAD " + mode + "\n";
        var vs = compile(gl.VERTEX_SHADER, glv === 2 ? "#version 300 es\nin vec2 aP;void main(){gl_Position=vec4(aP,0.,1.);}" : VERT);
        var fs = compile(gl.FRAGMENT_SHADER, head + FRAG);
        prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.bindAttribLocation(prog, 0, "aP"); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("terre.js : liaison — " + gl.getProgramInfoLog(prog));
        gl.deleteShader(vs); gl.deleteShader(fs);
        gl.useProgram(prog);
        ["uRes", "uPx", "uC", "uR", "uRot", "uTex", "uTex2", "uMix", "uDet", "uDetB", "uDetOn", "uLight", "uFx", "uSpace", "uStar"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
        buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
        gl.uniform1i(U.uTex, 0); gl.uniform1i(U.uTex2, 1); gl.uniform1i(U.uDet, 3);
        extAniso = gl.getExtension("EXT_texture_filter_anisotropic") || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic");
        stats.webgl = glv; stats.renderer = "webgl" + glv;
        stats.maxTexture = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        stats.anisotropy = extAniso ? Math.min(o.anisotropy, gl.getParameter(extAniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
        gl.viewport(0, 0, canvas.width, canvas.height);
        var dbg = gl.getExtension("WEBGL_debug_renderer_info");
        stats.gpu = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "") : "";
        logiciel = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(stats.gpu);
        return true;
      } catch (e) {
        if (root.console && console.warn) console.warn(e.message || e);
        gl = null; prog = null; return false;
      }
    }

    function pot(n) { return (n & (n - 1)) === 0; }
    // crée une texture GL à partir d'une image ; renvoie null si impossible (image trop grande, source « teintée », mémoire)
    function creerTexture(src) {
      var w = src.naturalWidth || src.videoWidth || src.width, h = src.naturalHeight || src.videoHeight || src.height;
      if (!w || !h) return null;
      var max = stats.maxTexture, source = src;
      if (w > max || h > max || (glv === 1 && !(pot(w) && pot(h)))) {   // réduction ou mise à une puissance de deux
        var k = Math.min(1, max / w, max / h), cw = Math.round(w * k), ch = Math.round(h * k);
        if (glv === 1) { cw = Math.pow(2, Math.floor(Math.log(cw) / Math.LN2 + 1e-9)); ch = Math.pow(2, Math.floor(Math.log(ch) / Math.LN2 + 1e-9)); }
        var c = document.createElement("canvas"); c.width = cw; c.height = ch;
        c.getContext("2d").drawImage(src, 0, 0, cw, ch); source = c; w = cw; h = ch;
      }
      var t = gl.createTexture();
      try {
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source);
        if (gl.getError() !== gl.NO_ERROR) throw new Error("texImage2D");
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (extAniso && stats.anisotropy > 1) gl.texParameterf(gl.TEXTURE_2D, extAniso.TEXTURE_MAX_ANISOTROPY_EXT, stats.anisotropy);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.activeTexture(gl.TEXTURE0);
        return { tex: t, size: w };
      } catch (e) {   // SecurityError (image d'une autre origine, page ouverte en file://) ou mémoire insuffisante
        gl.deleteTexture(t); gl.activeTexture(gl.TEXTURE0); return null;
      }
    }
    function activer(T, fondu) {
      if (!T) return false;
      if (!texA || !fondu) { if (texA) gl.deleteTexture(texA.tex); if (texB) { gl.deleteTexture(texB.tex); texB = null; } texA = T; }
      else { if (texB) { gl.deleteTexture(texA.tex); texA = texB; } texB = T; fadeT0 = now(); }
      stats.texture = T.size;
      if (o.onTexture) try { o.onTexture(T.size); } catch (e) {}
      return true;
    }

    function dessinerGL() {
      var mix = 0;
      if (texB) {
        mix = clamp((now() - fadeT0) / FADE, 0, 1); mix = mix * mix * (3 - 2 * mix);
        if (mix >= 1) { gl.deleteTexture(texA.tex); texA = texB; texB = null; mix = 0; }
      }
      if (enAttente && finesse()) { var f1 = enAttente; enAttente = null; f1(); }
      var f0 = view.lat * RAD;
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, texA.tex);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, (texB || texA).tex);
      var dOn = detail();
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, dOn ? det.tex : texA.tex);
      gl.uniform1f(U.uDetOn, dOn ? 1 : 0);
      if (dOn) gl.uniform4f(U.uDetB, det.i0 / 24, det.j0 / 12, det.n / 24, det.n / 12);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uPx, view.W / canvas.width, view.H / canvas.height);
      gl.uniform2f(U.uC, view.cx, view.cy);
      gl.uniform1f(U.uR, view.R);
      gl.uniform4f(U.uRot, Math.sin(f0), Math.cos(f0), view.lon * RAD, view.flat);
      gl.uniform1f(U.uMix, mix);
      gl.uniform3f(U.uLight, L[0], L[1], L[2]);
      gl.uniform4f(U.uFx, o.shade, o.atmosphere, o.stars, o.nebula);
      gl.uniform3f(U.uSpace, o.space[0] / 255, o.space[1] / 255, o.space[2] / 255);
      gl.uniform2f(U.uStar, starLon * o.parallax, -starLat * o.parallax);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    /* ---------- détail : tuiles de 15° (1024 px, 68 px par degré) autour du centre de l'écran ----------
       utilisées seulement quand l'écran demande plus de pixels par degré que la texture de base ; mêmes couleurs que celle-ci */
    function detail() {   // → true si la fenêtre de détail est à mélanger
      if (!o.detail || (o.adaptive && stats.benchMs == null) || view.R * RAD * view.dpr * clamp(view.scale, 0.3, 1) <= stats.texture / 360 * 1.15) return false;
      if (!det) {
        var n = Math.max(view.W, view.H) >= o.large && !(root.navigator && navigator.deviceMemory < 4) ? 4 : glv === 2 ? 3 : 2;
        while (n > 1 && n * DT > stats.maxTexture) n--;
        if (glv === 1 && n === 3) n = 2;   // WebGL 1 : côtés en puissances de deux (mipmaps)
        det = { tex: gl.createTexture(), n: n, i0: -1, j0: -1 };
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, det.tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        if (extAniso && stats.anisotropy > 1) gl.texParameterf(gl.TEXTURE_2D, extAniso.TEXTURE_MAX_ANISOTROPY_EXT, stats.anisotropy);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n * DT, n * DT, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);   // allouée une fois (alpha 0)
      }
      var c = invert(view.W / 2, view.H / 2) || [view.lon, view.lat], n = det.n, h = n / 2, marge = n > 2 ? h - 0.5 : 0.75;
      var ci = (c[0] + 180) / DPAS, cj = (90 - c[1]) / DPAS, j0 = clamp(Math.round(cj - h), 0, 12 - n);
      var di = ((ci - det.i0 - h) % 24 + 36) % 24 - 12;   // écart au centre de la fenêtre, en tuiles (le tour du monde compris)
      if (det.i0 < 0 || Math.abs(di) > marge || (Math.abs(cj - det.j0 - h) > marge && j0 !== det.j0)) {   // fenêtre déplacée
        det.i0 = ((Math.round(ci - h) % 24) + 24) % 24; det.j0 = j0; stats.detail = 0;
        // fenêtre déplacée : pas de réallocation (texImage2D au rendu : à éviter, emscripten « Optimizing WebGL ») ; les cases sans tuile en mémoire sont vidées
        for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) if (!tuile((det.i0 + a) % 24, det.j0 + b, true)) {
          if (!vide) vide = new Uint8Array(DT * DT * 4);
          gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, det.tex); gl.texSubImage2D(gl.TEXTURE_2D, 0, a * DT, b * DT, DT, DT, gl.RGBA, gl.UNSIGNED_BYTE, vide);
        }
        det.mip = true;
      }
      gl.activeTexture(gl.TEXTURE0);
      if (det.mip && stats.detail > 0) { det.mip = false; mipmaps(); }
      return !!det && stats.detail > 0;
    }
    function tuile(i, j, lot) {   // pose la tuile si elle est en mémoire, sinon la demande
      var k = i + "_" + j, im = dcache.get(k);
      if (im === undefined) {
        dcache.set(k, null);   // demandée
        charger(o.detail + k + ".jpg", function (img) {
          if (mort) { if (img && img.close) img.close(); return; }
          if (!img) return dcache.delete(k);
          dcache.set(k, img);
          for (var it = dcache.keys(), x; dcache.size > 40 && !(x = it.next()).done;) { var v = dcache.get(x.value); if (v) { if (v.close) v.close(); dcache.delete(x.value); } }
          if (det && gl && !perdu && tuile(i, j, false) && lastCam && !raf) raf = root.requestAnimationFrame(tic);   // plusieurs tuiles d'un coup : une seule image
        });
        return false;
      }
      if (!im || !det) return false;
      var a = ((i - det.i0) % 24 + 24) % 24, b = j - det.j0;
      if (a >= det.n || b < 0 || b >= det.n) return false;
      dcache.delete(k); dcache.set(k, im);   // la plus récente
      try {
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, det.tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, a * DT, b * DT, gl.RGBA, gl.UNSIGNED_BYTE, im);
        det.mip = true;   // mipmaps refaites une fois, à l'image suivante, même si plusieurs tuiles arrivent
        gl.activeTexture(gl.TEXTURE0);
        stats.detail++; return true;
      } catch (e) { o.detail = null; gl.activeTexture(gl.TEXTURE0); return false; }   // image d'une autre origine (page en file://)
    }
    function mipmaps() { gl.activeTexture(gl.TEXTURE3); gl.generateMipmap(gl.TEXTURE_2D); gl.activeTexture(gl.TEXTURE0); }

    // coût d'une image à pleine résolution (ms), estimé une fois sur un neuvième de l'écran ;
    // réduit la résolution interne si le budget est dépassé, et passe en canvas 2D si WebGL est émulé par le processeur
    function etalonnerDebit() {
      if (!o.adaptive || !gl || perdu || lent || !texA || stats.benchMs != null) return;
      if (logiciel) { stats.benchMs = -1; return tropLent("WebGL émulé par le processeur"); }
      try {
        var px = new Uint8Array(4), t, best = 1e9, i, w = canvas.width, h = canvas.height;
        if (!lastCam) poser({});
        gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(w / 3), Math.floor(h / 3), Math.ceil(w / 3), Math.ceil(h / 3));
        for (i = 0; i < 4; i++) {
          t = now(); dessinerGL(); gl.readPixels(Math.floor(w / 2), Math.floor(h / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
          t = (now() - t) * 9; if (i >= 1) best = Math.min(best, t);
          if (i >= 1 && best > 12 * o.budgetMs) break;
        }
        gl.disable(gl.SCISSOR_TEST);
        stats.benchMs = Math.round(best * 10) / 10;
        if (best > 10 * o.budgetMs) return tropLent("WebGL trop lent");   // même à demi-résolution, bien en dessous de 30 images/s
        if (best > o.budgetMs) {
          view.scale = clamp(Math.floor(Math.sqrt(o.budgetMs / best) * 20) / 20 * o.scale, 0.5, 1);
          stats.scale = view.scale; resize();
        }
      } catch (e) { try { gl.disable(gl.SCISSOR_TEST); } catch (e2) {} }
    }
    function tropLent(raison) {
      lent = true; chargeId++;
      if (texA) gl.deleteTexture(texA.tex); if (texB) gl.deleteTexture(texB.tex); texA = texB = null;
      if (det) { gl.deleteTexture(det.tex); det = null; }
      repli(raison);
    }

    /* ---------- chargement des textures ---------- */
    function charger(src, cb) {   // cb(image | null)
      if (!src) return cb(null);
      if (typeof src !== "string") return cb(src);
      var http = /^https?:/i.test(root.location ? root.location.protocol : ""), data = /^(data|blob):/i.test(src);
      if (http && !data && root.fetch && root.createImageBitmap) {   // décodage hors du fil principal
        root.fetch(src).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
          .then(function (b) { return root.createImageBitmap(b); })
          .then(function (bm) { cb(bm); }, function () { cb(null); });
        return;
      }
      var im = new Image();
      im.decoding = "async";
      im.onload = function () {
        if (im.decode) im.decode().then(function () { cb(im); }, function () { cb(im); }); else cb(im);
      };
      im.onerror = function () { cb(null); };
      im.src = src;
    }
    function chargerScript(url, taille, cb) {   // variante « .js » : createTerre.fournir(taille, "data:…") — fonctionne aussi en file://
      if (createTerre.textures[taille]) return cb(createTerre.textures[taille]);
      var s = document.createElement("script"); s.async = true;
      s.onload = function () { s.remove(); cb(createTerre.textures[taille] || null); };
      s.onerror = function () { s.remove(); cb(null); };
      s.src = url; document.head.appendChild(s);
    }
    var enAttente = null;
    function finesse() { return view.R * RAD * view.dpr * clamp(view.scale, 0.3, 1) > 4096 / 360 * (o.detail ? 2.3 : 1.15); }   // avec les tuiles de détail, le centre est déjà net
    function suite(id) {   // textures plus fines, l'une après l'autre
      var liste = (o.textures || []).slice().sort(function (a, b) { return a.size - b.size; }), i = 0;
      var conn = root.navigator && (navigator.connection || navigator.mozConnection || navigator.webkitConnection);
      var eco = !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "")));
      var fichier = !/^https?:/i.test(root.location ? root.location.protocol : "");
      (function etape() {
        if (mort || id !== chargeId || !gl || perdu || !o.progressive || i >= liste.length) return;
        var t = liste[i++];
        if (t.size <= stats.texture) return etape();
        if (t.size > stats.maxTexture) return;
        if (eco && t.size > 4096) return;
        if (t.size > 4096 && (Math.max(view.W, view.H) < o.large || (root.navigator && navigator.deviceMemory && navigator.deviceMemory < 4))) return;
        if (t.size > 4096 && !finesse()) { i--; enAttente = etape; return; }   // 4,8 Mo : seulement quand l'écran montre plus de détails que la 4096 (zoom, écran dense)
        var fin = function (img) {
          if (mort || id !== chargeId || !gl || perdu) { if (img && img.close) img.close(); return; }
          var ok = img ? activer(creerTexture(img), true) : false;
          if (img && img.close) img.close();
          if (ok && lastCam) dessiner();
          if (ok) attendre(etape); // on laisse passer le fondu avant la suivante
        };
        var viaJs = t.js && (fichier || !t.url);
        if (createTerre.textures[t.size]) charger(createTerre.textures[t.size], fin);   // déjà fournie (intégrée à la page)
        else if (viaJs) chargerScript(t.js, t.size, function (uri) { charger(uri, fin); });
        else if (t.url) charger(t.url, fin);
        else etape();
      })();
    }
    function attendre(f) { root.setTimeout(f, FADE + 200); }

    function setTexture(src, cb) {
      var id = ++chargeId;
      charger(src, function (img) {
        if (mort || id !== chargeId) return;
        var ok = false;
        if (img) {
          if (gl && !perdu) ok = activer(creerTexture(img), !!texA);
          if (c2d) { c2d.setImage(img); ok = true; }
          if (ok && !baseImg) baseImg = img;
        }
        if (ok && lastCam) dessiner();
        if (cb) cb(ok);
      });
      return api;
    }

    /* ---------- repli canvas 2D ---------- */
    function Repli(cv, propre) {
      var ctx = cv.getContext("2d"), tex = null, TW = 0, TH = 0, petit = document.createElement("canvas"), pctx = petit.getContext("2d"), img = null, ciel = null;
      function resizeR() {
        if (!propre) { cv.width = canvas.width; cv.height = canvas.height; cv.style.left = canvas.offsetLeft + "px"; cv.style.top = canvas.offsetTop + "px"; cv.style.width = view.W + "px"; cv.style.height = view.H + "px"; }
        ciel = null;
      }
      function setImage(im) {
        try {
          var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 2048 / w);
          var c = document.createElement("canvas"); c.width = TW = Math.round(w * k); c.height = TH = Math.round(h * k);
          var g = c.getContext("2d"); g.drawImage(im, 0, 0, TW, TH);
          tex = new Uint32Array(g.getImageData(0, 0, TW, TH).data.buffer);
          stats.texture = TW;
        } catch (e) { tex = null; }
      }
      function fondCiel() {
        if (ciel) return ciel;
        var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; var s = c.getContext("2d"), k = cv.width / view.W;
        s.fillStyle = "rgb(" + o.space.join(",") + ")"; s.fillRect(0, 0, c.width, c.height);
        if (o.nebula) { var g = s.createLinearGradient(0, c.height * .9, c.width, c.height * .25); g.addColorStop(0, "rgba(40,60,90,0)"); g.addColorStop(.5, "rgba(40,60,90," + .16 * o.nebula + ")"); g.addColorStop(1, "rgba(40,60,90,0)"); s.fillStyle = g; s.fillRect(0, 0, c.width, c.height); }
        if (o.stars) {
          var q = 7, rnd = function () { return (q = (q * 16807) % 2147483647) / 2147483647; }, n = Math.round(view.W * view.H / 2300);
          for (var i = 0; i < n; i++) { var x = rnd() * c.width, y = rnd() * c.height, b = Math.pow(rnd(), 4), t = rnd();
            s.globalAlpha = (.2 + .8 * b) * o.stars; s.fillStyle = t < .14 ? "#ffe6bd" : t < .3 ? "#ccdfff" : "#f5f7ff"; s.beginPath(); s.arc(x, y, (.6 + .9 * b) * k, 0, TAU); s.fill(); }
          s.globalAlpha = 1;
        }
        return ciel = c;
      }
      function passe(mode) {   // rendu par pixel à résolution réduite, puis agrandi
        var f = Math.max(1, Math.sqrt(cv.width * cv.height / 130000)), bw = Math.ceil(cv.width / f), bh = Math.ceil(cv.height / f);
        if (petit.width !== bw || petit.height !== bh || !img) { petit.width = bw; petit.height = bh; img = pctx.createImageData(bw, bh); }
        var out = new Uint32Array(img.data.buffer); out.fill(0);
        var l0 = view.lon * RAD, p0 = view.lat * RAD, sp = Math.sin(p0), cp = Math.cos(p0), inv = 1 / view.R, s2 = f * view.W / cv.width, cx = view.cx, cy = view.cy, sh0 = o.shade;
        for (var j = 0; j < bh; j++) {
          var Ys = (cy - (j + .5) * s2) * inv;
          for (var i = 0; i < bw; i++) {
            var Xs = ((i + .5) * s2 - cx) * inv, Xn, Yn, Zn, sh = 1;
            if (mode === 0) { var q = Xs * Xs + Ys * Ys; if (q > 1.1) continue; Xn = Xs; Yn = Ys; if (q > 1) { q = 1 / Math.sqrt(q); Xn *= q; Yn *= q; Zn = 0; } else Zn = Math.sqrt(1 - q);   // un peu au-delà du bord : le découpage circulaire reste net
              var jour = smooth(-.45, .95, Xn * L[0] + Yn * L[1] + Zn * L[2]); sh = 1 + sh0 * ((.46 + .64 * jour) * (.66 + .34 * smooth(0, .42, Zn)) - 1); }
            else if (mode === 2) { var w = morphInv(Xs, Ys, view.flat); if (!w) continue; Xn = w[0]; Yn = w[1]; Zn = w[2]; }
            else { if (Ys > HALF || Ys < -HALF || Xs > PI || Xs < -PI) continue; var cphi = Math.cos(Ys); Xn = cphi * Math.sin(Xs); Yn = Math.sin(Ys); Zn = cphi * Math.cos(Xs); }
            var la = Math.asin(clamp(Zn * sp + Yn * cp, -1, 1)), lo = l0 + Math.atan2(Xn, Zn * cp - Yn * sp);
            var u = ((lo / PI + 1) * .5 * TW) | 0; u = ((u % TW) + TW) % TW; var v = ((.5 - la / PI) * TH) | 0; if (v < 0) v = 0; else if (v >= TH) v = TH - 1;
            var c = tex[v * TW + u];
            out[j * bw + i] = 0xff000000 | (Math.min(255, ((c >> 16) & 255) * sh) << 16) | (Math.min(255, ((c >> 8) & 255) * sh) << 8) | Math.min(255, (c & 255) * sh);
          }
        }
        pctx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
        ctx.drawImage(petit, 0, 0, bw * f, bh * f);
      }
      function draw() {
        var k = cv.width / view.W, R = view.R, cx = view.cx, cy = view.cy, g;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(fondCiel(), 0, 0);
        if (!tex) return;
        if (view.flat <= 0) {
          ctx.setTransform(k, 0, 0, k, 0, 0);
          if (o.atmosphere) { g = ctx.createRadialGradient(cx, cy, R * .99, cx, cy, R * 1.075); g.addColorStop(0, "rgba(96,160,255," + .42 * o.atmosphere + ")"); g.addColorStop(.35, "rgba(96,160,255," + .13 * o.atmosphere + ")"); g.addColorStop(1, "rgba(96,160,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R * 1.075, 0, TAU); ctx.fill(); }
          ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip(); ctx.setTransform(1, 0, 0, 1, 0, 0); passe(0);
          ctx.setTransform(k, 0, 0, k, 0, 0);
          if (o.atmosphere) { g = ctx.createRadialGradient(cx, cy, R * .8, cx, cy, R); g.addColorStop(0, "rgba(90,150,235,0)"); g.addColorStop(1, "rgba(90,150,235," + .26 * o.atmosphere + ")"); ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R); }
          ctx.restore();
        }
        else if (view.flat < 1) { ctx.setTransform(1, 0, 0, 1, 0, 0); passe(2); }   // passage : une seule image déformée, comme le shader
        else { ctx.setTransform(1, 0, 0, 1, 0, 0); passe(1); }
      }
      return { resize: resizeR, setImage: setImage, draw: draw, canvas: cv };
    }
    function repli(raison) {
      if (c2d || mort) return;
      var cv = canvas, propre = !gl;   // sans contexte WebGL, on dessine dans le canvas fourni ; sinon dans un canvas superposé
      if (!propre) {
        cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true");
        cv.style.cssText = "position:absolute;pointer-events:none;";
        if (canvas.parentNode) canvas.parentNode.insertBefore(cv, canvas.nextSibling);
      }
      try { c2d = Repli(cv, propre); } catch (e) { c2d = null; return; }
      c2d.resize();
      if (baseImg) c2d.setImage(baseImg);
      stats.renderer = "canvas2d"; stats.fallback = raison;
      if (o.onFallback) try { o.onFallback(raison); } catch (e) {}
    }
    function finRepli() { if (c2d && c2d.canvas !== canvas) { c2d.canvas.remove(); c2d = null; } }

    function surPerte(e) {
      e.preventDefault(); perdu = true; texA = texB = null; det = null; stats.detail = 0; chargeId++;
      repli("contexte WebGL perdu"); if (lastCam) dessiner();
    }
    function surRetour() {
      if (mort || lent) return;
      perdu = false; U = {};
      if (!initGL()) { perdu = true; return; }
      resize();
      var id = ++chargeId;
      if (baseImg && activer(creerTexture(baseImg), false)) { finRepli(); stats.renderer = "webgl" + glv; stats.fallback = null; if (lastCam) dessiner(); suite(id); }
      else perdu = true;
    }

    /* ---------- API ---------- */
    function project(lon, lat, out, mode) { return projeter(view, lon, lat, mode == null ? view.mode : mode, out); }
    function invert(x, y, mode, out) { return inverser(view, x, y, mode == null ? view.mode : mode, out); }
    function d3(mode) { return { rotate: [-view.lon, -view.lat, 0], scale: view.R, translate: [view.cx, view.cy], flat: mode == null ? view.mode : mode }; }
    function destroy() {
      if (mort) return; mort = true; chargeId++;
      if (raf) root.cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); else root.removeEventListener("resize", surResize);
      canvas.removeEventListener("webglcontextlost", surPerte, false);
      canvas.removeEventListener("webglcontextrestored", surRetour, false);
      if (c2d && c2d.canvas !== canvas) c2d.canvas.remove();
      if (gl && !perdu) {
        if (texA) gl.deleteTexture(texA.tex); if (texB) gl.deleteTexture(texB.tex); if (det) gl.deleteTexture(det.tex);
        if (buf) gl.deleteBuffer(buf); if (prog) gl.deleteProgram(prog);
        var lc = gl.getExtension("WEBGL_lose_context"); if (lc) lc.loseContext();
      }
      dcache.forEach(function (v) { if (v && v.close) v.close(); }); dcache.clear();
      gl = null; c2d = null; texA = texB = null; det = null; baseImg = null;
    }
    var api = { render: render, resize: resize, setTexture: setTexture, destroy: destroy, project: project, invert: invert, d3: d3, view: view, stats: stats, options: o, canvas: canvas };

    /* ---------- démarrage ---------- */
    resize();
    if (!o.forceCanvas2D && initGL()) {
      canvas.addEventListener("webglcontextlost", surPerte, false);
      canvas.addEventListener("webglcontextrestored", surRetour, false);
    } else {
      gl = null; repli(o.forceCanvas2D ? "canvas 2D demandé" : "WebGL indisponible");
    }
    if (o.autoResize) {
      if (root.ResizeObserver) { ro = new ResizeObserver(surResize); ro.observe(canvas); }
      else root.addEventListener("resize", surResize);
    }
    var base = o.texture || createTerre.textures[2048] || createTerre.textures[4096];
    if (base) {
      setTexture(base, function (ok) {
        if (mort) return;
        if (!ok && gl && !perdu && !texA) { // texture inutilisable en WebGL : rien à afficher, on garde le ciel
          return;
        }
        etalonnerDebit();
        if (lastCam) dessiner();
        if (!lent) suite(chargeId);
      });
    }
    return api;
  }

  createTerre.textures = {};
  createTerre.fournir = function (taille, uri) { createTerre.textures[taille] = uri; };
  createTerre.projeter = projeter;
  createTerre.inverser = inverser;
  createTerre.aplatissement = function (z, a, b) { return smooth(a == null ? 2.25 : a, b == null ? 2.8 : b, z); };
  createTerre.version = "1.0.0";

  root.createTerre = createTerre;
  if (typeof module === "object" && module.exports) module.exports = createTerre;
})(typeof window !== "undefined" ? window : this);
