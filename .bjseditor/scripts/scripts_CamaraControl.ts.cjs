"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// D:/Repositorios-Github/JuegosInteractivos-Babylon/src/scripts/CamaraControl.ts
var CamaraControl_exports = {};
__export(CamaraControl_exports, {
  default: () => CamaraControl
});
module.exports = __toCommonJS(CamaraControl_exports);
var CamaraControl = class {
  constructor(camera) {
    this.camera = camera;
  }
  static {
    __name(this, "CamaraControl");
  }
  onStart() {
    const escena = this.camera.getScene();
    escena.activeCamera = this.camera;
    const objetivo = escena.getMeshByName("box");
    if (objetivo) {
      this.camera.lockedTarget = objetivo;
      this.camera.alpha = 1.5;
      this.camera.beta = 1.2;
      this.camera.radius = 15;
      this.camera.upperBetaLimit = 1.5;
      this.camera.lowerRadiusLimit = 4;
      this.camera.upperRadiusLimit = 50;
    }
    const canvas = this.camera.getEngine().getRenderingCanvas();
    if (canvas) {
      this.camera.attachControl(canvas, true);
    }
  }
};
