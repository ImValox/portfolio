/* ==================================================================
   CONFIG — remplace le modèle de démo par le tien
   ------------------------------------------------------------------
   1. Exporte ton modèle en .glb (Blender, Tripo, Meshy, Mixamo…)
      La compression Draco ou Meshopt est acceptée : coche-la
      à l'export Blender pour un fichier beaucoup plus léger.
   2. Place-le dans un dossier "models/" à côté de index.html
   3. Remplace MODEL_URL par 'models/benjamin.glb'
   Si ton modèle a des animations nommées "idle" et "wave"
   (ou "agree"), elles seront jouées automatiquement.
   ================================================================== */
const DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/';
const MODEL_URL = 'models/benjamin-avaturn.glb'; // Avaturn + coucou Mixamo transféré (ancien avatar stylisé : models/benjamin.glb)
const MODEL_HEIGHT = 2;          // hauteur normalisée du modèle dans la scène
const TINT_DEMO_MODEL = MODEL_URL.includes('Xbot'); // habille le mannequin de démo aux couleurs du site

// Noms des os (le chargeur retire les points : « UpperArm.L » devient « UpperArmL »)
// (Mixamo : « mixamorig:LeftArm » devient « mixamorigLeftArm »)
const BONE_NAMES = {
  chest: /(chest|spine2)$/i,
  upL: /(upperarm\.?l|leftarm)$/i, foL: /(forearm\.?l|leftforearm)$/i, haL: /(hand\.?l|lefthand)$/i,
  upR: /(upperarm\.?r|rightarm)$/i, foR: /(forearm\.?r|rightforearm)$/i, haR: /(hand\.?r|righthand)$/i,
};
// Geste « je te présente ça » (degrés, repère du modèle) — réglable ici
const GESTURE = {
  up: [-18, 0, 30],     // bras : écarté sur le côté, un peu vers l'avant
  fore: [-60, 0, 20],   // avant-bras : plié vers l'avant, main ouverte vers l'extérieur
  hand: [0, -40, 0],    // paume tournée vers le haut
  head: [6, 16, 0],     // la tête suit le geste
  chest: [0, 7, -2],
};

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin, Flip, DrawSVGPlugin, CustomEase);
CustomEase.create('studio', 'M0,0 C0.62,0 0.12,1 1,1');
CustomEase.create('curtain', 'M0,0 C0.76,0 0.24,1 1,1');

/* ==================================================================
   Lenis — défilement fluide synchronisé avec ScrollTrigger
   ================================================================== */
let lenis = null;
if (!reduced && typeof Lenis !== 'undefined') {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (x) => 1 - Math.pow(1 - x, 4) });
    else target.scrollIntoView();
  });
});

/* ==================================================================
   Scène 3D — Three.js chargé dynamiquement (le site marche sans)
   ================================================================== */
const pointer = { x: 0, y: 0 };
window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / innerHeight) * 2 + 1;
}, { passive: true });

const stage = { ready: Promise.resolve(null), progress: () => 1, intro: null, wave: null, scrollGroup: null };
// Visibilité de la scène : le hero et le passage « Projets » ont chacun la leur
const vis = { hero: 1, guide: 0 };
// Gestes de l'avatar (0 = au repos, 1 = geste complet), animés par GSAP
// guide : 0 = place normale, 1 = avatar guide à gauche de la galerie Projets
const gesture = { right: 0, left: 0, guide: 0 };
const GUIDE = { x: -0.66, yaw: 0.5, scale: 0.62 }; // position (en demi-largeurs d'écran), orientation, taille
stage.gesture = gesture;

