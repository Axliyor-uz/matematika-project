"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls, TransformControls } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  ArrowCounterClockwiseIcon, CubeFocusIcon, EyeIcon, LineSegmentIcon, RulerIcon, TextAaIcon, TrashIcon, XIcon, PencilLineIcon,
} from "@phosphor-icons/react";
import { useBoard } from "../board/store";
import type { SolidWidget } from "../board/types";
import { cubePresets, faceNormals, makeSolid, snapPoints, visibleEdges, SOLID_IDS, type CubePreset, type SolidId } from "../geometry/polyhedron";
import { planeFromPoints, planeBasis, type Plane } from "../geometry/plane";
import { cutSolid, roundAngle, type Section } from "../geometry/section";
import { snapPlane } from "../geometry/snapPlane";
import { angleAt, centroid, distance, dot, type Vec3 } from "../geometry/vec";
import { useT } from "../i18n/context";
import { SectionPanel } from "./SectionPanel";
import { cutHandlers, type ScreenPoint } from "./registry";

const CAMERA_DISTANCE = 5.0;
const SECTION_COLOR = "#ff7a59";
type Mode = "idle" | "plane" | "measure" | "cut";
type Gizmo = "solid" | "plane" | "off";
type Measure = { pts: Vec3[] };

const camPosition = ([az, pol]: [number, number]): [number, number, number] => [
  CAMERA_DISTANCE * Math.sin(pol) * Math.cos(az),
  CAMERA_DISTANCE * Math.sin(pol) * Math.sin(az),
  CAMERA_DISTANCE * Math.cos(pol),
];

/** A plane given by a point and a normal → the {n, d} form used by cutSolid (n·x = d). */
const toPlane = (pl: { p: Vec3; n: Vec3 }): Plane => ({ n: pl.n, d: dot(pl.n, pl.p) });

