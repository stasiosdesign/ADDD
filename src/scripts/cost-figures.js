/* ============================================================
   The homepage cost cards' figures ("What actually costs you time":
   index.astro, ProblemCard.astro; mounted by problem-figures.js):
   GENERATED from source-assets/hairline/cost/ by gen-site.mjs there.
   Edit those files, then run it again.
   ------------------------------------------------------------
   Three Hairline figures (the hairline-create skill, .claude/skills/)
   on the vendored kernel, one family: the same 2:1 view and scale, the
   same plate thickness, corner radii and dashed guides.
     Too Many Tools          overlap: tool plates laid three deep over
                             a floor of seats, hiding who uses them
     Inconsistent Workflows  datum: three teams' stairs to one level,
                             each built its own way
     Lost Information        islands: one record entered again on four
                             systems that never meet
   Colours: styles.css ("Problem figures"), the frame's --hairline-*.
   ============================================================ */
import { HL } from "./vendor/hairline-kernel.js";

/* ---------------------------------------------------------
   Overlap: a studio floor of twelve seats, and over it the tools the
   practice pays for, each a plate laid over the seats it was bought for. The
   plates overlap, three deep in the middle, and between them they hide who is
   actually sitting there. The pointer picks a plate, which slides out of the
   pile its own way, and the seats under it show: most of them empty. The
   plates beside it give a little after it. At rest one plate is already
   drawn part way out. The slider is how far a plate slides.
   --------------------------------------------------------- */