async function initScene() {
  let THREE, GLTFLoader, DRACOLoader, MeshoptDecoder, RoomEnvironment;
  try {
    THREE = await import('three');
    [{ GLTFLoader }, { DRACOLoader }, { MeshoptDecoder }, { RoomEnvironment }] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/loaders/DRACOLoader.js'),
      import('three/addons/libs/meshopt_decoder.module.js'),
      import('three/addons/environments/RoomEnvironment.js'),
    ]);
  } catch (err) {
    console.warn('Three.js indisponible, le site continue sans 3D.', err);
    return;
  }

  const canvas = $('#scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  const CAM = { y: 1.05, z: 4.6 };
  camera.position.set(0, CAM.y, CAM.z);

  // Lumières : clé blanche + contre-jour cobalt
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(2.5, 4, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -2; key.shadow.camera.right = 2;
  key.shadow.camera.top = 3; key.shadow.camera.bottom = -1;
  key.shadow.radius = 6;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x2b3cff, 5);
  rim.position.set(-3, 2.5, -3);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9ced8, 0.6));

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.12 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Hiérarchie : scroll > intro > regard souris > modèle
  const guideGroup = new THREE.Group();   // déplacement de l'avatar guide (section Projets)
  const scrollGroup = new THREE.Group();
  const introGroup = new THREE.Group();
  const lookGroup = new THREE.Group();
  scene.add(guideGroup); guideGroup.add(scrollGroup); scrollGroup.add(introGroup); introGroup.add(lookGroup);
  stage.scrollGroup = scrollGroup;
  stage.guideGroup = guideGroup;
  stage.introGroup = introGroup;
  stage.rim = rim;
  stage.camera = camera;

  let mixer = null, head = null, neck = null, model = null;
  // Animations Mixamo : un état de fond en boucle (idle, talk) et des gestes ponctuels par-dessus
  const acts = {};
  let current = null, oneShot = null, baseName = 'idle', hasClips = false;
  function crossTo(name, dur = 0.5) {
    const a = acts[name];
    if (!a) return false;
    if (a === current) { if (a === oneShot) a.reset().play(); return true; }
    a.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);
    if (current && dur > 0) a.crossFadeFrom(current, dur, false); else if (current) current.stop();
    a.play();
    current = a;
    return true;
  }
  // état de fond : idle (repos) ou talk (il parle avec les mains)
  stage.setBase = (name) => {
    baseName = acts[name] ? name : 'idle';
    if (!oneShot) crossTo(baseName, 0.6);
  };
  // geste ponctuel, puis retour à l'état de fond
  stage.playOnce = (name, reps = 1, fade = 0.35) => {
    const a = acts[name];
    if (!a) return false;
    a.setLoop(reps > 1 ? THREE.LoopRepeat : THREE.LoopOnce, reps);
    a.clampWhenFinished = true;
    oneShot = a;
    crossTo(name, fade);
    return true;
  };
  const bones = {};
  const restPose = []; // dernière pose animée de chaque os, rétablie à chaque image
  const look = { x: 0, y: 0 };

  let loaded = 0;
  stage.progress = () => loaded;
  stage.ready = new Promise((resolve) => {
    // Décodeurs pour les modèles compressés (Draco = géométrie, Meshopt = géométrie + animations)
    const draco = new DRACOLoader().setDecoderPath(DRACO_DECODER_PATH);
    const loader = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
    loader.load(MODEL_URL, (gltf) => {
      draco.dispose(); // libère le worker de décodage une fois le modèle chargé
      model = gltf.scene;

      // Normalise taille et position (pieds au sol, centré)
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const s = MODEL_HEIGHT / size.y;
      model.scale.setScalar(s);
      box.setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.x -= center.x; model.position.z -= center.z; model.position.y -= box.min.y;

      const skin = new THREE.MeshStandardMaterial({ color: 0xf4f5f8, roughness: 0.38, metalness: 0.05 });
      const joints = new THREE.MeshStandardMaterial({ color: 0x2b3cff, roughness: 0.25, metalness: 0.4 });
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          if (TINT_DEMO_MODEL) o.material = /joint/i.test(o.name) ? joints : skin;
        }
        if (o.isBone) {
          if (!head && /head$/i.test(o.name)) head = o;
          if (!neck && /neck$/i.test(o.name)) neck = o;
          // os des bras et du buste, pour les gestes calculés en direct
          for (const [k, re] of Object.entries(BONE_NAMES)) if (!bones[k] && re.test(o.name)) bones[k] = o;
        }
      });
      lookGroup.add(model);
      model.traverse((o) => { if (o.isBone) restPose.push([o, o.quaternion.clone()]); });

      // Animations
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(model);
        const byName = (n) => gltf.animations.find((c) => c.name.toLowerCase() === n.toLowerCase());
        for (const c of gltf.animations) acts[c.name] = mixer.clipAction(c);
        hasClips = !!(acts.talk || acts.point);
        // Modèle avec un seul clip : pose de repos = sa 1re image (2 clés : une seule ne « tient » pas)
        if (!acts.idle) {
          const src = byName('agree') || byName('wave') || gltf.animations[0];
          acts.idle = mixer.clipAction(new THREE.AnimationClip('idle', 1, src.tracks.map((t) => {
            const n = t.getValueSize(); const v = t.values.slice(0, n);
            return new t.constructor(t.name, [0, 1], [...v, ...v], t.getInterpolation());
          })));
        }
        mixer.addEventListener('finished', (e) => {
          if (e.action !== oneShot) return;
          oneShot = null;
          crossTo(baseName, 0.6);
        });
        crossTo('idle', 0);
      }
      loaded = 1;
      resolve(true);
    }, (xhr) => {
      if (xhr.total) loaded = Math.min(0.99, xhr.loaded / xhr.total);
    }, (err) => {
      console.warn('Modèle non chargé :', err);
      // Repli : une forme abstraite pour que le hero ne soit pas vide
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(0.55, 0.2, 220, 32),
        new THREE.MeshStandardMaterial({ color: 0x2b3cff, roughness: 0.2, metalness: 0.6 })
      );
      knot.position.y = 1; knot.castShadow = true;
      lookGroup.add(knot);
      stage.knot = knot;
      loaded = 1;
      resolve(false);
    });
  });

  // Salut : vrai coucou (clip « wave ») ou, à défaut, hochement de tête + pirouette
  stage.wave = () => {
    if (acts.wave && stage.playOnce('wave', 3, 0.25)) return;
    if (acts.agree) stage.playOnce('agree');
    gsap.timeline()
      .to(introGroup.position, { y: 0.18, duration: 0.25, ease: 'power2.out' })
      .to(introGroup.position, { y: 0, duration: 0.6, ease: 'bounce.out' })
      .to(introGroup.rotation, { y: `+=${Math.PI * 2}`, duration: 1, ease: 'studio' }, 0);
  };

  // Intro : le modèle tombe en tournant
  introGroup.position.y = 3.2;
  introGroup.rotation.y = -Math.PI * 1.25;
  stage.intro = () => gsap.timeline()
    .to(introGroup.position, { y: 0, duration: 1.5, ease: 'bounce.out' })
    .to(introGroup.rotation, { y: 0, duration: 2, ease: 'expo.out' }, 0)
    .fromTo(camera.position, { z: CAM.z + 2.5 }, { z: CAM.z, duration: 2.2, ease: 'expo.out' }, 0)
    .add(() => stage.playOnce?.('hello', 1, 0.4), 0.9);

  /* Gestes : rotations exprimées dans le repère du modèle (x = droite de l'écran,
     y = haut, z = vers la caméra), ajoutées par-dessus l'animation « idle ».
     « right » : le bras gauche se tend vers la droite de l'écran, paume ouverte.
     « left »  : le même geste, en miroir. */
  const D = Math.PI / 180;
  const qModel = new THREE.Quaternion(), qP = new THREE.Quaternion(), qR = new THREE.Quaternion();
  const qW = new THREE.Quaternion(), qLocal = new THREE.Quaternion(), eul = new THREE.Euler();
  function rotateInModel(bone, deg, w) {
    if (!bone || w <= 0.001) return;
    qR.setFromEuler(eul.set(deg[0] * D, deg[1] * D, deg[2] * D, 'YXZ'));
    qW.identity().slerp(qR, w);
    model.getWorldQuaternion(qModel).invert();
    bone.parent.getWorldQuaternion(qP).premultiply(qModel);           // orientation du parent, repère modèle
    qLocal.copy(qP).invert().multiply(qW).multiply(qP);                 // P⁻¹ · R · P
    bone.quaternion.premultiply(qLocal);
    bone.updateMatrixWorld(true);
  }
  function applyGesture(side, w, t) {
    if (w <= 0.001) return;
    const m = side === 'right' ? 1 : -1;                                 // miroir gauche / droite
    const S = side === 'right' ? 'L' : 'R';
    const sway = Math.sin(t * 1.6) * 3;                                  // le bras « respire »
    const g = GESTURE;
    const mir = (a) => [a[0], a[1] * m, a[2] * m];
    rotateInModel(bones.chest, mir(g.chest), w);
    rotateInModel(bones[`up${S}`], mir([g.up[0], g.up[1], g.up[2] + sway]), w);
    rotateInModel(bones[`fo${S}`], mir(g.fore), w);
    rotateInModel(bones[`ha${S}`], mir(g.hand), w);
    rotateInModel(head, mir(g.head), w);
  }
  stage.applyGesture = applyGesture;

  function halfWidth() { return Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * CAM.z * camera.aspect; }
  stage.halfWidth = halfWidth;

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    // Écran en portrait : on recule la caméra pour garder le nom lisible
    CAM.z = camera.aspect < 0.8 ? 6.8 : 4.6;
    CAM.y = camera.aspect < 0.8 ? 1.25 : 1.05;
    camera.position.y = CAM.y;
    if (!gsap.isTweening(camera.position)) camera.position.z = CAM.z;
    camera.updateProjectionMatrix();
  }
  resize();
  addEventListener('resize', resize);

  const clock = new THREE.Clock();
  gsap.ticker.add(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const o = Math.max(vis.hero, vis.guide);
    canvas.style.opacity = o;
    canvas.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    if (o < 0.01) return;
    // On repart de la dernière pose animée : les gestes calculés ne s'accumulent pas d'une image à l'autre.
    // (three.js ne réécrit un os que si sa valeur animée change : une pose fixe n'est écrite qu'une fois)
    for (const [b, q] of restPose) b.quaternion.copy(q);
    if (mixer) mixer.update(reduced ? 0 : dt);
    for (const [b, q] of restPose) q.copy(b.quaternion);
    // respiration légère : le buste monte et descend, l'avatar n'a pas l'air figé
    if (model && bones.chest && !reduced && !hasClips) {
      model.updateMatrixWorld(true);
      rotateInModel(bones.chest, [Math.sin(clock.elapsedTime * 1.3) * 1.4, Math.sin(clock.elapsedTime * 0.6) * 1.2, 0], 1);
    }
    if (model && !hasClips && (gesture.right > 0.001 || gesture.left > 0.001)) {
      model.updateMatrixWorld(true);
      const t = clock.elapsedTime;
      applyGesture('right', gesture.right, t);
      applyGesture('left', gesture.left, t);
    }
    look.x += (pointer.x - look.x) * 0.08;
    look.y += (pointer.y - look.y) * 0.08;
    // Avatar guide : recalculé à chaque image pour rester juste même pendant le scrub « À propos »
    const gk = gesture.guide;
    if (gk > 0) {
      const k = 1 + (GUIDE.scale - 1) * Math.min(gk, 1);
      guideGroup.scale.setScalar(k);
      guideGroup.position.x = gk * (GUIDE.x * halfWidth() - k * scrollGroup.position.x);
    } else if (guideGroup.position.x !== 0) {
      guideGroup.scale.setScalar(1); guideGroup.position.x = 0;
    }
    lookGroup.rotation.y = look.x * 0.35 + (gk > 0 ? (GUIDE.yaw - scrollGroup.rotation.y) : 0);
    if (mixer && head) { head.rotation.y += look.x * 0.6; head.rotation.x -= look.y * 0.35; }
    if (mixer && neck) { neck.rotation.y += look.x * 0.25; }
    if (stage.knot) { stage.knot.rotation.x += dt * 0.4; stage.knot.rotation.y += dt * 0.6; }
    camera.lookAt(0, CAM.y, 0);
    renderer.render(scene, camera);
  });
}
const sceneReady = initScene();

