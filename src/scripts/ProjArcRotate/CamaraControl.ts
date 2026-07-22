// Controlador de Camara Base
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { IScript } from "babylonjs-editor-tools";

export default class CamaraControl implements IScript {
  public constructor(public camera: ArcRotateCamera) {}

  public onStart(): void {
    const escena = this.camera.getScene();
    escena.activeCamera = this.camera;

    const objetivo = escena.getMeshByName("box") as Mesh;
    if (objetivo) {
      this.camera.setTarget(objetivo.getAbsolutePosition());
    }

    const canvas = this.camera.getEngine().getRenderingCanvas();
    if (canvas) {
      this.camera.attachControl(canvas, true);
    }
  }
}
