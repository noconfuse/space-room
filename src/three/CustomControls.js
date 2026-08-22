import * as THREE from 'three';
import * as TWEEN from '@tweenjs/tween.js';
import { isMobile } from './utils';

/**
 * 自定义第一人称控制器
 * 支持 PC 鼠标和移动端触摸
 */
export default class CustomControls {
  camera;
  scene;
  renderer;
  raycaster;
  startPoint = new THREE.Vector2();
  isPressDown = false;
  startEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  pointerSpeed = 1.0;
  maxPolarAngle = Math.PI / 8;
  minPolarAngle = -Math.PI / 14;
  _enabled = true;
  onMove = () => {};
  moveTween;
  // 虚拟摇杆状态：move=移动，look=环顾
  _joystick = { move: { x: 0, y: 0 }, look: { x: 0, y: 0 } };
  moveSpeed = 1.5;
  groundBox;

  constructor(camera, renderer, scene, ground, onMove) {
    this.camera = camera;
    this.scene = scene;
    this.renderer = renderer;
    this.ground = ground;
    this.onMove = onMove;
    this.raycaster = new THREE.Raycaster();
    this.eyeHeight = 1.7;
    this.groundBox = new THREE.Box3().setFromObject(ground);
    this.initEvents();
  }

  setEyeHeight(h) {
    this.eyeHeight = h;
  }

  /** 设置摇杆移动速度（按模型尺寸缩放） */
  setMoveSpeed(s) {
    this.moveSpeed = s;
  }

  /** 接收虚拟摇杆输入：kind = 'move' | 'look'，x/y 归一化 -1..1 */
  setJoystick(kind, x, y) {
    if (!this._joystick[kind]) return;
    this._joystick[kind].x = x;
    this._joystick[kind].y = y;
  }