/* ==================================================================
   Préchargement + intro orchestrée
   ================================================================== */

async function boot() {
  const countEl = $('.loader__count');
  const counter = { v: 0 };
  const show = () => { countEl.textContent = Math.round(counter.v); };

  // Le compteur suit la progression réelle du modèle
  const follow = gsap.ticker.add(() => {
    const target = stage.progress() * 100;
    counter.v += (target - counter.v) * 0.08;
    show();
  });

  // Le modèle 3D (import + téléchargement) ne bloque l'écran qu'au maximum 1,5 s :
  // au-delà, le texte s'affiche et l'avatar fait son entrée dès qu'il est prêt.
  const modelReady = (async () => { await sceneReady; await stage.ready; })();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  await Promise.race([
    Promise.all([modelReady, document.fonts.ready]),
    Promise.all([wait(1500), Promise.race([document.fonts.ready, wait(2500)])]),
  ]);
  gsap.ticker.remove(follow);
  const heroSplit = new SplitText('.hero__name > span', { type: 'words,chars', mask: 'chars' });
  await gsap.to(counter, { v: 100, duration: 0.3, ease: 'power2.out', onUpdate: show });

  document.body.classList.remove('is-loading');
  if (lenis) lenis.start();

  if (reduced) {
    $('.loader')?.remove();
    modelReady.then(() => stage.intro?.().progress(1));
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'studio' } });
  tl.to('.loader__inner', { yPercent: 60, opacity: 0, duration: 0.45, ease: 'power3.in' })
    .to('.loader__panel--top', { yPercent: -100, duration: 0.9, ease: 'curtain' }, '-=0.1')
    .to('.loader__panel--bottom', { yPercent: 100, duration: 0.9, ease: 'curtain' }, '<')
    .add(() => $('.loader')?.remove())
    .from(heroSplit.chars, { yPercent: 110, rotate: 12, duration: 1.2, stagger: { each: 0.035, from: 'start' } }, '-=0.65')
    .add(() => modelReady.then(() => stage.intro?.()), '<0.1')
    .from('.bar__mark, .bar nav', { y: -40, opacity: 0, duration: 0.9, stagger: 0.1 }, '<0.3')
    .from('.hero__meta > *', { y: 30, opacity: 0, duration: 0.9, stagger: 0.1 }, '<0.2')
    .from('.hero__scroll', { opacity: 0, duration: 0.8 }, '<0.3');
}
boot();

