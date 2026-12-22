import * as THREE from 'three';

/** World positions that on-screen labels follow. */
class AnchorTable {
  readonly points = new Map<string, THREE.Vector3>();

  track(id: string, object: THREE.Object3D | null | undefined, x: number, y: number, z: number) {
    if (!object) return;
    let point = this.points.get(id);
    if (!point) {
      point = new THREE.Vector3();
      this.points.set(id, point);
    }
    object.updateWorldMatrix(true, false);
    point.set(x, y, z).applyMatrix4(object.matrixWorld);
  }
}

export const anchors = new AnchorTable();
