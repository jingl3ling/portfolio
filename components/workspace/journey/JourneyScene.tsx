"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, Line, Stars } from "@react-three/drei";
import * as THREE from "three";
import { COOL_GLOW, makeGlowTexture } from "../explore/textures";
import { usePlanetSurface } from "../explore/surface";
import {
  JOURNEY_SUN_RADIUS,
  SECOND_CENTER,
  SECOND_STAR_RADIUS,
  planetPosition,
  turnOffset,
  type Journey,
  type JourneyPlanet,
  type SecondPlanet,
} from "./layout";

interface Props {
  journey: Journey;
  rootRef: React.RefObject<HTMLDivElement | null>;
  reduced: boolean;
  lowPower: boolean;
  atSecond: boolean; // the second system is the station on screen
  showLabels: boolean; // name its planets in the scene (wide screens; phones have only the list)
  highlighted: string | null; // slug of the second-system project being pointed at
  onHighlight: (slug: string | null) => void;
  onOpen: (slug: string) => void;
}

export default function JourneyScene({
  journey,
  rootRef,
  reduced,
  lowPower,
  atSecond,
  showLabels,
  highlighted,
  onHighlight,
  onOpen,
}: Props) {
  const camera = useThree((s) => s.camera);

  // The camera and its look-at point each follow a smooth curve through the
  // per-section stations. Scroll picks the position along it.
  const curves = useMemo(
    () => ({
      pos: new THREE.CatmullRomCurve3(journey.stations.map((s) => s.pos), false, "centripetal"),
      target: new THREE.CatmullRomCurve3(journey.stations.map((s) => s.target), false, "centripetal"),
    }),
    [journey]
  );
  // seconds of orbital time; planets and the camera stations that follow them
  // are both pure functions of this, so they can never drift apart
  const time = useRef({ t: 0 });
  const scratch = useRef({ planet: new THREE.Vector3(), off: new THREE.Vector3() });

  const stars = useRef<THREE.Group>(null);
  const sectionH = useRef(0); // one scroll section's height, measured on resize (not per frame)
  const smooth = useRef(0); // damped scroll position, in stations
  const placed = useRef(false); // first frame: start exactly where the page is scrolled
  const ringOpacity = useRef({ v: 0.1 });
  const p = useRef(new THREE.Vector3());
  const t = useRef(new THREE.Vector3());

  // Reading offsetHeight inside useFrame forces a synchronous layout whenever
  // the DOM is dirty (the text cards animate in as you scroll), so measure it
  // when it changes instead.
  useEffect(() => {
    const el = rootRef.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    const measure = () => {
      sectionH.current = el.offsetHeight;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [rootRef, journey]);

  // react-hooks/immutability is switched off here on purpose: moving the
  // camera every frame inside useFrame is the intended three.js pattern (it
  // runs outside React's render, so there's no render to corrupt)
  /* eslint-disable react-hooks/immutability */
  useFrame((_, delta) => {
    if (!reduced) time.current.t += delta;
    if (stars.current) stars.current.rotation.y = time.current.t * 0.004; // the sky turns, very slowly

    // Re-aim every planet station at its planet's current position, so the
    // camera orbits along with the world it's parked at. The curves read their
    // control points live, and rebuilding them every frame is trivial.
    const { planet, off } = scratch.current;
    journey.stations.forEach((s, i) => {
      if (s.planetIndex === undefined || !s.relPos || !s.relTarget) return;
      const jp = journey.planets[s.planetIndex];
      planetPosition(jp, time.current.t, planet);
      const turn = jp.omega * time.current.t;
      curves.pos.points[i].copy(planet).add(turnOffset(s.relPos, turn, off));
      curves.target.points[i].copy(planet).add(turnOffset(s.relTarget, turn, off));
    });

    // sections are 100svh tall, which isn't window.innerHeight on mobile
    // (the URL bar), so use the measured one (see the ResizeObserver below)
    const H = sectionH.current || window.innerHeight;
    const last = journey.stations.length - 1;
    const want = THREE.MathUtils.clamp(window.scrollY / H, 0, last);
    // Damp the scroll position itself, then derive the pose from that. Wheel
    // ticks and touch flicks arrive as steps; smoothing the input (rather than
    // chasing the output pose, as before) keeps the dwell/travel easing intact
    // and turns every kind of scrolling into the same slow glide.
    // (arriving via a station link, the first frame snaps there instead of gliding from the start)
    const a = reduced || !placed.current ? 1 : 1 - Math.exp(-delta * 3.2);
    placed.current = true;
    smooth.current += (want - smooth.current) * a;
    const scroll = smooth.current;
    const i = Math.min(last - 1, Math.floor(scroll));
    // smootherstep (zero 1st AND 2nd derivative at the ends) with flat ends:
    // the camera settles gently at each station while its text is on screen,
    // and eases in/out of every flight between them
    const g = THREE.MathUtils.smootherstep(scroll - i, 0.15, 0.85);
    const u = (i + g) / last;

    curves.pos.getPoint(u, p.current);
    // The two systems are far apart with only empty sky between them, so on the
    // flights to and from the second one the view stays on it: turned towards it
    // early on the way out, and held on it while pulling back on the way home.
    const look =
      journey.stations[i + 1].kind === "second"
        ? THREE.MathUtils.smootherstep(g, 0, 0.45)
        : journey.stations[i].kind === "second"
          ? THREE.MathUtils.smootherstep(g, 0.4, 1)
          : g;
    curves.target.getPoint((i + look) / last, t.current);
    // the long flight out to the second system arcs over the main one, so it
    // can't clip the sun or a planet on the way
    if (journey.stations[i + 1].kind === "second") p.current.y += Math.sin(g * Math.PI) * 16;
    camera.position.copy(p.current);
    // a slow, tiny float so a parked camera never looks frozen — scaled by how
    // far we are from what we're looking at, so close-ups and the far views
    // both drift by the same *apparent* amount
    if (!reduced) {
      const k = 0.012 * p.current.distanceTo(t.current);
      const now = time.current.t;
      camera.position.x += Math.sin(now * 0.37) * k;
      camera.position.y += Math.cos(now * 0.29) * k * 0.7;
    }
    camera.lookAt(t.current);

    // orbit lines: present from far away (where they show the layout), nearly
    // gone up close (where they only cut across the frame as stray streaks)
    ringOpacity.current.v = THREE.MathUtils.mapLinear(
      THREE.MathUtils.clamp(camera.position.length(), 25, 170),
      25,
      170,
      0.03,
      0.11
    );
  });
  /* eslint-enable react-hooks/immutability */

  return (
    <>
      {/* little fill: the side turned away from the sun should fall into shadow */}
      <ambientLight intensity={0.24} />
      {/* each star lights only its own system: the distances cut off between the two */}
      <pointLight position={[0, 0, 0]} intensity={3.6} decay={0} distance={135} color="#fff0dc" />
      <pointLight position={SECOND_CENTER} intensity={3.6} decay={0} distance={75} color="#e6eeff" />
      <group ref={stars}>
        <Stars radius={320} depth={160} count={lowPower ? 2500 : 6000} factor={5} fade speed={reduced ? 0 : 0.3} />
      </group>

      <Star radius={JOURNEY_SUN_RADIUS} color="#ffd9a0" />
      {journey.planets.map((jp) => (
        <group key={jp.cfg.project.slug}>
          <OrbitRing radius={jp.orbit} opacity={ringOpacity} />
          <Planet jp={jp} time={time} />
        </group>
      ))}

      {journey.second.length > 0 && (
        <group position={SECOND_CENTER}>
          <Star radius={SECOND_STAR_RADIUS} color="#dbe8ff" glowColors={COOL_GLOW} />
          {[...new Set(journey.second.map((sp) => sp.orbit))].map((orbit) => (
            <OrbitRing key={orbit} radius={orbit} opacity={ringOpacity} />
          ))}
          {journey.second.map((sp) => (
            <SecondWorld
              key={sp.cfg.project.slug}
              sp={sp}
              time={time}
              live={atSecond}
              labelled={atSecond && showLabels}
              highlighted={highlighted === sp.cfg.project.slug}
              onHover={onHighlight}
              onOpen={onOpen}
            />
          ))}
        </group>
      )}
    </>
  );
}

function Star({ radius, color, glowColors }: { radius: number; color: string; glowColors?: string[] }) {
  const glow = useMemo(() => makeGlowTexture(glowColors), [glowColors]);
  useEffect(() => () => glow.dispose(), [glow]);
  return (
    <group>
      <mesh>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <sprite scale={[radius * 5.4, radius * 5.4, 1]}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.7} />
      </sprite>
      {/* a second, much wider and fainter halo — just enough that the light seems to reach into the system */}
      <sprite scale={[radius * 12, radius * 12, 1]}>
        <spriteMaterial map={glow} blending={THREE.AdditiveBlending} depthWrite={false} transparent opacity={0.07} />
      </sprite>
    </group>
  );
}

// Drawn as a screen-space 1px line rather than a thin 3D ring mesh: this scene
// views the same orbit from ~8 units away and from ~180, and a ring geometry
// thin enough to look right up close is sub-pixel (invisible) from far away.
function OrbitRing({ radius, opacity }: { radius: number; opacity: React.RefObject<{ v: number }> }) {
  const line = useRef<{ material: THREE.Material }>(null);
  const points = useMemo(
    () => Array.from({ length: 193 }, (_, i) => {
      const a = (i / 192) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    }),
    [radius]
  );
  useFrame(() => {
    if (line.current) line.current.material.opacity = opacity.current.v;
  });
  return <Line ref={line as never} points={points} color="#9cc4ff" lineWidth={1} transparent opacity={0.1} depthWrite={false} />;
}

function Planet({ jp, time }: { jp: JourneyPlanet; time: React.RefObject<{ t: number }> }) {
  const { cfg, pos, radius } = jp;
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  // surface colour and thumbnail overlay come from the project itself
  const { map, hue } = usePlanetSurface(cfg.seed, cfg.hue, cfg.project.thumbnail, cfg.tone);

  useFrame((_, delta) => {
    if (group.current) planetPosition(jp, time.current.t, group.current.position);
    if (body.current) body.current.rotation.y += delta * cfg.spin;
  });

  return (
    <group ref={group} position={pos}>
      <mesh ref={body}>
        <sphereGeometry args={[radius, 64, 48]} />
        <meshStandardMaterial map={map} roughness={0.95} metalness={0} />
      </mesh>
      {cfg.ring && (
        <mesh rotation={[Math.PI / 2.25, 0.25, 0]}>
          <ringGeometry args={[radius * 1.45, radius * 2.15, 96]} />
          <meshBasicMaterial color={`hsl(${hue}, 45%, 70%)`} transparent opacity={0.42} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

// The second system's worlds are small and seen together, so each one is a
// link in its own right: hovering names it (and lights up its row in the
// list), clicking opens its case study.
function SecondWorld({
  sp,
  time,
  labelled,
  live,
  highlighted,
  onHover,
  onOpen,
}: {
  sp: SecondPlanet;
  time: React.RefObject<{ t: number }>;
  labelled: boolean;
  live: boolean; // the journey is parked here; from anywhere else these are only scenery
  highlighted: boolean;
  onHover: (slug: string | null) => void;
  onOpen: (slug: string) => void;
}) {
  const { cfg, radius, orbit, angle0, omega } = sp;
  const { slug, title } = cfg.project;
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const { map, hue } = usePlanetSurface(cfg.seed, cfg.hue, cfg.project.thumbnail, cfg.tone);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const a = angle0 + omega * time.current.t;
    g.position.set(Math.cos(a) * orbit, cfg.yOff, Math.sin(a) * orbit);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, highlighted ? 1.4 : 1, 1 - Math.exp(-delta * 8)));
    if (body.current) body.current.rotation.y += delta * cfg.spin;
  });

  return (
    <group ref={group}>
      <mesh
        ref={body}
        onClick={live ? (e) => e.delta < 4 && onOpen(slug) : undefined}
        onPointerOver={live ? () => onHover(slug) : undefined}
        onPointerOut={live ? () => onHover(null) : undefined}
      >
        <sphereGeometry args={[radius, 48, 32]} />
        <meshStandardMaterial map={map} roughness={0.95} metalness={0} />
      </mesh>
      {cfg.ring && (
        <mesh rotation={[Math.PI / 2.25, 0.25, 0]}>
          <ringGeometry args={[radius * 1.45, radius * 2.15, 96]} />
          <meshBasicMaterial color={`hsl(${hue}, 45%, 70%)`} transparent opacity={0.42} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}
      {labelled && (
        // hidden from screen readers: the list beside it has the same names, as links
        <Html center position={[0, radius + 0.9, 0]} style={{ pointerEvents: "none" }} zIndexRange={[4, 0]}>
          <div
            aria-hidden
            className={`whitespace-nowrap font-display text-[13px] leading-none text-white transition-opacity duration-300 [text-shadow:0_1px_8px_rgba(0,0,0,0.9)] ${
              highlighted ? "opacity-100" : "opacity-65"
            }`}
          >
            {title}
          </div>
        </Html>
      )}
    </group>
  );
}