export function SolidView({ widget }: { widget: SolidWidget }) {
  const t = useT();
  const readOnly = useBoard((s) => s.readOnly);
  const selectTool = useBoard((s) => s.tool === "select");
  const [mode, setMode] = useState<Mode>("idle");
  const [gizmo, setGizmo] = useState<Gizmo>("solid");
  const [picks, setPicks] = useState<Vec3[]>([]);
  const [measures, setMeasures] = useState<Measure[]>([]);
  const [resetCount, setResetCount] = useState(0);
  const cutRef = useRef<((a: ScreenPoint, b: ScreenPoint) => boolean) | null>(null);
  const update = (patch: Partial<SolidWidget>) => useBoard.getState().updateWidget(widget.id, patch);

  const solid = useMemo(() => makeSolid(widget.solid), [widget.solid]);
  const section: Section | null = useMemo(() => (widget.plane ? cutSolid(solid, toPlane(widget.plane)) : null), [solid, widget.plane]);
  const isCube = widget.solid === "cube";

  const setPlaneFromPoints = (pts: [Vec3, Vec3, Vec3]) => {
    const pl = planeFromPoints(...pts);
    if (!pl) return false; // the three points are on one line
    update({ plane: { p: centroid(pts), n: pl.n } });
    setGizmo("plane");
    useBoard.getState().setTool("select");
    return true;
  };

  const onPick = (p: Vec3) => {
    if (mode === "plane") {
      const next = [...picks, p];
      if (next.length === 3) {
        useBoard.getState().checkpoint();
        setPlaneFromPoints(next as [Vec3, Vec3, Vec3]);
        setPicks([]);
        setMode("idle");
      } else setPicks(next);
    } else if (mode === "measure") {
      const next = [...picks, p];
      // Two picks make a distance; a third turns them into an angle at the middle pick.
      if (next.length === 4) setPicks([p]);
      else setPicks(next);
    }
  };

  const confirmMeasure = () => {
    if (picks.length >= 2) setMeasures((m) => [...m, { pts: picks }]);
    setPicks([]);
  };

  const startMode = (m: Mode) => {
    setPicks([]);
    setMode((cur) => (cur === m ? "idle" : m));
  };

  const preset = (name: CubePreset) => {
    useBoard.getState().checkpoint();
    setPlaneFromPoints(cubePresets(solid)[name]);
  };

  /** A line drawn across the shape → the plane through the eye and that line, snapped to a nice plane. */
  const applyCut = (plane: { p: Vec3; n: Vec3 } | null) => {
    if (!plane) return false;
    const snapped = snapPlane(solid, toPlane(plane));
    useBoard.getState().checkpoint();
    update({ plane: { n: snapped.n, p: [snapped.n[0] * snapped.d, snapped.n[1] * snapped.d, snapped.n[2] * snapped.d] } });
    setGizmo("plane");
    useBoard.getState().setTool("select");
    return true;
  };

  return (
    <div className="flex h-full w-full flex-col text-[var(--sb-ink)]">
      {/* toolbar */}
      <div data-widget-ui className="pointer-events-auto flex flex-wrap items-center gap-1 border-b border-[var(--sb-line)] bg-[var(--sb-panel)] p-1">
        <select
          aria-label={t.solid.solids} value={widget.solid} disabled={readOnly}
          className="h-11 rounded-lg border border-[var(--sb-line)] bg-transparent px-2 text-sm"
          onChange={(e) => update({ solid: e.target.value as SolidId, plane: null })}
        >
          {SOLID_IDS.map((id) => <option key={id} value={id} className="text-black">{t.solid.names[id]}</option>)}
        </select>
        <Tb label={t.solid.labels} active={widget.labels} onClick={() => update({ labels: !widget.labels })}><TextAaIcon size={22} /></Tb>
        <Tb label={t.solid.hidden} active={widget.hiddenEdges} onClick={() => update({ hiddenEdges: !widget.hiddenEdges })}><EyeIcon size={22} /></Tb>
        {!readOnly && <Tb label={t.solid.plane} active={mode === "plane"} onClick={() => startMode("plane")}><CubeFocusIcon size={22} /></Tb>}
        {!readOnly && <Tb label={t.solid.drawCut} active={mode === "cut"} onClick={() => startMode("cut")}><PencilLineIcon size={22} /></Tb>}
        <Tb label={t.solid.measure} active={mode === "measure"} onClick={() => startMode("measure")}><RulerIcon size={22} /></Tb>
        <Tb
          label={t.solid.reset}
          onClick={() => { update({ cam: [-0.9, 1.15], quat: [0, 0, 0, 1] }); setResetCount((c) => c + 1); }}
        >
          <ArrowCounterClockwiseIcon size={22} />
        </Tb>
        {widget.plane && !readOnly && (
          <>
            <Tb label={gizmo === "plane" ? t.solid.rotateSolid : t.solid.rotatePlane} active={gizmo === "plane"} onClick={() => setGizmo(gizmo === "plane" ? "solid" : "plane")}>
              <LineSegmentIcon size={22} />
            </Tb>
            <Tb label={t.solid.removePlane} onClick={() => { useBoard.getState().checkpoint(); update({ plane: null }); setGizmo("solid"); }}><XIcon size={22} /></Tb>
          </>
        )}
        {measures.length > 0 && <Tb label={t.solid.clearMeasure} onClick={() => setMeasures([])}><TrashIcon size={22} /></Tb>}
        <label className="ml-auto flex items-center gap-1 pr-1 text-sm">
          {t.solid.edge}
          <input
            type="number" min={0.1} step={0.5} defaultValue={widget.edge} key={widget.edge} aria-label={t.solid.edge}
            className="h-9 w-14 rounded-md border border-[var(--sb-line)] bg-transparent px-1 text-center"
            onBlur={(e) => e.target.valueAsNumber > 0 && update({ edge: e.target.valueAsNumber })}
            onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          />
        </label>
      </div>

      {isCube && widget.plane === null && !readOnly && (
        <div data-widget-ui className="pointer-events-auto flex flex-wrap items-center gap-1 border-b border-[var(--sb-line)] bg-[var(--sb-panel)] px-2 py-1 text-sm">
          <span className="opacity-70">{t.solid.presets}:</span>
          {(["triangle", "rectangle", "pentagon", "hexagon"] as const).map((n) => (
            <button key={n} type="button" className="sb-chip h-11 rounded-full px-3 font-semibold" onClick={() => preset(n)}>{t.solid[n]}</button>
          ))}
        </div>
      )}
      {mode === "plane" && <Hint>{t.solid.pickPoints} ({picks.length}/3)</Hint>}
      {mode === "measure" && (
        <Hint>
          {t.solid.pickMeasure} ({picks.length})
          {picks.length >= 2 && <button type="button" className="sb-chip ml-2 h-9 rounded-full px-3 font-semibold" onClick={confirmMeasure}>OK</button>}
        </Hint>
      )}

      <div className="relative flex min-h-0 flex-1">
        {/* The 3D view only takes the pointer when orbiting/gizmo is wanted (select tool) or while picking points;
            otherwise strokes drawn over it go to the board, e.g. a pen line that cuts the shape. */}
        <div className="relative min-w-0 flex-1" data-widget-ui={selectTool || mode !== "idle" ? "" : undefined}>
          <Canvas
            style={{ pointerEvents: selectTool || mode !== "idle" ? "auto" : "none" }}
            camera={{ position: camPosition(widget.cam), up: [0, 0, 1], fov: 32, near: 0.1, far: 60 }}
            gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
            dpr={[1, 2]}
          >
            <Scene
              widget={widget} solid={solid} section={section} mode={mode} gizmo={gizmo} picks={picks} measures={measures}
              resetCount={resetCount} onPick={onPick} update={update} cutRef={cutRef} applyCut={applyCut} readOnly={readOnly}
            />
          </Canvas>
          {mode === "cut" && (
            <CutOverlay
              onLine={(a, b) => {
                const ok = cutRef.current?.(a, b) ?? false;
                if (ok) setMode("idle");
              }}
            />
          )}
        </div>
        {section && (
          <aside data-widget-ui className="pointer-events-auto w-[230px] shrink-0 overflow-auto border-l border-[var(--sb-line)] bg-[var(--sb-panel)]">
            <SectionPanel section={section} edge={widget.edge} />
          </aside>
        )}
      </div>
    </div>
  );
}

