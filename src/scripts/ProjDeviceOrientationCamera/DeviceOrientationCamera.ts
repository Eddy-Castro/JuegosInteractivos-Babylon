import { DeviceOrientationCamera } from "@babylonjs/core/Cameras/deviceOrientationCamera";
import { FreeCameraDeviceOrientationInput } from "@babylonjs/core/Cameras/Inputs/freeCameraDeviceOrientationInput";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { MeshBuilder } from "@babylonjs/core/Meshes/meshBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { IScript } from "babylonjs-editor-tools";

export default class ControlGiroscopio implements IScript {
  public constructor(public camera: DeviceOrientationCamera) {}

  public onStart(): void {
    const escena = this.camera.getScene();
    escena.activeCamera = this.camera;

    // CONFIGURACION CAMARA Y LIMPIEZA DE INPUTS (MOUSE/TACTIL)
    this.camera.position = new Vector3(0, 2, 0);
    this.camera.setTarget(new Vector3(0, 2, 10));

    const canvas = escena.getEngine().getRenderingCanvas();
    if (canvas) {
      this.camera.inputs.clear();
      this.camera.inputs.add(new FreeCameraDeviceOrientationInput());
      this.camera.attachControl(canvas, true);
    }

    // ILUMINACION
    const luz = new HemisphericLight(
      "luzGiroscopio",
      new Vector3(0, 1, 0),
      escena,
    );
    luz.intensity = 0.8;

    // ENTORNO
    const matSuelo = new StandardMaterial("matSuelo", escena);
    matSuelo.diffuseColor = new Color3(0.1, 0.5, 0.2);
    matSuelo.wireframe = true;

    const suelo = MeshBuilder.CreateGround(
      "sueloGiroscopio",
      { width: 100, height: 100 },
      escena,
    );
    suelo.material = matSuelo;

    // REFERENCIAS VISUALES
    const colores = [
      new Color3(1, 0, 0),
      new Color3(0, 1, 0),
      new Color3(0, 0, 1),
      new Color3(1, 1, 0),
    ];

    const posiciones = [
      new Vector3(10, 2, 0),
      new Vector3(-10, 2, 0),
      new Vector3(0, 2, 10),
      new Vector3(0, 2, -10),
    ];

    for (let i = 0; i < 4; i++) {
      const cubo = MeshBuilder.CreateBox(`cuboRef_${i}`, { size: 2 }, escena);
      cubo.position = posiciones[i];

      const matCubo = new StandardMaterial(`matCubo_${i}`, escena);
      matCubo.diffuseColor = colores[i];
      matCubo.emissiveColor = colores[i];
      cubo.material = matCubo;
    }
  }

  public onUpdate(): void {
    // LOGICA
  }
}
