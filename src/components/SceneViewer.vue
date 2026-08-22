<template>
  <div ref="container" class="scene-viewer">
    <slot />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, provide } from 'vue';
import { EventBus } from '@/utils/bus';
import SceneEngine from '@/three/SceneEngine';

const props = defineProps({
  mode: {
    type: String,
    default: 'preview', // 'preview' | 'editor'
    validator: (v) => ['preview', 'editor'].includes(v)
  }
});

const emit = defineEmits([
  'ready',
  'select',
  'pick-camera',
  'load-progress',
  'add-event-picked',
  'confirm-event',
  'model-added',
  'config-applied',
  'error'
]);

const container = ref(null);
const bus = new EventBus();
const pendingEventRef = ref(null);

// 提供给子组件使用
provide('sceneBus', bus);

let engine = null;

onMounted(() => {
  engine = new SceneEngine(container.value, {
    mode: props.mode,
    bus
  });

  // 把 pendingEvent 桥接到响应式 ref，让 EventEditor 能直接渲染
  bus.pendingEvent = pendingEventRef;

  // 暴露给 EventEditor 的桥接 API：调用引擎方法，并自动同步 pendingEventRef
  bus.updatePendingEvent = (patch) => {
    engine.updatePendingEvent(patch);
    pendingEventRef.value = engine._pendingEvent
      ? { ...engine._pendingEvent }
      : null;
  };
  bus.confirmPendingEvent = () => {
    engine.confirmPendingEvent();
    pendingEventRef.value = null;
  };
  bus.cancelPendingEvent = () => {
    engine.cancelPendingEvent();
    pendingEventRef.value = null;
  };
  // 供 EventEditor 读取模型尺寸（按模型动态调整音频覆盖范围上限）
  bus.getModelSize = () => engine?.getModelSize?.() || 0;

  bus.on('select-node', (name) => emit('select', name));
  bus.on('event-icon-click', (key) => emit('event-icon-click', key));
  bus.on('pick-camera', (data) => emit('pick-camera', data));
  bus.on('onLoadProgress', (data) => emit('load-progress', data));
  bus.on('onModelAdded', (nodes) => emit('model-added', nodes));
  bus.on('onConfigApplied', (config) => emit('config-applied', config));
  bus.on('onError', (err) => emit('error', err));
  bus.on('add-event-picked', (data) => {
    pendingEventRef.value = data;
    emit('add-event-picked', data);
  });
  bus.on('confirm-event', (data) => emit('confirm-event', data));

  emit('ready', engine);
  engine.start();
});

onUnmounted(() => {
  if (engine) {
    engine.dispose();
    engine = null;
  }
});

defineExpose({
  getEngine: () => engine,
  getBus: () => bus,
  setSceneConfig: (config) => engine?.setSceneConfig(config),
  updateLive: (config) => engine?.updateLive(config),
  setPickType: (type) => engine?.setPickType(type),
  enterAddEventMode: (kind) => engine?.enterAddEventMode(kind),
  loadEventForEdit: (key, fallbackEvent) => engine?.loadEventForEdit(key, fallbackEvent),
  resetView: () => engine?.resetView?.(),
  rePickTarget: (kind) => engine?.rePickTarget(kind),
  refreshEditorEventIcons: (list) => engine?.refreshEditorEventIcons(list),
  updatePendingEvent: (patch) => engine?.updatePendingEvent(patch),
  confirmPendingEvent: () => engine?.confirmPendingEvent(),
  cancelPendingEvent: () => engine?.cancelPendingEvent(),
  setControllerEnable: (b) => engine?.setControllerEnable(b),
  getTriggerObject: (name) => engine?.getTriggerObject(name),
  getModelSize: () => engine?.getModelSize?.() || 0,
  pickNode: (x, y) => engine?.pickNodeByScreenPoint(x, y),
  focusObjectForModal: (obj) => engine?.focusObjectForModal(obj),
  prepareQuestionList: (obj, rect) => engine?.prepareQuestionList(obj, rect),
  getObjectScreenPos: (obj) => engine?.getObjectScreenPos(obj),
  restoreCamera: () => engine?.restoreCamera(),
  // 音频解锁入口：用户首次交互时由 preview 调用，解除浏览器的 autoplay 限制
  unlockAudio: () => engine?.unlockAudio?.(),
  playAudioEvent: (key) => engine?.playAudioEvent?.(key),
  stopAudioEvent: (key) => engine?.stopAudioEvent?.(key),
  setJoystick: (kind, x, y) => engine?.controls?.setJoystick?.(kind, x, y)
});
</script>

<style lang="scss" scoped>
.scene-viewer {
  width: 100%;
  height: 100%;
  position: relative;
  background: #000;
  overflow: hidden;
}
</style>