function Tb({ children, label, active, onClick }: { children: React.ReactNode; label: string; active?: boolean; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={active} onClick={onClick} className={`sb-btn ${active ? "sb-btn-on" : ""}`}>
      {children}
    </button>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <div data-widget-ui className="pointer-events-auto bg-[#4da3ff]/15 px-3 py-1.5 text-sm font-semibold">{children}</div>;
}

/** Captures one drag over the 3D view and reports it as a line in client pixels. */
function CutOverlay({ onLine }: { onLine: (a: ScreenPoint, b: ScreenPoint) => void }) {
  // `origin` is the overlay's top-left in client pixels, measured when the drag starts.
  const [drag, setDrag] = useState<{ a: ScreenPoint; b: ScreenPoint; origin: ScreenPoint } | null>(null);
  return (
    <div
      data-widget-ui className="pointer-events-auto absolute inset-0 cursor-crosshair touch-none"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        const box = e.currentTarget.getBoundingClientRect();
        const p = { x: e.clientX, y: e.clientY };
        setDrag({ a: p, b: p, origin: { x: box.left, y: box.top } });
      }}
      onPointerMove={(e) => drag && setDrag({ ...drag, b: { x: e.clientX, y: e.clientY } })}
      onPointerUp={() => {
        if (drag && Math.hypot(drag.b.x - drag.a.x, drag.b.y - drag.a.y) > 20) onLine(drag.a, drag.b);
        setDrag(null);
      }}
    >
      {drag && (
        <svg className="absolute inset-0 h-full w-full">
          <line
            x1={drag.a.x - drag.origin.x} y1={drag.a.y - drag.origin.y} x2={drag.b.x - drag.origin.x} y2={drag.b.y - drag.origin.y}
            stroke={SECTION_COLOR} strokeWidth={3} strokeDasharray="8 6" strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// 3D scene
// ---------------------------------------------------------------------------------------------

type SceneProps = {
  widget: SolidWidget;
  solid: ReturnType<typeof makeSolid>;
  section: Section | null;
  mode: Mode;
  gizmo: Gizmo;
  picks: Vec3[];
  measures: Measure[];
  resetCount: number;
  readOnly: boolean;
  onPick: (p: Vec3) => void;
  update: (patch: Partial<SolidWidget>) => void;
  cutRef: React.RefObject<((a: ScreenPoint, b: ScreenPoint) => boolean) | null>;
  applyCut: (plane: { p: Vec3; n: Vec3 } | null) => boolean;
};

function Scene({ widget, solid, section, mode, gizmo, picks, measures, resetCount, readOnly, onPick, update, cutRef, applyCut }: SceneProps) {
  const theme = useBoard((s) => s.theme);
  const [group, setGroup] = useState<THREE.Group | null>(null);
  const [helper, setHelper] = useState<THREE.Object3D | null>(null);
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, gl } = useThree();
  const normals = useMemo(() => faceNormals(solid), [solid]);
  const ink = theme === "dark" ? "#f4f1e8" : "#1d2433";

  // Reset view button: put the camera back where `widget.cam` says.
  useEffect(() => {
    const [x, y, z] = camPosition(widget.cam);
    camera.position.set(x, y, z);
    camera.lookAt(0, 0, 0);
    controls.current?.update();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetCount]);

  // Keep the solid's orientation in sync with the saved quaternion (undo, reset, loading a board).
  const [qx, qy, qz, qw] = widget.quat;
  useEffect(() => {
    group?.quaternion.set(qx, qy, qz, qw);
  }, [group, qx, qy, qz, qw]);

  // ---- hidden edges: visible edges are solid, the rest dashed -----------------------------
  const [edgeVisible, setEdgeVisible] = useState<boolean[]>(() => solid.edges.map(() => true));
  const lastKey = useRef("");
  useFrame(() => {
    if (!group) return;
    // Camera position in the solid's own coordinates (undo the solid's rotation).
    const eye = group.worldToLocal(camera.position.clone());
    const vis = visibleEdges(solid, normals, [eye.x, eye.y, eye.z]);
    const key = vis.map(Number).join("");
    if (key !== lastKey.current) {
      lastKey.current = key;
      setEdgeVisible(vis);
    }
  });

  // ---- remember the camera when the user stops orbiting -------------------------------------
  const saveCamera = () => {
    const [x, y, z] = camera.position.toArray();
    update({ cam: [Math.atan2(y, x), Math.acos(z / Math.hypot(x, y, z))] });
  };

  // ---- "draw a line across the shape" → cutting plane ---------------------------------------
  useEffect(() => {
    if (!group || readOnly) return;
    const handler = (a: ScreenPoint, b: ScreenPoint) => {
      const rect = gl.domElement.getBoundingClientRect();
      const ray = (p: ScreenPoint) => {
        const v = new THREE.Vector3(((p.x - rect.left) / rect.width) * 2 - 1, -((p.y - rect.top) / rect.height) * 2 + 1, 0.5);
        return v.unproject(camera).sub(camera.position).normalize();
      };
      // The plane through the eye and the two rays: normal = d1 × d2.
      const nWorld = ray(a).cross(ray(b));
      if (nWorld.lengthSq() < 1e-12) return false;
      nWorld.normalize();
      const inv = group.quaternion.clone().invert();
      const n = nWorld.applyQuaternion(inv);
      const eye = group.worldToLocal(camera.position.clone());
      const d = n.dot(eye);
      // Reject lines that miss the shape completely.
      if (Math.abs(d) > 1.2) return false;
      return applyCut({ p: [n.x * d, n.y * d, n.z * d], n: [n.x, n.y, n.z] });
    };
    cutHandlers.set(widget.id, handler);
    cutRef.current = handler;
    return () => {
      cutHandlers.delete(widget.id);
      cutRef.current = null;
    };
  }, [group, camera, gl, widget.id, applyCut, cutRef, readOnly]);

  const snaps = useMemo(() => (mode === "plane" || mode === "measure" ? snapPoints(solid) : []), [mode, solid]);

  // ---- lifted flat copy of the section --------------------------------------------------------
  const lift: Vec3 = useMemo(() => {
    if (!widget.plane) return [0, 0, 0];
    const { n, p } = widget.plane;
    const side = dot(n, p) >= -1e-9 ? 1 : -1; // lift towards the side the plane is on
    const dist = 1.25;
    return [n[0] * side * dist, n[1] * side * dist, n[2] * side * dist];
  }, [widget.plane]);

  const planeQuad = useMemo(() => {
    if (!widget.plane) return null;
    const pl = toPlane(widget.plane);
    const { origin, u, v } = planeBasis(pl);
    const c: Vec3 = section?.status === "polygon" ? centroid(section.polygon.points) : widget.plane.p;
    const h = 1.05;
    const corner = (a: number, b: number): Vec3 => [c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, c[2] + u[2] * a + v[2] * b];
    void origin;
    return [corner(-h, -h), corner(h, -h), corner(h, h), corner(-h, h)];
  }, [widget.plane, section]);

  // Orientation of the gizmo helper that stands for the plane (its local Z points along the normal).
  const helperQuat = useMemo(() => {
    const n = widget.plane?.n ?? [0, 0, 1];
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n).normalize());
  }, [widget.plane]);

  const faceGeometry = useMemo(() => {
    const pos: number[] = [];
    for (const f of solid.faces)
      for (let i = 1; i < f.length - 1; i++) for (const k of [f[0], f[i], f[i + 1]]) pos.push(...solid.vertices[k]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [solid]);

  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, -2, 5]} intensity={1.4} />
      <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={3} maxDistance={9} onEnd={saveCamera} />

      <group ref={setGroup} scale={1}>
        <mesh geometry={faceGeometry} raycast={() => null}>
          <meshStandardMaterial color={theme === "dark" ? "#7fb2ff" : "#5b8def"} transparent opacity={0.13} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>

        {solid.edges.map(([a, b], i) => {
          const visible = edgeVisible[i] ?? true;
          if (!visible && !widget.hiddenEdges) return null;
          return (
            <Line
              key={i} points={[solid.vertices[a], solid.vertices[b]]} color={ink}
              lineWidth={visible ? 2.6 : 1.6} dashed={!visible} dashSize={0.06} gapSize={0.05} transparent opacity={visible ? 1 : 0.65}
            />
          );
        })}

        {widget.labels && solid.vertices.map((v, i) => (
          <Label3D key={i} text={solid.labels[i]} position={[v[0] * 1.16, v[1] * 1.16, v[2] * 1.16]} color={ink} halo={theme === "dark" ? "#14201c" : "#ffffff"} scale={0.19} />
        ))}

        {/* cutting plane, section polygon and its lifted copy */}
        {planeQuad && (
          <>
            <Poly points={planeQuad} color="#4da3ff" opacity={0.1} />
            <Line points={[...planeQuad, planeQuad[0]]} color="#4da3ff" lineWidth={1.2} transparent opacity={0.6} />
          </>
        )}
        {section?.status === "polygon" && (
          <>
            <Poly points={section.polygon.points} color={SECTION_COLOR} opacity={0.55} />
            <Line points={[...section.polygon.points, section.polygon.points[0]]} color={SECTION_COLOR} lineWidth={3} />
            {section.polygon.points.map((p, i) => (
              <group key={i}>
                <Line points={[p, [p[0] + lift[0], p[1] + lift[1], p[2] + lift[2]]]} color={SECTION_COLOR} lineWidth={1} dashed dashSize={0.05} gapSize={0.05} transparent opacity={0.5} />
                <Label3D
                  text={`${roundAngle(section.polygon.angles[i])}°`} color={SECTION_COLOR} halo={theme === "dark" ? "#14201c" : "#ffffff"}
                  position={[p[0] + lift[0], p[1] + lift[1], p[2] + lift[2]]} scale={0.15}
                />
              </group>
            ))}
            <LiftedCopy points={section.polygon.points} lift={lift} />
          </>
        )}
        {section?.status === "segment" && <Line points={section.points} color={SECTION_COLOR} lineWidth={4} />}

        {/* snap handles for picking points */}
        {snaps.map((s, i) => (
          <mesh
            key={i} position={s.position}
            onClick={(e) => { e.stopPropagation(); onPick(s.position); }}
            onPointerOver={(e) => { e.stopPropagation(); (e.object as THREE.Mesh).scale.setScalar(1.8); gl.domElement.style.cursor = "pointer"; }}
            onPointerOut={(e) => { (e.object as THREE.Mesh).scale.setScalar(1); gl.domElement.style.cursor = ""; }}
          >
            <sphereGeometry args={[s.kind === "vertex" ? 0.055 : 0.04, 12, 12]} />
            <meshBasicMaterial color={s.kind === "vertex" ? "#ffd24d" : s.kind === "mid" ? "#5fd38a" : "#c792ea"} />
          </mesh>
        ))}
        {picks.map((p, i) => (
          <mesh key={`pick${i}`} position={p}>
            <sphereGeometry args={[0.07, 14, 14]} />
            <meshBasicMaterial color="#ff5d5d" />
          </mesh>
        ))}

        {measures.map((m, i) => <MeasureView key={i} pts={m.pts} edge={widget.edge} color={ink} />)}
        {mode === "measure" && picks.length >= 2 && <MeasureView pts={picks} edge={widget.edge} color="#ff5d5d" />}
      </group>

      {/* The plane's gizmo helper lives in the solid's frame (so it rotates with the shape). */}
      {gizmo === "plane" && widget.plane && group && (
        <group quaternion={group.quaternion} position={group.position}>
          <object3D ref={setHelper} position={widget.plane.p} quaternion={helperQuat} />
        </group>
      )}

      {!readOnly && gizmo === "solid" && group && (
        <TransformControls
          object={group} mode="rotate" size={0.85}
          onMouseUp={() => update({ quat: [group.quaternion.x, group.quaternion.y, group.quaternion.z, group.quaternion.w] })}
        />
      )}
      {!readOnly && gizmo === "plane" && helper && widget.plane && (
        <TransformControls
          object={helper} mode="rotate" size={0.85}
          onObjectChange={() => {
            // Helper is in the group's frame; its local +Z is the plane normal.
            const n = new THREE.Vector3(0, 0, 1).applyQuaternion(helper.quaternion).normalize();
            update({ plane: { p: widget.plane!.p, n: [n.x, n.y, n.z] } });
          }}
        />
      )}
    </>
  );
}

