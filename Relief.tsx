import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
export default function Relief({ data }) {
  const ref = useRef(null),
    model = useRef(null),
    drag = useRef(null);
  const [fallback, F] = useState(false),
    [depth, D] = useState(55),
    [angle, A] = useState(-25);
  useEffect(() => {
    const c = ref.current;
    if (!c.getContext("webgl2", { alpha: true, antialias: true })) {
      F(true);
      return;
    }
    let renderer;
    try {
      renderer = new T.WebGLRenderer({
        canvas: c,
        alpha: true,
        antialias: true,
      });
    } catch {
      F(true);
      return;
    }
    renderer.setSize(620, 620, false);
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1.42, 1.42, 1.42, -1.42, 0.1, 20);
    camera.position.z = 5;
    const geo = new T.BufferGeometry(),
      pos = new Float32Array(128 * 128 * 3),
      colors = pos.slice();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    const mat = new T.PointsMaterial({
        size: 4.3,
        vertexColors: true,
        sizeAttenuation: false,
      }),
      points = new T.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);
    model.current = { renderer, scene, camera, points, geo, pos, colors };
    return () => {
      model.current = null;
      geo.dispose();
      mat.dispose();
      renderer.dispose();
    };
  }, []);
  useEffect(() => {
    let m = model.current;
    if (!m) return;
    for (let j = 0; j < 16384; j++) {
      let x = j % 128,
        y = j >> 7,
        i = (y * 256 + x) * 8,
        k = j * 3;
      m.pos[k] = x / 64 - 1;
      m.pos[k + 1] = 1 - y / 64;
      m.pos[k + 2] =
        (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
      for (let c = 0; c < 3; c++)
        m.colors[k + c] = (data[i + c] / 255) ** 2.2 + 0.004;
    }
    m.geo.attributes.position.needsUpdate = true;
    m.geo.attributes.color.needsUpdate = true;
  }, [data]);
  useEffect(() => {
    let m = model.current;
    if (!m) return;
    m.points.scale.z = depth / 100;
    m.points.rotation.set(-0.37, (angle * Math.PI) / 180, 0);
    m.renderer.render(m.scene, m.camera);
  }, [data, depth, angle]);
  useEffect(() => {
    if (!fallback) return;
    const ctx = ref.current.getContext("2d");
    const buffer = ctx.createImageData(620, 620),
      zBuf = new Float32Array(620 * 620).fill(-Infinity);
    const co = Math.cos((angle * Math.PI) / 180),
      si = Math.sin((angle * Math.PI) / 180);
    for (let y = 0; y < 256; y += 2)
      for (let x = 0; x < 256; x += 2) {
        const i = (256 * y + x) * 4,
          dx = x / 128 - 1,
          dy = 1 - y / 128,
          h =
            ((0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) *
              depth) /
            25500;
        const z = h * co - dx * si,
          distance = z * 0.932 - dy * 0.362;
        const u = Math.round(310 + 218 * (dx * co + h * si)),
          v = Math.round(310 - 218 * (dy * 0.932 + z * 0.362));
        for (let yy = v - 2; yy <= v + 2; yy++)
          for (let xx = u - 2; xx <= u + 2; xx++) {
            if (xx < 0 || xx >= 620 || yy < 0 || yy >= 620) continue;
            let k = yy * 620 + xx;
            if (distance <= zBuf[k]) continue;
            zBuf[k] = distance;
            for (let c = 0; c < 3; c++)
              buffer.data[4 * k + c] = data[i + c] + 8;
            buffer.data[4 * k + 3] = 255;
          }
      }
    ctx.putImageData(buffer, 0, 0);
  }, [fallback, data, angle, depth]);
  return (
    <div className="depth">
      <canvas
        key={fallback ? "cpu" : "gpu"}
        width={620}
        height={620}
        ref={ref}
        onPointerDown={(e) => {
          drag.current = [e.clientX, angle];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current && e.currentTarget.hasPointerCapture(e.pointerId))
            A(
              Math.round(
                Math.max(
                  -75,
                  Math.min(
                    75,
                    drag.current[1] + (e.clientX - drag.current[0]) * 0.5,
                  ),
                ),
              ),
            );
        }}
      />
      <p>Brighter pixels rise higher. Drag to rotate.</p>
      <label>
        Rotation · {angle}°
        <input
          type="range"
          min="-75"
          max="75"
          value={angle}
          onChange={(e) => A(+e.target.value)}
        />
      </label>
      <label>
        Height · {depth}%
        <input
          type="range"
          min="0"
          max="100"
          value={depth}
          onChange={(e) => D(+e.target.value)}
        />
      </label>
    </div>
  );
}
