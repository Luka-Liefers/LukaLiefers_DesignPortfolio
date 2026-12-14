// The landing-page card gradient: ShaderGradient with the exact settings from shadergradient.co.
// Build with `npm run build` in this folder; it writes ../assets/js/gradient.js (commit that file).
import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { useThree } from "@react-three/fiber";
import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";

// Draw only when main.js asks (about 30 times a second, and only while a card is on screen)
// instead of at the screen's full refresh rate. The animation clock runs on real time, so the speed is unchanged.
function OnDemand({ onReady }) {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => { setFrameloop("demand"); onReady(invalidate); }, []);
  return null;
}

export function mount(el, { still = false, density = 1, onReady = () => {} } = {}) {
  createRoot(el).render(
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0 }}
      pixelDensity={density}
      fov={45}
      pointerEvents="none"
      lazyLoad={false}
      preserveDrawingBuffer // lets main.js copy each card's slice of the canvas
    >
      <OnDemand onReady={onReady} />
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
}