/* ==================================================================
   Scroll : le modèle se déplace, les sections s'animent
   ================================================================== */
const mm = gsap.matchMedia();

sceneReady.then(() => {
  if (!stage.scrollGroup) return;
  const g = stage.scrollGroup;
  mm.add('(min-width: 901px)', () => {
    // Le modèle glisse à droite, se tourne vers le texte « À propos » et le montre du bras
    gsap.timeline({
      scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'center center', scrub: 1.2, invalidateOnRefresh: true },
    })
      .to(g.position, { x: () => stage.halfWidth() * 0.5, ease: 'none' }, 0)
      .to(g.rotation, { y: -0.55, ease: 'none' }, 0);
    ScrollTrigger.create({
      trigger: '.about', start: 'top 45%', end: 'bottom 20%',
      onToggle: ({ isActive }) => {
        // vrais clips : il montre le texte puis parle avec les mains ; sinon geste calculé
        stage.setBase?.(isActive ? 'talk' : 'idle');
        if (isActive) stage.playOnce?.('point');
        gsap.to(stage.gesture, {
          left: isActive ? 1 : 0, duration: isActive ? 1.1 : 0.6,
          ease: isActive ? 'back.out(1.7)' : 'power2.inOut', overwrite: 'auto',
        });
      },
    });
    gsap.to(vis, { hero: 0, ease: 'none', scrollTrigger: { trigger: '.search', start: 'top 95%', end: 'top 50%', scrub: true } });
  });
  mm.add('(max-width: 900px)', () => {
    gsap.to(g.position, { y: 0.6, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'top top', scrub: true } });
    gsap.to(vis, { hero: 0, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top 85%', end: 'top 35%', scrub: true } });
  });
});

/* ==================================================================
   Projets : galerie horizontale épinglée, l'avatar revient la présenter
   ================================================================== */
const track = $('.grid');
mm.add('(min-width: 901px)', () => {
  const dist = () => Math.max(0, track.scrollWidth - innerWidth);
  const slide = gsap.to(track, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: '.projects__pin', pin: true, start: 'top top', end: () => `+=${dist()}`,
      scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
    },
  });

  const now = $('.projects__now');
  $$('.project').forEach((card, i) => {
    // chaque carte pivote en entrant, sa grande lettre glisse plus lentement
    gsap.fromTo(card, { rotationY: -28, z: -160, opacity: 0.35, transformPerspective: 1400, transformOrigin: '0% 50%' }, {
      rotationY: 0, z: 0, opacity: 1, ease: 'none',
      scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'left 55%', scrub: true },
    });
    gsap.fromTo($('.project__media > :last-child', card), { xPercent: 10 }, {
      xPercent: -10, ease: 'none',
      scrollTrigger: { trigger: card, containerAnimation: slide, start: 'left right', end: 'right left', scrub: true },
    });
    ScrollTrigger.create({
      trigger: card, containerAnimation: slide, start: 'left 70%', end: 'right 70%',
      onToggle: ({ isActive }) => {
        card.classList.toggle('is-current', isActive);
        if (isActive && now.textContent !== String(i + 1)) {
          gsap.to(now, { duration: reduced ? 0 : 0.5, scrambleText: { text: String(i + 1), chars: '0123456789' } });
        }
      },
    });
  });

  // L'avatar réapparaît à gauche, plus petit, et présente les projets
  let guideOn = false;
  const showGuide = async () => {
    await sceneReady; await stage.ready;
    if (!stage.guideGroup || guideOn) return;
    guideOn = true;
    // seulement « guide » : vis.hero est piloté par le défilement, il ne faut pas couper ce tween-là
    gsap.killTweensOf(vis, 'guide');
    gsap.killTweensOf([stage.gesture, stage.introGroup.position]);
    document.body.classList.add('guide-front');
    gsap.set(stage.gesture, { guide: 1, left: 0 });
    gsap.timeline()
      .to(vis, { guide: 1, duration: 0.35 }, 0)
      .fromTo(stage.introGroup.position, { y: 2.6 }, { y: 0, duration: reduced ? 0 : 1.1, ease: 'bounce.out' }, 0)
      .to(stage.gesture, { right: 1, duration: 1.1, ease: 'back.out(1.7)' }, 0.55)
      .add(() => { stage.setBase?.('talk'); stage.playOnce?.('pointR'); }, 0.5)
      .to(stage.rim, { intensity: 11, duration: 0.8 }, 0);
  };
  const hideGuide = () => {
    if (!guideOn || !stage.guideGroup) return;
    guideOn = false;
    gsap.killTweensOf(vis, 'guide');
    gsap.killTweensOf(stage.gesture);
    stage.setBase?.('idle');
    gsap.timeline({ onComplete: () => {
      if (guideOn) return;
      document.body.classList.remove('guide-front');
      gsap.set(stage.gesture, { guide: 0, right: 0 });
      stage.rim.intensity = 5;
    } })
      .to(stage.gesture, { right: 0, duration: 0.35 }, 0)
      .to(vis, { guide: 0, duration: 0.4 }, 0);
  };
  ScrollTrigger.create({
    trigger: '.projects', start: 'top 35%', end: 'bottom 65%',
    onEnter: showGuide, onEnterBack: showGuide, onLeave: hideGuide, onLeaveBack: hideGuide,
  });
  return () => { hideGuide(); gsap.set(track, { clearProps: 'all' }); };
});

