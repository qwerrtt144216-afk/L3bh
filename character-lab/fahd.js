import * as THREE from 'https://esm.sh/three@0.160.0';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

/**
 * Fahd character runtime.
 * The visible human mesh is intentionally loaded from a rigged GLB asset.
 * Do not replace it with primitive boxes/capsules: those are not the target art style.
 */
export class FahdCharacter {
  constructor(scene, {
    modelUrl = './assets/fahd.glb',
    position = new THREE.Vector3(0, 0, 0),
    scale = 1,
    onProgress = () => {},
    onError = () => {}
  } = {}) {
    this.scene = scene;
    this.modelUrl = modelUrl;
    this.position = position.clone();
    this.scale = scale;
    this.onProgress = onProgress;
    this.onError = onError;
    this.root = new THREE.Group();
    this.root.name = 'Fahd_Root';
    this.root.position.copy(position);
    this.root.scale.setScalar(scale);
    this.scene.add(this.root);
    this.mixer = null;
    this.actions = new Map();
    this.currentAction = null;
    this.head = null;
    this.neck = null;
    this.spine = null;
    this.lookTarget = new THREE.Object3D();
    this.lookTarget.position.set(0, 1.65, 2.5);
    this.scene.add(this.lookTarget);
    this.morphTargets = [];
    this.elapsed = 0;
    this.isLoaded = false;
    this.loader = new GLTFLoader();
  }

  async load() {
    try {
      const gltf = await new Promise((resolve, reject) => {
        this.loader.load(
          this.modelUrl,
          resolve,
          event => {
            const total = event.total || 0;
            this.onProgress(total ? event.loaded / total : null);
          },
          reject
        );
      });

      this.model = gltf.scene;
      this.model.name = 'Fahd_Human_Model';
      this.model.traverse(node => {
        if (node.isMesh) {
          node.castShadow = true;
          node.receiveShadow = true;
          if (node.material) {
            const materials = Array.isArray(node.material) ? node.material : [node.material];
            for (const material of materials) {
              if ('roughness' in material) material.roughness = Math.min(material.roughness ?? 0.8, 0.92);
              if ('envMapIntensity' in material) material.envMapIntensity = 0.8;
              material.needsUpdate = true;
            }
          }
          if (node.morphTargetDictionary && node.morphTargetInfluences) {
            this.morphTargets.push(node);
          }
        }
        if (node.isBone) this.bindBone(node);
      });

      this.root.add(this.model);
      this.mixer = new THREE.AnimationMixer(this.model);
      for (const clip of gltf.animations || []) {
        this.actions.set(clip.name.toLowerCase(), this.mixer.clipAction(clip));
      }
      this.isLoaded = true;
      this.playFirstAvailable(['idle', 'breathing', 'standing']);
      return this;
    } catch (error) {
      this.onError(error);
      throw error;
    }
  }

  bindBone(bone) {
    const name = bone.name.toLowerCase();
    if (!this.head && (name === 'head' || name.endsWith('head'))) this.head = bone;
    if (!this.neck && name.includes('neck')) this.neck = bone;
    if (!this.spine && (name.includes('spine') || name.includes('chest'))) this.spine = bone;
  }

  play(name, { fade = 0.22, loop = THREE.LoopRepeat } = {}) {
    if (!this.mixer) return false;
    const action = this.actions.get(name.toLowerCase());
    if (!action) return false;
    action.reset();
    action.setLoop(loop, loop === THREE.LoopOnce ? 1 : Infinity);
    action.clampWhenFinished = loop === THREE.LoopOnce;
    action.fadeIn(fade).play();
    if (this.currentAction && this.currentAction !== action) this.currentAction.fadeOut(fade);
    this.currentAction = action;
    return true;
  }

  playFirstAvailable(names) {
    for (const name of names) if (this.play(name)) return true;
    return false;
  }

  lookAt(target) {
    this.lookTarget.position.copy(target);
  }

  setExpression(name, weight = 1) {
    const key = name.toLowerCase();
    for (const mesh of this.morphTargets) {
      const dict = mesh.morphTargetDictionary;
      for (const [morphName, index] of Object.entries(dict)) {
        if (morphName.toLowerCase().includes(key)) {
          mesh.morphTargetInfluences[index] = THREE.MathUtils.clamp(weight, 0, 1);
        }
      }
    }
  }

  setSpeaking(amount = 0) {
    // Works with ARKit-style jawOpen or common viseme morph targets when present.
    const value = THREE.MathUtils.clamp(amount, 0, 1);
    for (const mesh of this.morphTargets) {
      const dict = mesh.morphTargetDictionary;
      const influences = mesh.morphTargetInfluences;
      for (const [name, index] of Object.entries(dict)) {
        const lower = name.toLowerCase();
        if (lower === 'jawopen' || lower === 'mouthopen' || lower === 'viseme_aa') {
          influences[index] = value;
        }
      }
    }
  }

  update(deltaSeconds) {
    const dt = Math.min(Math.max(deltaSeconds, 0), 0.05);
    this.elapsed += dt;
    if (this.mixer) this.mixer.update(dt);
    if (!this.isLoaded || !this.head) return;

    // Subtle head tracking; clamp angles to avoid unnatural neck twisting.
    const localTarget = this.head.parent.worldToLocal(this.lookTarget.position.clone());
    const desiredYaw = THREE.MathUtils.clamp(Math.atan2(localTarget.x, localTarget.z), -0.38, 0.38);
    const desiredPitch = THREE.MathUtils.clamp(-Math.atan2(localTarget.y, Math.hypot(localTarget.x, localTarget.z)), -0.2, 0.2);
    this.head.rotation.y = THREE.MathUtils.damp(this.head.rotation.y, desiredYaw, 4.5, dt);
    this.head.rotation.x = THREE.MathUtils.damp(this.head.rotation.x, desiredPitch, 3.5, dt);
  }

  dispose() {
    if (this.mixer) this.mixer.stopAllAction();
    this.scene.remove(this.root);
    this.scene.remove(this.lookTarget);
    this.root.traverse(node => {
      if (node.isMesh) {
        node.geometry?.dispose();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats?.forEach(material => material?.dispose());
      }
    });
  }
}
