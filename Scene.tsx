import React, { useRef, useEffect } from "react";
import * as T from "three";
export default function Scene({ paused }) {
  const stop = useRef(paused);
  stop.current = paused;
  const ref = useRef(null);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    let canvas = ref.current,
      renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }
    let scene = new T.Scene(),
      camera = new T.PerspectiveCamera(48, 1, 0.1, 50),
      group = new T.Group();
    camera.position.z = 6;
    scene.add(group);
    let geo = new T.BoxGeometry(),
      mats = [0x438aff, 0x8654ff, 0x43dcff].map(
        (color) =>
          new T.MeshStandardMaterial({
            color,
            metalness: 0.48,
            roughness: 0.27,
            transparent: true,
            opacity: 0.72,
          }),
      );
    for (let i = 0; i < 26; i++) {
      let c = new T.Mesh(geo, mats[i % 3]),
        theta = i * 2.4;
      c.position.set(
        Math.cos(theta) * (2 + Math.random() * 0.85),
        Math.sin(theta) * 2.25,
        Math.random() - 0.5,
      );
      c.scale.setScalar(i % 6 ? 0.025 + Math.random() * 0.07 : 0.16);
      c.rotation.set(i, i * 3, i * 0.2);
      group.add(c);
    }
    let light = new T.DirectionalLight(0xc1ffff, 4);
    light.position.set(-2, 4, 2);
    scene.add(light, new T.AmbientLight(0x909aff, 1.1));
    let pts = new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(
        Array.from({ length: 660 }, () => Math.random() * 6 - 3),
        3,
      ),
    );
    let sh = new T.ShaderMaterial({
      transparent: true,
      uniforms: { time: { value: 0 } },
      vertexShader:
        "uniform float time; varying float a;void main(){a=.45+.35*sin(time+position.x*12.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=2.;}",
      fragmentShader:
        "varying float a; void main(){gl_FragColor=vec4(.35,.68,1.,a);}",
    });
    scene.add(new T.Points(pts, sh));
    renderer.setSize(800, 800, false);
    let x = 0,
      y = 0,
      last = 0;
    function move(e) {
      x = e.clientX / innerWidth - 0.5;
      y = e.clientY / innerHeight - 0.5;
    }
    window.addEventListener("pointermove", move);
    renderer.setAnimationLoop((t) => {
      if (
        (last && stop.current) ||
        t - last < 33 ||
        canvas.getBoundingClientRect().bottom < 0 ||
        document.hidden
      )
        return;
      last = t;
      camera.position.x += (x * 0.38 - camera.position.x) * 0.06;
      camera.position.y += (y * 0.32 - camera.position.y) * 0.06;
      group.rotation.z = Math.sin(t * 0.0003) * 0.04;
      sh.uniforms.time.value = t * 0.001;
      group.children.forEach((c) => (c.rotation.y += 0.008));
      renderer.render(scene, camera);
    });
    return () => {
      window.removeEventListener("pointermove", move);
      renderer.setAnimationLoop(null);
      [geo, pts, sh, ...mats, renderer].forEach((o) => o.dispose());
    };
  }, []);
  return <canvas ref={ref} className="scene" />;
}