document.fonts.ready.then(() => {
  if (reduced) { document.documentElement.classList.add('anim-ready'); return; }
  // Le nom s'écarte au scroll
  gsap.to('.hero__first', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__last', { xPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__meta, .hero__scroll', { opacity: 0, y: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: '70% top', scrub: true } });

  // À propos : les mots s'allument un par un
  const aboutSplit = new SplitText('[data-words]', { type: 'words', wordsClass: 'word' });
  gsap.fromTo(aboutSplit.words, { opacity: 0.12 }, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.about__big', start: 'top 80%', end: 'bottom 50%', scrub: true },
  });
  gsap.from('.about__facts > div', {
    y: 40, opacity: 0, duration: 0.9, stagger: 0.12, ease: 'studio',
    scrollTrigger: { trigger: '.about__facts', start: 'top 90%' },
  });

  // Recherche : le bloc cobalt se déploie, puis son contenu arrive
  gsap.fromTo('.search__card', { scale: 0.86, borderRadius: 80 }, {
    scale: 1, borderRadius: 36, ease: 'none',
    scrollTrigger: { trigger: '.search', start: 'top bottom', end: 'top 35%', scrub: true },
  });
  const searchSplit = new SplitText('.search__title', { type: 'lines', mask: 'lines' });
  gsap.timeline({ scrollTrigger: { trigger: '.search__card', start: 'top 70%' } })
    .from(searchSplit.lines, { yPercent: 110, duration: 1, stagger: 0.1, ease: 'studio' })
    .from('.search__list > div', { x: 40, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'studio' }, '<0.2')
    .from('.search__cta', { scale: 0, duration: 0.8, ease: 'back.out(2)' }, '<0.3');

  // Titres : lettres qui sortent d'un masque
  $$('[data-reveal]').forEach((el) => {
    const split = new SplitText(el, { type: 'words,chars', mask: 'chars' });
    gsap.from(split.chars, {
      yPercent: 110, duration: 1, stagger: 0.03, ease: 'studio',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // Parcours : ligne dessinée (DrawSVG) + entrées des étapes
  gsap.fromTo('.parcours__progress line', { drawSVG: '0%' }, {
    drawSVG: '100%', ease: 'none',
    scrollTrigger: { trigger: '.steps', start: 'top 55%', end: 'bottom 55%', scrub: true },
  });
  $$('.step').forEach((step) => {
    gsap.from(step.children, {
      y: 50, opacity: 0, duration: 0.9, stagger: 0.07, ease: 'studio',
      scrollTrigger: { trigger: step, start: 'top 88%' },
    });
  });

  // Cartes compétences
  gsap.set('.skill', { y: 120, rotationX: -25, opacity: 0, transformOrigin: '50% 100%' });
  ScrollTrigger.batch('.skill', {
    start: 'top 88%', once: true,
    onEnter: (els) => gsap.to(els, { y: 0, rotationX: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'studio' }),
  });
  // IA : les 4 étapes s'allument l'une après l'autre
  gsap.from('.ai__flow li', {
    y: 30, opacity: 0, duration: 0.7, stagger: 0.14, ease: 'studio',
    scrollTrigger: { trigger: '.ai__flow', start: 'top 85%' },
  });
  gsap.from('.meter__bar span', { scaleX: 0, duration: 1.4, stagger: 0.15, ease: 'expo.out', scrollTrigger: { trigger: '.meter', start: 'top 90%' } });

  // Projets : la section sombre se déploie, puis les cartes arrivent
  gsap.fromTo('.projects', { clipPath: 'inset(8% 6% 0% 6% round 60px 60px 0px 0px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 40px 40px 0px 0px)', ease: 'none',
    scrollTrigger: { trigger: '.projects', start: 'top bottom', end: 'top 30%', scrub: true },
  });
  if (matchMedia('(max-width: 900px)').matches) {
    gsap.set('.project', { y: 140, opacity: 0 });
    ScrollTrigger.batch('.project', {
      start: 'top 90%', once: true,
      onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, duration: 1.2, stagger: 0.12, ease: 'studio' }),
    });
  }

  // Contact : titre ligne par ligne
  const contactSplit = new SplitText('.contact__line', { type: 'words,chars', mask: 'chars' });
  gsap.from(contactSplit.chars, {
    yPercent: 110, duration: 1, ease: 'studio', stagger: 0.018,
    scrollTrigger: { trigger: '.contact__title', start: 'top 80%' },
  });
  gsap.from('.contact__links li, .form', {
    y: 60, opacity: 0, duration: 1, stagger: 0.08, ease: 'studio',
    scrollTrigger: { trigger: '.contact__grid', start: 'top 85%' },
  });
  document.documentElement.classList.add('anim-ready');
  ScrollTrigger.refresh();
});

/* Parcours : l'année géante est un compteur à rouleaux.
   Seuls les chiffres qui changent tournent (2025 → 2024 : seul le 5 descend sur le 4). */