const overlap = (() => {
  const {
    Cam, facing, fit, prism, proj, rings, unproj,
    tween, tset, tval, tdone, flatDot, mk, place, pointer, put, register, disposer, solid,
  } = HL;

  // the seats: four by three on a pitch, and which are in use
  const NX = 4, NY = 3, PITCH = 24, DESK = 8, DH = 4.5;
  const USED = [[1, 0, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]];
  // the tools, lowest first: the seats each covers (columns, rows) and the way it slides out
  const TOOLS = [
    { c: [0, 2], r: [0, 2], d: [-0.6, 0.8] },
    { c: [1, 3], r: [0, 1], d: [0.35, -0.94] },
    { c: [2, 3], r: [1, 2], d: [0.94, 0.35] },
  ];
  const Z0 = 16, STEP = 9, T = 2.4, PAD = 9, REST = 0, NEAR = 0.16;
  const cx = (i) => (i - (NX - 1) / 2) * PITCH, cy = (j) => (j - (NY - 1) / 2) * PITCH;

  function mount({ stage, svg, read }, value) {
    const bag = disposer();
    let pull = value;
    const C = Cam(45, 0.5, 1.8);
    const X = cx(NX - 1) + PITCH / 2 + 3, Y = cy(NY - 1) + PITCH / 2 + 3;
    fit(C, [[-X - 26, -Y, 0], [X, Y + 20, -3], [X + 30, -Y, 0], [-X, Y, 0], [cx(1) - PAD, cy(0) - PAD - 34, Z0 + STEP + T]], 200, 160);
    const P = proj(C), front = facing(C);
    const g = mk("g", {}, svg);

    // the floor, and on it the seats back to front: a desk, its screen, and a dot before it for whoever sits there
    const [fr, fi] = rings(-X, -Y, X, Y, 6, 1.8);
    put(solid(g), prism(P, front, fr, fi, -3, 0));
    for (let s = 0; s <= NX + NY - 2; s++) for (let i = 0; i < NX; i++) {
      const j = s - i;
      if (j < 0 || j >= NY) continue;
      const x = cx(i), y = cy(j), [r, n] = rings(x - DESK, y - 7, x + DESK, y + 1, 1.6, 0.8), [sr, sn] = rings(x - 5.5, y - 6, x + 5.5, y - 4.4, 0.6, 0.3);
      put(solid(g), prism(P, front, r, n, 0, DH));
      put(solid(g), prism(P, front, sr, sn, DH, DH + 6.5));
      place(flatDot(g, C, 1.7, USED[j][i] ? "dot m" : "dot off"), P(x, y + 6, 0));
    }
    // the plates, lowest first, so each covers the ones under it
    const plates = TOOLS.map((t, k) => {
      const x0 = cx(t.c[0]) - PAD, y0 = cy(t.r[0]) - PAD, x1 = cx(t.c[1]) + PAD, y1 = cy(t.r[1]) + PAD;
      let used = 0, all = 0;
      for (let i = t.c[0]; i <= t.c[1]; i++) for (let j = t.r[0]; j <= t.r[1]; j++) { all++; used += USED[j][i]; }
      const p = { ...t, k, x0, y0, x1, y1, z: Z0 + k * STEP, used, all, el: solid(g), keys: [], s: tween(k === REST ? 0.5 : 0), drawn: NaN };
      // its licences, a row of dots along its front edge, one for every seat it was bought for, the ones in use first
      for (let n = 0; n < all; n++) p.keys.push(flatDot(g, C, 1.05, "dot off"));
      return p;
    });

    function draw(p, now) {
      const s = tval(p.s, now) * pull;
      if (s === p.drawn) return;
      p.drawn = s;
      const ox = p.d[0] * s, oy = p.d[1] * s;
      const [ring, inner] = rings(p.x0 + ox, p.y0 + oy, p.x1 + ox, p.y1 + oy, 4, 1.4);
      put(p.el, prism(P, front, ring, inner, p.z, p.z + T));
      const w = (p.x1 - p.x0 - 12) / (p.all - 1);
      p.keys.forEach((el, n) => place(el, P(p.x0 + 6 + n * w + ox, p.y1 - 4.5 + oy, p.z + T)));
    }
    const B = register(stage, (_dt, now) => {
      let moving = false;
      for (const p of plates) { draw(p, now); if (!tdone(p.s, now)) moving = true; }
      return moving;
    });
    bag.add(B.unregister);

    let act = -2;
    /** Picks plate a (-1 lets go): it slides out; the plates beside it give a little, later. */
    function choose(a) {
      if (a === act) return;
      const now = performance.now(), from = a >= 0 ? a : REST;
      act = a;
      plates.forEach((p, k) => {
        const to = a < 0 ? (k === REST ? 0.5 : 0) : k === a ? 1 : NEAR;
        tset(p.s, to, now, Math.abs(k - from) * 50);
        const lit = a < 0 ? k === REST : k === a;
        p.el.sil.classList.toggle("hi", lit);
        p.keys.forEach((el, n) => el.setAttribute("class", n >= p.used ? "dot off" : lit ? "dot" : "dot m"));
      });
      read.textContent = a < 0 ? "rest" : `tool ${a + 1} · ${plates[a].used}/${plates[a].all}`;
      B.wake();
    }

    /** The plate under the pointer, from the top down, each tested on its own resting top. */
    function hit([sx, sy]) {
      for (let k = plates.length - 1; k >= 0; k--) {
        const p = plates[k], [x, y] = unproj(C, sx, sy, p.z + T);
        if (x >= p.x0 - 2 && x <= p.x1 + 2 && y >= p.y0 - 2 && y <= p.y1 + 2) return k;
      }
      return -1;
    }

    choose(-1);
    bag.add(pointer(stage, { move: (pt) => choose(hit(pt)), leave: () => choose(-1) }));
    bag.add(() => svg.replaceChildren());

    return {
      set: (v) => { pull = v; plates.forEach((p) => { p.drawn = NaN; }); B.wake(); },
      destroy: bag.dispose,
    };
  }

  return {
    name: "overlap",
    means: "Tools laid over the seats they serve, three deep: the one picked slides out, and most seats under it are empty.",
    rules: [1, 2, 4, 5],
    range: [16, 24, 32],
    tour: [[105, 131], [197, 102], [206, 141], null],
    mount,
  };
})();

/* ---------------------------------------------------------
   Datum: three teams' stairs to the same level. Each is a flight of open
   treads on a stringer, climbing to a landing set on a datum that runs,
   dashed, across all three; but each was built its own way: three tall
   steps, six short ones, four on a broader flight. Between the landings the
   datum carries only the outline of a bridge nobody built: the time lost
   between projects. The pointer picks a stair, and its treads take the
   climb in turn, bottom to top, each lifting and settling as it is reached,
   until the whole flight is lit. At rest the six-step stair is lit at its
   landing. The slider is the time a step takes.
   --------------------------------------------------------- */
