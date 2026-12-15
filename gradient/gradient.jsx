// The landing-page card gradient: ShaderGradient with the exact settings from shadergradient.co.
// Build with `npm run build` in this folder; it writes ../static/assets/js/gradient.js (commit that file).
import { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { useThree, useFrame } from "@react-three/fiber";
import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";

// Draw only when main.js asks (about 30 times a second, and only while a card is on screen)
// instead of at the screen's full refresh rate.
// ShaderGradient times its animation by the real clock, so after a pause (scrolling, off screen) it would
// jump ahead. This gives it its own clock that only moves while frames are drawn, so it resumes where it stopped.
function OnDemand({ onReady, still }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  const scene = useThree((s) => s.scene);
  const time = useRef(0);
  const hooked = useRef(still); // a still frame keeps ShaderGradient's own time
  useEffect(() => { setFrameloop("demand"); onReady(invalidate); }, []);
  useFrame((_, delta) => {
    time.current += Math.min(delta, 0.05); // a long gap counts as one ordinary frame
    if (hooked.current) return;
    scene.traverse((o) => {
      const u = o.material && o.material.userData && o.material.userData.uTime;
      if (u && !hooked.current) {
        Object.defineProperty(u, "value", { get: () => time.current, set() {} });
        hooked.current = true;
      }
    });
  });
  return null;
}

export function mount(el, { still = false, density = 1, onReady = () => {} } = {}) {
  const root = createRoot(el); // returned so the page can unmount it when you navigate away
  root.render(
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0 }}
      pixelDensity={density}
      fov={45}
      pointerEvents="none"
      lazyLoad={false}
      preserveDrawingBuffer // lets main.js copy each card's slice of the canvas
    >
      <OnDemand onReady={onReady} still={still} />
      <ShaderGradient
        control="props"
        animate={still ? "off" : "on"}
        axesHelper="on"
        bgColor1="#000000"
        bgColor2="#000000"
        brightness={1.1}
        cAzimuthAngle={180}
        cDistance={3.9}
        cPolarAngle={115}
        cameraZoom={1}
        color1="#1A1A1A"
        color2="#FF5E5B"
        color3="#FFFFFF"
        destination="onCanvas"
        embedMode="off"
        envPreset="city"
        format="gif"
        fov={45}
        frameRate={10}
        gizmoHelper="hide"
        grain="off"
        lightType="3d"
        pixelDensity={1}
        positionX={-0.5}
        positionY={0.1}
        positionZ={0}
        range="disabled"
        rangeEnd={40}
        rangeStart={0}
        reflection={0.1}
        rotationX={0}
        rotationY={0}
        rotationZ={235}
        shader="defaults"
        type="waterPlane"
        uAmplitude={0}
        uDensity={1.1}
        uFrequency={5.5}
        uSpeed={0.1}
        uStrength={2.4}
        uTime={0.2}
        wireframe={false}
      />
    </ShaderGradientCanvas>
  );
  return root;
}