const yearEl = $('.parcours__year');
let currentYear = yearEl.textContent.trim();
const yearStrips = [...currentYear].map((d) => {
  const col = el('span', 'year__col');
  const strip = el('span', 'year__strip');
  for (let n = 0; n <= 9; n++) strip.append(el('span', '', String(n)));
  col.append(strip);
  gsap.set(strip, { yPercent: -10 * +d });
  return col;
});
yearEl.replaceChildren(...yearStrips);
function showYear(year) {
  [...year].forEach((d, i) => {
    if (d === currentYear[i]) return;                       // chiffre identique : il ne bouge pas
    gsap.to($('.year__strip', yearStrips[i]), {
      yPercent: -10 * +d, duration: reduced ? 0 : 0.9, ease: 'power3.inOut', overwrite: true,
      delay: (year.length - 1 - i) * 0.06,                   // les unités partent en premier
    });
  });
  currentYear = year;
}
$$('.step').forEach((step) => {
  ScrollTrigger.create({
    trigger: step, start: 'top 55%', end: 'bottom 55%',
    onToggle: ({ isActive }) => {
      step.classList.toggle('is-active', isActive);
      if (isActive && step.dataset.year !== currentYear) showYear(step.dataset.year);
    },
  });
});

const projects = $$('.project');

/* Logos : petit tour sur eux-mêmes au survol, arrivée en cascade */
if (!reduced) {
  $$('.logo').forEach((tile) => {
    const img = $('img', tile);
    tile.addEventListener('pointerenter', () => {
      if (gsap.isTweening(img)) return;
      gsap.fromTo(img, { rotationY: 0, scale: 1 }, { rotationY: 360, scale: 1.15, duration: 0.8, ease: 'back.out(2)', onComplete: () => gsap.to(img, { scale: 1, duration: 0.3 }) });
    });
  });
  gsap.set('.logo', { y: 30, opacity: 0, scale: 0.8 });
  ScrollTrigger.batch('.logo', {
    start: 'top 92%', once: true,
    onEnter: (els) => gsap.to(els, { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.05, ease: 'back.out(1.8)' }),
  });
}

/* ==================================================================
   Fiches projet : la vignette se transforme en fiche (GSAP Flip)
   ================================================================== */
const caseDialog = $('.case');
const caseMedia = $('.case__media', caseDialog);
let openCard = null;

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
}

function fillCase(card) {
  const data = (window.PROJECTS || []).find((p) => p.id === card.dataset.project) || {};
  const L = I18N.lang;
  const src = $('.project__media', card);
  caseMedia.setAttribute('style', src.getAttribute('style'));
  caseMedia.className = `case__media ${[...src.classList].filter((c) => c.startsWith('pm--')).join(' ')}`;
  caseMedia.dataset.flipId = src.dataset.flipId;
  caseMedia.innerHTML = src.innerHTML;

  $('.case__kind', caseDialog).textContent = data.kind?.[L] || $('.project__kind', card).textContent;
  $('.case__title', caseDialog).textContent = data.title?.[L] || $('.project__open', card).textContent;

  const body = data[L] || {};
  const sections = $('.case__sections', caseDialog);
  sections.replaceChildren(...['context', 'role', 'challenge', 'result']
    .filter((k) => body[k])
    .map((k) => {
      const box = el('div', 'case__section');
      box.append(el('h3', '', I18N.t(`case.${k}`)), el('p', '', body[k]));
      return box;
    }));

  const stack = $('.case__stack', caseDialog);
  stack.replaceChildren(...(data.stack || []).map((s) => el('li', '', s)));
  stack.hidden = !stack.children.length;

  const links = $('.case__links', caseDialog);
  const label = { appstore: 'case.appstore', site: 'case.site', code: 'case.code' };
  links.replaceChildren(...Object.entries(data.links || {}).map(([kind, url]) => {
    const a = el('a', 'case__link', I18N.t(label[kind] || 'case.site'));
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    return a;
  }));
  if (data.private) links.append(el('p', 'case__private', I18N.t('case.private')));
}

function openCase(card) {
  if (openCard) return;
  openCard = card;
  fillCase(card);
  const src = $('.project__media', card);
  const state = Flip.getState(src);
  caseDialog.showModal();
  // l'ouverture donnait le focus au premier lien (en bas) et faisait défiler la fiche : on reste en haut
  $('.case__body', caseDialog).scrollTop = 0;
  $('.case__close', caseDialog).focus({ preventScroll: true });
  lenis?.stop();
  if (reduced) return;
  gsap.set(src, { autoAlpha: 0 });
  Flip.from(state, { targets: caseMedia, duration: 0.85, ease: 'power3.inOut', absolute: true });
  gsap.fromTo(caseDialog, { '--backdrop': 0 }, { '--backdrop': 1, duration: 0.5 });
  gsap.from($$('.case__body > *, .case__section', caseDialog), { y: 40, opacity: 0, duration: 0.7, stagger: 0.06, delay: 0.3, ease: 'studio' });
  gsap.from('.case__close', { scale: 0, rotate: -90, duration: 0.6, delay: 0.5, ease: 'back.out(2)' });
}

function closeCase() {
  if (!openCard) return;
  const card = openCard;
  const src = $('.project__media', card);
  const finish = () => {
    caseDialog.close();
    gsap.set(src, { autoAlpha: 1 });
    lenis?.start();
    openCard = null;
    $('.project__open', card).focus({ preventScroll: true });
  };
  if (reduced) { finish(); return; }
  gsap.timeline()
    .to($$('.case__body > *, .case__close', caseDialog), { opacity: 0, y: 20, duration: 0.25, stagger: 0.02 })
    .add(() => {
      const state = Flip.getState(caseMedia);
      gsap.set(caseDialog, { '--backdrop': 0 });
      gsap.set($$('.case__body > *, .case__close', caseDialog), { clearProps: 'all' });
      caseDialog.close();
      gsap.set(src, { autoAlpha: 1 });
      Flip.from(state, {
        targets: src, duration: 0.7, ease: 'power3.inOut', absolute: true,
        onComplete: () => { lenis?.start(); openCard = null; $('.project__open', card).focus({ preventScroll: true }); },
      });
    });
}

