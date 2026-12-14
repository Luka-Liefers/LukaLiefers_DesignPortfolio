// The landing-page card gradient: ShaderGradient with the exact settings from shadergradient.co.
// Build with `npm run build` in this folder; it writes ../assets/js/gradient.js (commit that file).
import { createRoot } from "react-dom/client";
import { ShaderGradientCanvas, ShaderGradient } from "@shadergradient/react";

export function mount(el, { still = false } = {}) {
  createRoot(el).render(
    <ShaderGradientCanvas
      style={{ position: "absolute", inset: 0 }}
      pixelDensity={1}
      fov={45}
      pointerEvents="none"
      lazyLoad={false}
      preserveDrawingBuffer // lets main.js copy each card's slice of the canvas
    >
      <ShaderGradient
        control="props"
        animate={still ? "off" : "on"}
        axesHelper="off"
        bgColor1="#000000"
        bgColor2="#000000"
        brightness={1.1}
        cAzimuthAngle={180}
        cDistance={2.81}
        cPolarAngle={80}
        cameraZoom={9.1}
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
        grain="on"
        lightType="3d"
        pixelDensity={1}
        positionX={0}
        positionY={0}
        positionZ={0}
        range="disabled"
        rangeEnd={40}
        rangeStart={0}
        reflection={0.1}
        rotationX={50}
        rotationY={0}
        rotationZ={-60}
        shader="defaults"
        type="waterPlane"
        uAmplitude={0}
        uDensity={1.5}
        uFrequency={0}
        uSpeed={0.3}
        uStrength={1.5}
        uTime={8}
        wireframe={false}
      />
    </ShaderGradientCanvas>
  );
}