const datum = (() => {
  const {
    Cam, facing, fit, prism, proj, rings, rrect, ringAt, poly, open, seg,
    tween, tset, tval, tdone, flatDot, mk, place, pointer, put, register, disposer, solid,
  } = HL;

  // the level they all reach, where the landings' backs line up, the landing's depth, a tread's thickness
  const H = 34, BACK = -46, LAND = 13, T = 3, HOP = 4;
  // the stairs, left to right on screen: where each stands, its width, its steps and their run
  const STAIRS = [
    { x: 0, w: 22, n: 3, run: 14 },
    { x: 38, w: 18, n: 6, run: 7 },
    { x: 72, w: 26, n: 4, run: 10.5 },
  ];
  const REST = 1, X0 = -10, X1 = 108;

  function mount({ stage, svg, read }, value) {
    const bag = disposer();
    let pace = value;
    const C = Cam(45, 0.5, 1.8);
    fit(C, [[X0, BACK, H], [X1, BACK, H], [X1, 0, 0], [X0, 0, 0], [47, BACK, H + HOP]], 200, 166);
    const P = proj(C), front = facing(C);
    const g = mk("g", {}, svg);

    // behind everything: the datum at the landings' level with a node at each end, and between
    // each pair of landings the outline of the bridge that was never built
    const gaps = STAIRS.slice(1).map((st, i) => rrect(STAIRS[i].x + STAIRS[i].w + 3, BACK + 2, st.x - 3, BACK + LAND - 2, 2, 4));
    mk("path", {
      d: seg(P(X0, BACK, H), P(X1, BACK, H)) + gaps.map((r) => poly(ringAt(P, r, H))).join(""),
      class: "nf dash",
    }, g);
    [X0, X1].forEach((x) => place(flatDot(g, C, 1.2, "dot m"), P(x, BACK, H)));

    const stairs = STAIRS.map((st, i) => {
      const rise = H / st.n, grp = mk("g", {}, g), front0 = BACK + LAND + (st.n - 1) * st.run;
      // the two stringers the treads sit on, from the ground at the foot to under the landing
      const string = (x) => open([P(x, front0, 0), P(x, BACK + LAND, H - T), P(x, BACK + 3, H - T)]);
      mk("path", { d: string(st.x + 3) + string(st.x + st.w - 3), class: "nf" }, grp);
      // the landing first, then each tread down the flight: a thin plate each, a dot at its middle
      const treads = [];
      for (let k = st.n - 1; k >= 0; k--) {
        const top = k === st.n - 1, yf = top ? BACK + LAND : BACK + LAND + (st.n - 1 - k) * st.run, yb = top ? BACK : yf - st.run - 1.5;
        const [ring, inner] = rings(st.x, yb, st.x + st.w, yf, 1.6, 0.9);
        const el = solid(grp), dot = flatDot(grp, C, 1.3, "dot off");
        treads[k] = { k, ring, inner, el, dot, cy: (yb + yf) / 2, z: (k + 1) * rise, t: tween(0), to: 0, drawn: NaN, lit: null };
      }
      return { ...st, i, treads, front: front0 };
    });

    // a tread hops as the climb passes it (the tween's 0 to 1) and is lit once it has been reached
    function draw(st, td, now) {
      const p = tval(td.t, now), z = td.z + Math.sin(Math.PI * Math.min(1, p * 1.6)) * HOP * td.to;
      if (z !== td.drawn) {
        td.drawn = z;
        put(td.el, prism(P, front, td.ring, td.inner, z - T, z));
        place(td.dot, P(st.x + st.w / 2, td.cy, z));
      }
      const lit = p > 0.5;
      if (lit !== td.lit) { td.lit = lit; td.dot.setAttribute("class", lit ? "dot" : "dot off"); }
    }
    const B = register(stage, (_dt, now) => {
      let moving = false;
      for (const st of stairs) for (const td of st.treads) { draw(st, td, now); if (!tdone(td.t, now)) moving = true; }
      return moving;
    });
    bag.add(B.unregister);

    let act = -2;
    /** Picks stair a (-1 lets go): the climb runs up its treads, a step at a time; the others go dark. */
    function choose(a) {
      if (a === act) return;
      const now = performance.now();
      act = a;
      stairs.forEach((st, i) => {
        const on = i === a;
        st.treads.forEach((td) => {
          const to = on || (a < 0 && i === REST && td.k === st.n - 1) ? 1 : 0;
          td.to = to;
          tset(td.t, to, now, on ? td.k * pace : 0);
          td.el.sil.classList.toggle("hi", on);
        });
      });
      read.textContent = a < 0 ? "rest" : `team ${a + 1} · ${stairs[a].n} steps`;
      B.wake();
    }

    // the stair whose resting middle is nearest the pointer across the screen
    const mid = stairs.map((st) => P(st.x + st.w / 2, (BACK + st.front) / 2, H / 2)[0]);
    const hit = ([sx, sy]) => {
      if (sy < P(X0, BACK, H)[1] - 50 || sy > P(X1, 0, 0)[1] + 30) return -1;
      let best = -1, d = 36;
      mid.forEach((m, i) => { if (Math.abs(sx - m) < d) { d = Math.abs(sx - m); best = i; } });
      return best;
    };

    choose(-1);
    bag.add(pointer(stage, { move: (pt) => choose(hit(pt)), leave: () => choose(-1) }));
    bag.add(() => svg.replaceChildren());

    return {
      set: (v) => { pace = v; },
      destroy: bag.dispose,
    };
  }

  return {
    name: "datum",
    means: "Three teams' stairs to one level, each built its own way: the stair picked is climbed, one step at a time.",
    rules: [1, 2, 4, 5],
    range: [50, 90, 140],
    tour: [[160, 120], [200, 163], [250, 200], null],
    mount,
  };
})();

