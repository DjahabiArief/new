import * as T from 'three';

// Snapshot the actual staged actors once; the dialog uses the same face shown on the path.
export function portrait(
  renderer: T.WebGLRenderer,
  actor: T.Object3D,
  lookY: number,
  half: number,
  yaw: number,
) {
  const scene = new T.Scene();
  scene.background = new T.Color(0xdad4bd);
  const subject = actor.clone();
  subject.position.set(0, 0, 0);
  subject.rotation.set(0, yaw, 0);
  scene.add(subject);
  scene.add(new T.HemisphereLight(0xfff7ec, 0xc2b1ad, 1.6));
  const key = new T.DirectionalLight(0xffefe0, 1.6);
  key.position.set(-2, 3, 4);
  scene.add(key);
  const camera = new T.OrthographicCamera(-half, half, half, -half, 0.01, 8);
  camera.position.set(0, lookY + 0.13, 3);
  camera.lookAt(0, lookY, 0);
  renderer.setSize(192, 192, false);
  renderer.render(scene, camera);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 192;
  canvas.getContext('2d')!.drawImage(renderer.domElement, 0, 0, 192, 192);
  return canvas.toDataURL('image/png');
}
