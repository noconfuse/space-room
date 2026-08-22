import * as THREE from 'three';

const textureLoader = new THREE.TextureLoader();

/**
 * 计算物体离相机最近的面中心点
 */
function getClosestFaceCenter(camera, obj) {
  const objBox = new THREE.Box3().setFromObject(obj);
  const objBoxCenter = objBox.getCenter(new THREE.Vector3());
  const raycaster = new THREE.Raycaster();

  const cameraPosition = camera.position;
  const direction = new THREE.Vector3()
    .subVectors(objBoxCenter, cameraPosition)
    .normalize();
  raycaster.set(cameraPosition, direction);
  const intersects = raycaster.intersectObject(obj, true);
  if (intersects.length > 0) {
    return intersects[0].point.add(direction.multiplyScalar(-1));
  } else {
    return new THREE.Vector3(objBoxCenter.x, objBox.max.y, objBoxCenter.z);
  }
}

/**
 * 交互精灵管理器
 * 用于在 3D 场景中显示图标并保持朝向相机
 */
export default class InteractSprite {
  static stickSprites = [];
  static stickObjects = new WeakMap();
  static camera;
  // 聚焦动画期间冻结 icon 的世界位置（贴节点 icon 每帧会按最近面重算，旋转时会导致漂移）
  static freezeStick = false;

  static setCamera(camera) {
    InteractSprite.camera = camera;
  }

  static create(imageUrl, userData) {
    const texture = textureLoader.load(imageUrl);
    // UI 贴图：声明 sRGB 解码，输出走一致的编码；关闭色调映射，
    // 避免 ACES 将 icon 颜色压缩变灰，与 CSS 弹窗产生色差
    texture.encoding = THREE.sRGBEncoding;
    // 后渲染：禁用深度测试 + 高 renderOrder，保证 sprite 始终绘制在最前，
    // 不会被建筑/墙体遮挡，也无需随目标尺寸微调位置
    const spriteMaterial = new THREE.SpriteMaterial({
      map: texture,
      depthTest: false,
      depthWrite: false,
      toneMapped: false
    });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.renderOrder = 999;
    sprite.userData = userData;
    return sprite;
  }

  static stickToObject(sprite, objectOrPoint) {
    InteractSprite.stickObjects.set(sprite, objectOrPoint);
    if (!InteractSprite.stickSprites.includes(sprite)) {
      InteractSprite.stickSprites.push(sprite);
    }
  }

  /** 解除绑定：从跟随/缩放列表中移除（用于相机标记等可清理的 icon） */
  static unstick(sprite) {
    const idx = InteractSprite.stickSprites.indexOf(sprite);
    if (idx >= 0) InteractSprite.stickSprites.splice(idx, 1);
    InteractSprite.stickObjects.delete(sprite);
  }

  static updateStick() {
    InteractSprite.stickSprites.forEach((sprite) => {
      if (!InteractSprite.freezeStick) {
        const target = InteractSprite.stickObjects.get(sprite);
        if (target instanceof THREE.Vector3) {
          sprite.position.copy(target);
        } else if (target) {
          const nearestPointer = getClosestFaceCenter(InteractSprite.camera, target);
          if (nearestPointer) sprite.position.copy(nearestPointer);
        }
      }
      const cameraPosition = InteractSprite.camera.getWorldPosition(new THREE.Vector3());
      const spritePosition = sprite.getWorldPosition(new THREE.Vector3());
      const distance = spritePosition.distanceTo(cameraPosition);
      sprite.scale.set(distance / 20, distance / 20, distance / 20);
      sprite.lookAt(InteractSprite.camera.position);
    });
  }

  static updateScale() {
    InteractSprite.stickSprites.forEach((sprite) => {
      const cameraPosition = InteractSprite.camera.getWorldPosition(new THREE.Vector3());
      const spritePosition = sprite.getWorldPosition(new THREE.Vector3());
      const distance = spritePosition.distanceTo(cameraPosition);
      sprite.scale.set(distance / 20, distance / 20, distance / 20);
      sprite.lookAt(InteractSprite.camera.position);
    });
  }

  static clear() {
    InteractSprite.stickObjects = new Map();
    InteractSprite.stickSprites = [];
    InteractSprite.freezeStick = false;
  }
}