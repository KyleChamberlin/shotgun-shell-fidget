// SPDX-License-Identifier: MIT
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import type { Meshes } from './kit-maker.ts';

const SPACE_BETWEEN = 10;
const token = (name: string) => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(name));

export class Viewer {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(37, 1, 0.1, 20_000);
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  controls = new OrbitControls(this.camera, this.renderer.domElement);
  group = new THREE.Group();
  loader = new STLLoader();
  stale = false;
  host: HTMLElement;
  constructor(host: HTMLElement) {
    this.host = host;
    this.camera.up.set(0, 0, 1);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.replaceChildren(this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.addEventListener('change', () => this.invalidate());
    this.renderer.domElement.addEventListener('webglcontextrestored', () => this.invalidate());
    const sun = new THREE.DirectionalLight(0xffffff, 2.5);
    sun.position.set(2, -3, 5);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x777777, 2), sun, this.group);
    new ResizeObserver(([entry]) => {
      if (!entry?.contentRect.width || !entry.contentRect.height) return;
      const { width, height } = entry.contentRect;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
      this.invalidate();
    }).observe(host);
    this.renderer.setAnimationLoop(() => {
      this.controls.update();
      if (!this.stale) return;
      this.stale = false;
      this.renderer.render(this.scene, this.camera);
    });
  }
  invalidate() {
    this.stale = true;
  }
  clear() {
    for (const part of this.group.children)
      if (part instanceof THREE.Mesh) {
        part.geometry.dispose();
        part.material.dispose();
      }
    this.group.clear();
    this.invalidate();
  }
  show(meshes: Meshes) {
    this.clear();
    let left = 0;
    for (const bytes of meshes.values()) {
      const geometry = this.loader.parse(bytes.slice().buffer);
      geometry.computeBoundingBox();
      const { min, max } = geometry.boundingBox ?? new THREE.Box3();
      const part = new THREE.Mesh(
        geometry,
        new THREE.MeshStandardMaterial({ color: token('--part'), roughness: 0.75 }),
      );
      part.position.set(left - min.x, -(min.y + max.y) / 2, -min.z);
      left += max.x - min.x + SPACE_BETWEEN;
      this.group.add(part);
    }
    this.frame();
  }
  frame() {
    const { center, radius } = new THREE.Box3().setFromObject(this.group).getBoundingSphere(new THREE.Sphere()),
      distance =
        (radius / Math.sin((this.camera.fov * Math.PI) / 360)) *
        Math.max(1, this.host.clientHeight / this.host.clientWidth);
    this.controls.target.copy(center);
    this.camera.position.copy(center).add(new THREE.Vector3(0.5, -1.6, 1).normalize().multiplyScalar(distance));
    this.camera.far = distance * 10;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }
}
