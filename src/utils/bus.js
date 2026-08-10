/**
 * 极简 EventBus，用于 SceneEngine 与 Vue 组件之间通信
 */
export class EventBus {
  constructor() {
    this._listeners = new Map();
  }

  on(event, handler) {
    if (!this._listeners.has(event)) this._listeners.set(event, []);
    this._listeners.get(event).push(handler);
    return () => this.off(event, handler);
  }

  off(event, handler) {
    const list = this._listeners.get(event);
    if (!list) return;
    const idx = list.indexOf(handler);
    if (idx >= 0) list.splice(idx, 1);
  }

  emit(event, ...args) {
    const list = this._listeners.get(event);
    if (!list) return;
    list.forEach((h) => h(...args));
  }
}