  /**
   * 每帧更新：根据摇杆输入移动 / 环顾。
   * 由 SceneEngine 在动画循环中调用。
   */
  update(delta) {
    if (!this._enabled) return;
    const dt = Math.min(delta || 0.016, 0.05);
    const { move, look } = this._joystick;

    // 右摇杆：环顾（yaw/pitch）
    if (look.x || look.y) {
      const euler = new THREE.Euler(0, 0, 0, 'YXZ');
      euler.setFromQuaternion(this.camera.quaternion);
      euler.y -= look.x * 1.6 * dt;
      euler.x -= look.y * 1.6 * dt;
      euler.x = Math.max(this.minPolarAngle, Math.min(this.maxPolarAngle, euler.x));
      this.camera.quaternion.setFromEuler(euler);
    }

    // 左摇杆：移动（前进/后退 + 左右平移）
    if (move.x || move.y) {
      const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
      forward.y = 0;
      forward.normalize();
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion);
      right.y = 0;
      right.normalize();
      const dir = new THREE.Vector3()
        .addScaledVector(forward, -move.y)
        .addScaledVector(right, move.x);
      if (dir.lengthSq() > 0) dir.normalize();
      this.camera.position.addScaledVector(dir, this.moveSpeed * dt);

      // 钳制在漫游表面范围内
      if (this.groundBox) {
        this.camera.position.x = Math.max(
          this.groundBox.min.x,
          Math.min(this.groundBox.max.x, this.camera.position.x)
        );
        this.camera.position.z = Math.max(
          this.groundBox.min.z,
          Math.min(this.groundBox.max.z, this.camera.position.z)
        );
      }

      // 沿地面贴合：向下射线求地面高度，保持人眼高度
      this.raycaster.set(this.camera.position, new THREE.Vector3(0, -1, 0));
      const hits = this.raycaster.intersectObject(this.ground, true);
      if (hits.length) {
        this.camera.position.y = hits[0].point.y + this.eyeHeight;
      }
      this.onMove();
    }
  }

  set enabled(b) {
    this._enabled = b;
    if (this._enabled) {
      this.initEvents();
    } else {
      this.removeEvents();
    }
  }

  get enabled() {
    return this._enabled;
  }

  initEvents() {
    if (isMobile()) {
      this.renderer.domElement.addEventListener('touchstart', this.onTouchStart);
      this.renderer.domElement.addEventListener('touchmove', this.onTouchMove);
      this.renderer.domElement.addEventListener('touchend', this.onTouchEnd);
    } else {
      this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
      this.renderer.domElement.addEventListener('mousemove', this.onMouseMove);
      this.renderer.domElement.addEventListener('mouseup', this.onMouseUp);
    }
  }

  removeEvents() {
    if (isMobile()) {
      this.renderer.domElement.removeEventListener('touchstart', this.onTouchStart);
      this.renderer.domElement.removeEventListener('touchmove', this.onTouchMove);
      this.renderer.domElement.removeEventListener('touchend', this.onTouchEnd);
    } else {
      this.renderer.domElement.removeEventListener('mousedown', this.onMouseDown);
      this.renderer.domElement.removeEventListener('mousemove', this.onMouseMove);
      this.renderer.domElement.removeEventListener('mouseup', this.onMouseUp);
    }
  }

  onTouchStart = (e) => {
    e.preventDefault();
    this.moveTween && this.moveTween.stop();
    if (e.touches.length === 1) {
      this.isPressDown = true;
      this.startEuler.setFromQuaternion(this.camera.quaternion);
      this.startPoint.x = e.touches[0].clientX;
      this.startPoint.y = e.touches[0].clientY;
    }
  };

  onTouchMove = (e) => {
    e.preventDefault();
    if (!this.isPressDown) return;
    const offsetX = e.touches[0].clientX - this.startPoint.x;
    const offsetY = e.touches[0].clientY - this.startPoint.y;
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.y = this.startEuler.y + offsetX * 0.002 * this.pointerSpeed;
    euler.x = this.startEuler.x + offsetY * 0.002 * this.pointerSpeed;
    euler.z = this.startEuler.z;
    if (euler.x < this.minPolarAngle) euler.x = this.minPolarAngle;
    if (euler.x > this.maxPolarAngle) euler.x = this.maxPolarAngle;
    this.camera.quaternion.setFromEuler(euler);
  };

  onTouchEnd = (e) => {
    e.preventDefault();
    this.isPressDown = false;
    const x = e.changedTouches[0].clientX;
    const y = e.changedTouches[0].clientY;
    const distanceX = this.startPoint.x - x;
    const distanceY = this.startPoint.y - y;
    if (Math.floor(distanceX) === 0 && Math.floor(distanceY) === 0) {
      this.move({ x, y });
      // 触摸 handler 里 preventDefault 会抑制浏览器合成的 click 事件，
      // 导致移动端点击事件节点（弹窗/跳转/问答/音频）无法触发。
      // 这里手动派发一次 click，复用上层 handleClick 逻辑。
      this.dispatchTapClick(x, y);
    }
  };

  /** 派发合成 click，让上层监听 window.click 的逻辑（事件触发）在移动端也能执行 */
  dispatchTapClick(x, y) {
    const el = this.renderer.domElement;
    if (!el) return;
    el.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: x,
        clientY: y
      })
    );
  }

  onMouseDown = (e) => {
    e.preventDefault();
    this.moveTween && this.moveTween.stop();
    if (e.which === 1) {
      this.isPressDown = true;
      this.startEuler.setFromQuaternion(this.camera.quaternion);
      this.startPoint.x = e.clientX;
      this.startPoint.y = e.clientY;
    }
  };

  onMouseMove = (e) => {
    if (!this.isPressDown) return;
    const offsetX = e.clientX - this.startPoint.x;
    const offsetY = e.clientY - this.startPoint.y;
    const euler = new THREE.Euler(0, 0, 0, 'YXZ');
    euler.y = this.startEuler.y + offsetX * 0.002 * this.pointerSpeed;
    euler.x = this.startEuler.x + offsetY * 0.002 * this.pointerSpeed;
    euler.z = this.startEuler.z;
    if (euler.x < this.minPolarAngle) euler.x = this.minPolarAngle;
    if (euler.x > this.maxPolarAngle) euler.x = this.maxPolarAngle;
    this.camera.quaternion.setFromEuler(euler);
  };

  onMouseUp = (e) => {
    e.preventDefault();
    if (e.which === 1) {
      this.isPressDown = false;
      const x = e.clientX;
      const y = e.clientY;
      if (this.startPoint.x === x && this.startPoint.y === y) {
        this.move({ x, y });
      }
    }
  };

  /**
   * 点击地面移动相机
   * 沿世界 Y 抬升人眼高度，与拾取初始视角保持一致
   */
  move(point) {
    const mouse = new THREE.Vector2();
    mouse.x = (point.x / this.renderer.domElement.offsetWidth) * 2 - 1;
    mouse.y = -(point.y / this.renderer.domElement.offsetHeight) * 2 + 1;
    this.raycaster.setFromCamera(mouse, this.camera);
    const boxIntersects = this.raycaster.intersectObject(this.ground, true);
    if (boxIntersects.length > 0) {
      const clickPoint = boxIntersects[0].point;
      const position = {
        x: clickPoint.x,
        y: this.eyeHeight + clickPoint.y,
        z: clickPoint.z
      };
      this.moveTween = new TWEEN.Tween(this.camera.position).to(position, 1000);
      this.moveTween.onUpdate(() => this.onMove());
      this.moveTween.start();
    }
  }
}