/**
 * Text in the 3D scene, drawn onto a canvas texture and shown as a sprite that always faces the camera.
 * (Plain sprites avoid mounting DOM overlays inside the WebGL canvas.)
 */
function Label3D({ text, position, color, halo, scale = 0.3 }: { text: string; position: Vec3; color: string; halo: string; scale?: number }) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.font = "700 84px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 14;
    ctx.strokeStyle = halo;
    ctx.strokeText(text, 128, 66);
    ctx.fillStyle = color;
    ctx.fillText(text, 128, 66);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [text, color, halo]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={position} scale={[scale * 2, scale, 1]} renderOrder={20} raycast={() => null}>
      <spriteMaterial map={texture} depthTest={false} transparent toneMapped={false} />
    </sprite>
  );
}

/** A filled convex polygon (triangle fan), drawn on both sides. */
function Poly({ points, color, opacity }: { points: readonly Vec3[]; color: string; opacity: number }) {
  const geometry = useMemo(() => {
    const pos: number[] = [];
    for (let i = 1; i < points.length - 1; i++) pos.push(...points[0], ...points[i], ...points[i + 1]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, [points]);
  return (
    <mesh geometry={geometry} raycast={() => null}>
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

/** The section lifted out of the shape along the plane's normal, as a flat piece. */
function LiftedCopy({ points, lift }: { points: Vec3[]; lift: Vec3 }) {
  const moved = useMemo(() => points.map((p): Vec3 => [p[0] + lift[0], p[1] + lift[1], p[2] + lift[2]]), [points, lift]);
  return (
    <>
      <Poly points={moved} color={SECTION_COLOR} opacity={0.35} />
      <Line points={[...moved, moved[0]]} color={SECTION_COLOR} lineWidth={2.4} />
    </>
  );
}

/** Distance (two points) or angle at the middle point (three points). */
function MeasureView({ pts, edge, color }: { pts: Vec3[]; edge: number; color: string }) {
  const t = useT();
  const mid = (a: Vec3, b: Vec3): Vec3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const isAngle = pts.length >= 3;
  const text = isAngle
    ? `${t.solid.angle}: ${roundAngle(angleAt(pts[0], pts[1], pts[2]))}°`
    : `${t.solid.dist}: ${Math.round(distance(pts[0], pts[1]) * edge * 100) / 100}`;
  const line = isAngle ? [pts[0], pts[1], pts[2]] : [pts[0], pts[1]];
  const at = isAngle ? pts[1] : mid(pts[0], pts[1]);
  return (
    <>
      <Line points={line} color={color} lineWidth={2} dashed dashSize={0.05} gapSize={0.04} />
      <Label3D text={text} position={at} color="#ffffff" halo="#000000" scale={0.14} />
    </>
  );
}