projects.forEach((card) => card.addEventListener('click', () => openCase(card)));
$('.case__close').addEventListener('click', closeCase);
caseDialog.addEventListener('cancel', (e) => { e.preventDefault(); closeCase(); });       // touche Échap
caseDialog.addEventListener('click', (e) => { if (e.target === caseDialog) closeCase(); }); // clic sur le fond

/* ==================================================================
   Compétences : boîte à outils physique (Matter.js)
   Les outils tombent quand la boîte arrive à l'écran ; à la souris on
   peut les attraper et les lancer, au doigt on les fait sauter.
   ================================================================== */
const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/';
const TOOLS = [
  ['Python', 'python/python-original'], ['JavaScript', 'javascript/javascript-original'],
  ['Java', 'java/java-original'], ['C#', 'csharp/csharp-original'], ['C', 'c/c-original'],
  ['HTML', 'html5/html5-original'], ['CSS', 'css3/css3-original'],
  ['Git', 'git/git-original'], ['Docker', 'docker/docker-original'], ['MySQL', 'mysql/mysql-original'],
  ['Tauri', 'tauri/tauri-original'], ['VS Code', 'vscode/vscode-original'],
  ['IntelliJ IDEA', 'intellij/intellij-original'], ['Eclipse', 'eclipse/eclipse-original'],
  ['Claude Code', null, 'ink'], ['Vibe coding', null, 'ink'], ['Gantt', null, 'ink'], ['PERT', null, 'ink'],
  [I18N.lang === 'en' ? 'Work-study at Hutchinson' : 'Alternance chez Hutchinson', null, 'accent'],
];

const pit = $('.pit');
const pitList = $('.pit__items', pit);
const pitEls = TOOLS.map(([name, icon, tone]) => {
  const li = el('li', `pit__item${tone ? ` pit__item--${tone}` : ''}`);
  if (icon) {
    const img = new Image(44, 44);
    img.src = `${DEVICON}${icon}.svg`; img.alt = ''; img.draggable = false;
    li.append(img);
  }
  li.append(document.createTextNode(name));
  pitList.append(li);
  return li;
});

if (reduced || typeof Matter === 'undefined') {
  pit.classList.add('is-static');
} else {
  const { Engine, Bodies, Body, Composite, Mouse, MouseConstraint, Events } = Matter;
  const engine = Engine.create({ gravity: { x: 0, y: 1.15 } });
  const world = engine.world;
  let walls = [], bodies = [], running = false, dropped = false;
  let W = 0, H = 0;

  const buildWalls = () => {
    W = pit.clientWidth; H = pit.clientHeight;
    Composite.remove(world, walls);
    const t = 200;
    const opts = { isStatic: true, friction: 0.4 };
    walls = [
      Bodies.rectangle(W / 2, H + t / 2, W * 3, t, opts),          // sol
      Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, opts),         // mur gauche
      Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, opts),      // mur droit
      Bodies.rectangle(W / 2, -H * 3 - t / 2, W * 3, t, opts),     // plafond (très haut)
    ];
    Composite.add(world, walls);
  };

  const drop = () => {
    if (dropped) return;
    dropped = true;
    buildWalls();
    pitEls.forEach((li, i) => {
      const w = li.offsetWidth, h = li.offsetHeight;
      const body = Bodies.rectangle(
        gsap.utils.random(w / 2 + 10, W - w / 2 - 10), -h - i * 30 - gsap.utils.random(0, 80),
        w, h,
        { chamfer: { radius: h / 2 }, restitution: 0.42, friction: 0.25, frictionAir: 0.012, density: 0.0018,
          angle: gsap.utils.random(-0.6, 0.6) },
      );
      body.el = li; body.w = w; body.h = h;
      bodies.push(body);
      li.style.visibility = 'visible';
      gsap.delayedCall(i * 0.07, () => Composite.add(world, body));
    });
  };

  // Rendu : chaque étiquette HTML suit son corps physique
  gsap.ticker.add((_, dt) => {
    if (!running) return;
    Engine.update(engine, Math.min(dt, 32));
    for (const b of bodies) {
      // un outil lancé trop loin revient par le haut
      if (b.position.y > H + 300 || b.position.y < -H * 3 || b.position.x < -300 || b.position.x > W + 300) {
        Body.setPosition(b, { x: W / 2, y: -100 }); Body.setVelocity(b, { x: 0, y: 0 });
      }
      b.el.style.transform = `translate(${b.position.x - b.w / 2}px, ${b.position.y - b.h / 2}px) rotate(${b.angle}rad)`;
    }
  });

  ScrollTrigger.create({
    trigger: pit, start: 'top bottom', end: 'bottom top',
    onToggle: ({ isActive }) => { running = isActive; },
  });
  ScrollTrigger.create({ trigger: pit, start: 'top 70%', once: true, onEnter: drop });

  if (finePointer) {
    const mouse = Mouse.create(pit);
    // Matter bloque la molette par défaut : on la rend à la page
    ['mousewheel', 'DOMMouseScroll', 'wheel'].forEach((ev) => mouse.element.removeEventListener(ev, mouse.mousewheel));
    addEventListener('mouseup', mouse.mouseup);
    const grab = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, damping: 0.1 } });
    Composite.add(world, grab);
    Events.on(grab, 'startdrag', () => pit.classList.add('is-grabbing'));
    Events.on(grab, 'enddrag', () => pit.classList.remove('is-grabbing'));
  } else {
    // au doigt : un petit saut, la page continue de défiler normalement
    pit.addEventListener('click', (e) => {
      const li = e.target.closest('.pit__item');
      const b = li && bodies.find((x) => x.el === li);
      if (!b) return;
      Body.setVelocity(b, { x: gsap.utils.random(-6, 6), y: -gsap.utils.random(14, 20) });
      Body.setAngularVelocity(b, gsap.utils.random(-0.2, 0.2));
    });
  }

  let rz;
  addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => {
      if (!dropped) return;
      buildWalls();
      bodies.forEach((b) => { if (b.position.x > W - 20) Body.setPosition(b, { x: W - b.w / 2 - 10, y: b.position.y - 50 }); });
    }, 150);
  });
}

