import * as THREE from "three";

import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/addons/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

import "./style.css";

const THREE_LIB_PATH = "/three_lib";

async function main() {
  // setup
  const rendererWidth = window.innerWidth - 50;
  const rendererHeight = window.innerHeight - 50;
  const container = document.querySelector("#app")!;
  const MANAGER = new THREE.LoadingManager();

  const DRACO_LOADER = new DRACOLoader(MANAGER).setDecoderPath(
    THREE_LIB_PATH + "/draco/gltf/",
  );
  const KTX2_LOADER = new KTX2Loader(MANAGER).setTranscoderPath(
    THREE_LIB_PATH + "/basis/",
  );

  const camera = new THREE.PerspectiveCamera(
    75,
    rendererWidth / rendererHeight,
    0.1,
    2000,
  );
  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer();

  // load model
  const loader = new GLTFLoader()
    .setCrossOrigin("anonymous")
    .setDRACOLoader(DRACO_LOADER)
    .setKTX2Loader(KTX2_LOADER.detectSupport(renderer))
    .setMeshoptDecoder(MeshoptDecoder);

  const model = await loader.loadAsync("/models/apollo_11/scene.gltf", (ev) => {
    console.log(ev.loaded);
  });
  scene.add(model.scene);

  // add light
  const color = 0xffffff;
  const intensity = 2;
  const light = new THREE.AmbientLight(color, intensity);
  scene.add(light);

  renderer.setSize(rendererWidth, rendererHeight);
  camera.position.z = 5;
  container.appendChild(renderer.domElement);
  // scene.background = new THREE.Color(0, 0, 0);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0);
  const box = new THREE.Box3().setFromObject(model.scene);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  model.scene.position.sub(center);

  const maxDimension = Math.max(size.x, size.y, size.z);
  camera.position.set(0, 0, maxDimension * 1.5);
  controls.target.set(0, 0, 0);
  controls.update();

  function animate(_time: number) {
    controls.update();
    renderer.render(scene, camera);
  }

  renderer.setAnimationLoop(animate);
}

main().catch(console.error);
