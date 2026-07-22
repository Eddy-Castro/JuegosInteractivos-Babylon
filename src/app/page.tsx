"use client";

// Imports
import { useEffect, useRef, useState } from "react";
import { Scene } from "@babylonjs/core/scene";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Camera } from "@babylonjs/core/Cameras/camera";
import "@babylonjs/core/Materials/Textures/cubeTexture";
import { HavokPlugin } from "@babylonjs/core/Physics/v2/Plugins/havokPlugin";
import HavokPhysics from "@babylonjs/havok";

import "@babylonjs/core/Loading/loadingScreen";
import "@babylonjs/core/Loading/Plugins/babylonFileLoader";
import "@babylonjs/core/Cameras/universalCamera";
import "@babylonjs/core/Meshes/groundMesh";
import "@babylonjs/core/Materials/imageProcessingConfiguration";
import "@babylonjs/core/Materials/PBR/pbrMaterial";
import "@babylonjs/core/Materials/standardMaterial";
import "@babylonjs/core/XR/features/WebXRDepthSensing";
import "@babylonjs/core/Rendering/depthRendererSceneComponent";
import "@babylonjs/core/Rendering/prePassRendererSceneComponent";
import "@babylonjs/core/Materials/Textures/Loaders/envTextureLoader";
import "@babylonjs/core/Physics";
import "@babylonjs/materials/sky";

import { _applyScriptsForObject, scriptsMap } from "@/scripts";
import { LoadAssetContainerFromSerializedScene } from "@babylonjs/core/Loading/Plugins/babylonFileLoader";

// Componente Principal
export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [cameraIndex, setCameraIndex] = useState(0);
  const [camarasDisponibles, setCamarasDisponibles] = useState<Camera[]>([]);

  useEffect(() => {
    if (
      typeof (DeviceOrientationEvent as any) !== "undefined" &&
      typeof (DeviceOrientationEvent as any).requestPermission === "function"
    ) {
      setNeedsPermission(true);
    }
  }, []);

  useEffect(() => {
    if (!canvasRef.current) {
      return;
    }

    let isMounted = true;

    const engine = new Engine(canvasRef.current, true, {
      stencil: true,
      antialias: true,
      audioEngine: true,
      adaptToDeviceRatio: true,
      disableWebGL2Support: false,
      useHighPrecisionFloats: true,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: false,
    });

    engine.enableOfflineSupport = false;

    const scene = new Scene(engine);
    sceneRef.current = scene;

    handleLoad(engine, scene, () => isMounted);

    let listener: () => void;
    window.addEventListener(
      "resize",
      (listener = () => {
        engine.resize();
      }),
    );

    return () => {
      isMounted = false;
      scene.dispose();
      engine.dispose();
      window.removeEventListener("resize", listener);
    };
  }, []);

  // Permisos Giroscopio
  const requestSensorPermissions = async () => {
    try {
      if (
        typeof (DeviceOrientationEvent as any).requestPermission === "function"
      ) {
        const permissionState = await (
          DeviceOrientationEvent as any
        ).requestPermission();
        if (permissionState === "granted") {
          setNeedsPermission(false);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Carga de Escena
  async function handleLoad(
    engine: Engine,
    scene: Scene,
    getIsMounted: () => boolean,
  ) {
    const havok = await HavokPhysics();

    if (!getIsMounted() || scene.isDisposed) return;

    scene.enablePhysics(new Vector3(0, -981, 0), new HavokPlugin(true, havok));

    try {
      const response = await fetch("/scene/example.babylon");
      const serializedScene = await response.json();

      delete serializedScene.environmentTexture;
      delete serializedScene.lights;
      delete serializedScene.shadowGenerators;

      const container = LoadAssetContainerFromSerializedScene(
        scene,
        serializedScene,
        "/scene/",
      );

      container.addAllToScene();

      const fallbackLight = new HemisphericLight(
        "fallbackLight",
        new Vector3(0, 1, 0),
        scene,
      );
      fallbackLight.intensity = 0.9;
      fallbackLight.diffuse = Color3.White();
      fallbackLight.groundColor = new Color3(0.2, 0.2, 0.2);

      _applyScriptsForObject(scene, scene, scriptsMap, "/scene/");
      scene.transformNodes.forEach((transformNode) => {
        _applyScriptsForObject(scene, transformNode, scriptsMap, "/scene/");
      });
      scene.meshes.forEach((mesh) => {
        _applyScriptsForObject(scene, mesh, scriptsMap, "/scene/");
      });
      scene.cameras.forEach((camera) => {
        _applyScriptsForObject(scene, camera, scriptsMap, "/scene/");
      });
    } catch (error) {
      if (getIsMounted()) console.error(error);
      return;
    }

    if (!getIsMounted() || scene.isDisposed) return;

    engine.runRenderLoop(() => {
      if (getIsMounted() && !scene.isDisposed) {
        scene.render();
      }
    });

    // Configuración post-carga (Garantiza que onStart de los scripts ya se haya ejecutado)
    scene.onAfterRenderObservable.addOnce(() => {
      if (!getIsMounted() || scene.isDisposed) return;

      const camarasValidas = scene.cameras.filter(
        (cam) =>
          !cam.name.toLowerCase().includes("default") &&
          !cam.name.toLowerCase().includes("editor") &&
          // Se filtra la cámara base de PilotoEstrellas si el script generó 'camaraSeguimiento'
          !(
            cam.name === "camera" && scene.getCameraByName("camaraSeguimiento")
          ),
      );

      const camarasFinales = camarasValidas.slice(0, 5);

      scene.cameras.forEach((cam) => cam.detachControl());

      if (camarasFinales.length > 0) {
        scene.activeCamera = camarasFinales[0];
        if (canvasRef.current) {
          scene.activeCamera.attachControl(canvasRef.current, true);
        }
      }

      setCamarasDisponibles(camarasFinales);
    });
  }

  // Interfaz Menú Cámaras
  const cambiarCamara = (index: number) => {
    const scene = sceneRef.current;
    if (scene && camarasDisponibles.length > index) {
      scene.cameras.forEach((cam) => cam.detachControl());

      scene.activeCamera = camarasDisponibles[index];
      if (canvasRef.current) {
        scene.activeCamera.attachControl(canvasRef.current, true);
      }
      setCameraIndex(index);
    }
  };

  // Render HTML
  return (
    <main className="flex w-screen h-screen flex-col items-center justify-between relative">
      {needsPermission && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80">
          <button
            onClick={requestSensorPermissions}
            className="px-8 py-4 text-white bg-blue-600 rounded-xl shadow-2xl hover:bg-blue-700 font-bold text-xl"
          >
            Habilitar Giroscopio
          </button>
        </div>
      )}

      <div className="absolute top-4 left-4 z-40 bg-white/90 p-4 rounded-xl shadow-lg flex flex-col gap-2 min-w-[250px]">
        <h1 className="text-gray-800 font-bold text-lg text-center border-b pb-2 mb-2">
          Control de Cámaras
        </h1>

        {camarasDisponibles.map((_, i) => (
          <button
            key={i}
            onClick={() => cambiarCamara(i)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              cameraIndex === i
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Cámara {i + 1}
          </button>
        ))}

        <div className="mt-4 pt-4 border-t text-sm text-gray-600 text-center font-medium">
          <p>Desarrollado por:</p>
          <p>Eddy Castro, David Valencia y Gabriel Vasconez</p>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-full outline-none select-none"
      />
    </main>
  );
}