/* ---------------------------------------------------------
   Islands: a practice's information spread over four systems that do not
   meet, each a plinth of its own height with open ground between them, where
   the links should run, dashed. On each lies a sheet carrying the same
   record, marked with the same dots, entered again in every system. One more
   has slipped into a gap between them. The pointer picks a system: its sheet
   lifts off, and every other copy of the record lifts after it, the farther
   the later and the less, so the copies are seen for one thing. At rest the
   copy on the highest system is picked out. The slider is how high they lift.
   --------------------------------------------------------- */
const islands = (() => {
  const {
    Cam, facing, fit, prism, proj, rad, rings, seg, unproj,
    tween, tset, tval, tdone, flatDot, mk, place, pointer, put, register, disposer, solid,
  } = HL;

  // the systems, back first: footprint and height; and how the copy lies on each (centre, turn in degrees)
  const SYS = [
    { x0: -54, y0: -46, x1: -20, y1: -14, h: 16, s: [-38, -31, 0] },
    { x0: 18, y0: -52, x1: 46, y1: -24, h: 9, s: [32, -37, -14] },
    { x0: -48, y0: 16, x1: -20, y1: 42, h: 6, s: [-34, 29, 11] },
    { x0: 16, y0: 12, x1: 54, y1: 42, h: 3, s: [34, 26, -6] },
  ];
  // the sheet's half sizes and thickness, the record's dot code, the copy in the gap, and the rest pick
  const SW = 8, SD = 10.5, ST = 1.2, CODE = [1, 0, 1, 1], LOST = [2, -4, 0, 28], REST = 0, FALL = 0.55;
  const mid = (s) => [(s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2];

  function mount({ stage, svg, read }, value) {
    const bag = disposer();
    let lift = value;
    const C = Cam(45, 0.5, 1.8);
    fit(C, [[-54, -52, 0], [54, -52, 0], [54, 42, 0], [-54, 42, 0], [-38, -31, 16 + 26]], 200, 166);
    const P = proj(C), front = facing(C);
    const g = mk("g", {}, svg);

    // the links that were never made, dashed on the ground corner to corner, crossing where the lost copy lies
    const pairs = [[0, 3], [1, 2]];
    mk("path", { d: pairs.map(([a, b]) => seg(P(...mid(SYS[a]), 0), P(...mid(SYS[b]), 0))).join(""), class: "nf dash" }, g);

    /** A sheet, turned a degrees about its centre: a thin plate, three ruled lines and the record's code in dots; drawn by `at` at a height. */
    const [R0, N0] = rings(-SW, -SD, SW, SD, 1.4, 0.8);
    function sheet(parent, x, y, a) {
      const el = solid(parent), rules = mk("path", { class: "nf lo" }, parent);
      const dots = CODE.map((on) => flatDot(parent, C, 1.05, on ? "dot m" : "dot off"));
      const c = Math.cos(rad(a)), s = Math.sin(rad(a)), W = (u, v) => [x + u * c - v * s, y + u * s + v * c];
      const turn = (ring) => ring.map((q) => ({ u: W(q.u, q.v)[0], v: W(q.u, q.v)[1], nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
      const ring = turn(R0), inner = turn(N0);
      return {
        el, rules, dots, drawn: NaN,
        at(z) {
          const t = z + ST;
          put(el, prism(P, front, ring, inner, z, t));
          rules.setAttribute("d", [-2, 2, 6].map((v) => seg(P(...W(-SW + 3, v), t), P(...W(SW - 3, v), t))).join(""));
          dots.forEach((d, k) => place(d, P(...W(-SW + 3.5 + (k % 2) * 3, -SD + 3.5 + Math.floor(k / 2) * 3), t)));
        },
      };
    }

    const plinths = SYS.map((s) => {
      const [r, n] = rings(s.x0, s.y0, s.x1, s.y1, 3, 1.4);
      const el = solid(g);
      put(el, prism(P, front, r, n, 0, s.h));
      return el;
    });
    // the copy that slipped into the gap lies on the ground before the nearest plinth, which covers its edge
    const lostG = mk("g", {}, g);
    plinths[3].g.before(lostG);
    // every copy, the gap's first: [x, y, resting height, group]
    const copies = [{ x: LOST[0], y: LOST[1], z: LOST[2], c: sheet(lostG, ...[0, 1, 3].map((k) => LOST[k])), t: tween(0) }];
    SYS.forEach((s) => copies.push({ x: s.s[0], y: s.s[1], z: s.h, c: sheet(g, ...s.s), t: tween(0) }));

    function draw(cp, now) {
      const z = cp.z + tval(cp.t, now) * lift;
      if (z === cp.c.drawn) return;
      cp.c.drawn = z;
      cp.c.at(z);
    }
    const B = register(stage, (_dt, now) => {
      let moving = false;
      for (const cp of copies) { draw(cp, now); if (!tdone(cp.t, now)) moving = true; }
      return moving;
    });
    bag.add(B.unregister);

    let act = -2;
    /** Picks system a (-1 lets go): its copy lifts; the others follow, the farther the later and the less. */
    function choose(a) {
      if (a === act) return;
      const now = performance.now();
      act = a;
      const o = copies[a < 0 ? REST + 1 : a === SYS.length ? 0 : a + 1];
      copies.forEach((cp) => {
        const d = Math.hypot(cp.x - o.x, cp.y - o.y), me = cp === o;
        const to = a < 0 ? 0 : me ? 1 : Math.max(0.2, FALL - d / 260);
        tset(cp.t, to, now, a < 0 ? 0 : d * 1.1);
        cp.c.el.sil.classList.toggle("hi", me);
        cp.c.dots.forEach((el, k) => el.setAttribute("class", !CODE[k] ? "dot off" : me ? "dot" : "dot m"));
      });
      read.textContent = a < 0 ? "rest" : `${a === SYS.length ? "gap" : "system " + (a + 1)} · ${copies.length} copies`;
      B.wake();
    }

    /** The system under the pointer, each tested on its own resting top, the nearest the viewer first; then the copy in the gap (SYS.length). */
    function hit([sx, sy]) {
      for (let i = SYS.length - 1; i >= 0; i--) {
        const s = SYS[i], [x, y] = unproj(C, sx, sy, s.h);
        if (x >= s.x0 - 3 && x <= s.x1 + 3 && y >= s.y0 - 3 && y <= s.y1 + 3) return i;
      }
      const [x, y] = unproj(C, sx, sy, 0);
      return Math.hypot(x - LOST[0], y - LOST[1]) < SD + 2 ? SYS.length : -1;
    }

    choose(-1);
    bag.add(pointer(stage, { move: (pt) => choose(hit(pt)), leave: () => choose(-1) }));
    bag.add(() => svg.replaceChildren());

    return {
      set: (v) => { lift = v; copies.forEach((cp) => { cp.c.drawn = NaN; }); B.wake(); },
      destroy: bag.dispose,
    };
  }

  return {
    name: "islands",
    means: "One record entered again in four systems that never meet: the system picked lifts its copy, and every other copy follows.",
    rules: [1, 2, 3, 4],
    range: [10, 18, 26],
    tour: [[183, 102], [283, 172], [201, 189], null],
    mount,
  };
})();

export const COST_FIGURES = { overlap, datum, islands };