/* ==================================================================
   CV : les boutons n'apparaissent que si le PDF existe vraiment
   ================================================================== */
(async () => {
  const candidates = I18N.lang === 'en'
    ? ['cv/benjamin-brossier-cv-en.pdf', 'cv/benjamin-brossier-cv.pdf']
    : ['cv/benjamin-brossier-cv.pdf'];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
      if (res.ok) {
        $$('[data-cv]').forEach((a) => { a.href = url; });
        document.documentElement.classList.add('has-cv');
        ScrollTrigger.refresh();
        return;
      }
    } catch { /* hors ligne ou fichier absent */ }
  }
})();

/* Cartes compétences : inclinaison 3D au pointeur */
$$('[data-tiltcard]').forEach((card) => {
  if (!finePointer || reduced) return;
  const rx = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3' });
  const ry = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3' });
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - 0.5) * 10);
    rx(-((e.clientY - r.top) / r.height - 0.5) * 10);
  });
  card.addEventListener('pointerleave', () => { rx(0); ry(0); });
});

/* ==================================================================
   Micro-interactions : curseur, aimants, texte brouillé
   ================================================================== */
if (finePointer && !reduced) {
  const cursor = $('.cursor');
  const label = $('.cursor__label');
  const cx = gsap.quickTo(cursor, 'x', { duration: 0.35, ease: 'power3' });
  const cy = gsap.quickTo(cursor, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); });

  document.addEventListener('pointerover', (e) => {
    const withLabel = e.target.closest('[data-cursor]');
    const link = e.target.closest('a, button, input, textarea');
    if (link && !link.matches('[data-cursor]')) {
      cursor.className = 'cursor is-link';
    } else if (withLabel) {
      label.textContent = withLabel.dataset.cursor;
      cursor.className = 'cursor is-label';
    } else {
      cursor.className = 'cursor';
    }
  });

  $$('[data-magnetic]').forEach((el) => {
    const mx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
    const my = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      mx((e.clientX - r.left - r.width / 2) * 0.35);
      my((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, .35)', overwrite: true });
    });
  });

  $$('[data-scramble]').forEach((el) => {
    const original = el.textContent;
    el.addEventListener('pointerenter', () => {
      if (gsap.isTweening(el)) return;
      gsap.to(el, { duration: 0.6, scrambleText: { text: original, chars: 'abcdefghijklmnopqrstuvwxyz', speed: 0.9, revealDelay: 0.1 } });
    });
  });
}

/* Clic dans le hero : le modèle salue */
$('.hero').addEventListener('click', (e) => {
  if (e.target.closest('a, button')) return;
  stage.wave?.();
});

/* Barre : se cache en descendant, revient en remontant */
const bar = $('.bar');
ScrollTrigger.create({
  start: 0, end: 'max',
  onUpdate: (self) => bar.classList.toggle('is-hidden', self.direction === 1 && self.scroll() > innerHeight * 0.6),
});

/* Lien actif dans la navigation */
$$('.bar nav a[href^="#"]:not(.bar__cta)').forEach((a, _, all) => {
  ScrollTrigger.create({
    trigger: a.getAttribute('href'), start: 'top 50%', end: 'bottom 50%',
    onToggle: ({ isActive }) => { if (isActive) all.forEach((l) => l.classList.toggle('is-active', l === a)); },
  });
});

/* ==================================================================
   Formulaire de contact (Formspree)
   ================================================================== */
const form = $('#contact-form');
const status = $('.form__status', form);
const send = $('.send', form);
const sendLabel = $('.send__label', form);
const fields = $$('input, textarea', form);

fields.forEach((f) => f.addEventListener('input', () => f.closest('.field').classList.remove('is-invalid')));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  status.className = 'form__status';
  const bad = fields.filter((f) => !f.checkValidity());
  fields.forEach((f) => f.closest('.field').classList.toggle('is-invalid', bad.includes(f)));
  if (bad.length) {
    const f = bad[0];
    status.textContent = f.type === 'email' && f.value
      ? I18N.t('form.email')
      : I18N.t('form.fill');
    status.classList.add('is-error');
    if (!reduced) gsap.fromTo(form, { x: -10 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, .25)' });
    f.focus();
    return;
  }

  send.disabled = true;
  sendLabel.textContent = I18N.t('form.sending');
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = I18N.t('form.ok');
    status.classList.add('is-ok');
    gsap.to(sendLabel, { duration: 0.6, scrambleText: { text: I18N.t('form.sent'), chars: 'lowerCase' } });
    setTimeout(() => gsap.to(sendLabel, { duration: 0.6, scrambleText: { text: I18N.t('form.send'), chars: 'lowerCase' } }), 4000);
  } catch {
    status.textContent = I18N.t('form.error');
    status.classList.add('is-error');
    sendLabel.textContent = I18N.t('form.send');
  } finally {
    send.disabled = false;
  }
});

addEventListener('load', () => ScrollTrigger.refresh());

