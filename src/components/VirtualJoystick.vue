<template>
  <div v-if="isMobile()" class="vjoy" :class="{ disabled: !enabled }">
    <div
      class="vjoy-stick vjoy-left"
      @touchstart.prevent="start('move', $event)"
      @touchmove.prevent="move('move', $event)"
      @touchend.prevent="end('move', $event)"
      @touchcancel.prevent="end('move', $event)"
    >
      <div class="vjoy-base"></div>
      <div class="vjoy-knob" :style="knobStyle('move')"></div>
    </div>
    <div
      class="vjoy-stick vjoy-right"
      @touchstart.prevent="start('look', $event)"
      @touchmove.prevent="move('look', $event)"
      @touchend.prevent="end('look', $event)"
      @touchcancel.prevent="end('look', $event)"
    >
      <div class="vjoy-base"></div>
      <div class="vjoy-knob" :style="knobStyle('look')"></div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import { isMobile } from '@/three/utils';

const props = defineProps({
  enabled: { type: Boolean, default: true }
});
const emit = defineEmits(['move', 'look']);

// 摇杆圆钮最大行程（px），与底座/圆钮尺寸匹配
const RADIUS = 42;

const sticks = reactive({
  move: { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 },
  look: { active: false, id: null, sx: 0, sy: 0, dx: 0, dy: 0 }
});

const start = (which, e) => {
  if (!props.enabled) return;
  // 不能用 e.touches[0]：双指同时操作时，touches 按插入顺序排列，touches[0]
  // 永远是最先按下（另一侧摇杆）的手指，导致两侧摇杆抢同一根手指、只有先按的生效。
  // changedTouches[0] 才是本次落在这根摇杆上的那一根手指。
  const t = e.changedTouches[0];
  const s = sticks[which];
  s.active = true;
  s.id = t.identifier;
  s.sx = t.clientX;
  s.sy = t.clientY;
  s.dx = 0;
  s.dy = 0;
  emitMove(which);
};

const move = (which, e) => {
  const s = sticks[which];
  if (!s.active) return;
  const t = Array.from(e.touches).find((t) => t.identifier === s.id);
  if (!t) return;
  let dx = t.clientX - s.sx;
  let dy = t.clientY - s.sy;
  const len = Math.hypot(dx, dy);
  if (len > RADIUS) {
    dx = (dx / len) * RADIUS;
    dy = (dy / len) * RADIUS;
  }
  s.dx = dx;
  s.dy = dy;
  emitMove(which);
};

const end = (which) => {
  const s = sticks[which];
  s.active = false;
  s.dx = 0;
  s.dy = 0;
  emitMove(which);
};

const emitMove = (which) => {
  const s = sticks[which];
  // 归一化到 -1..1：y 向上为负（屏幕坐标），x 向右为正
  emit(which, { x: s.dx / RADIUS, y: s.dy / RADIUS });
};

const knobStyle = (which) => {
  const s = sticks[which];
  return {
    transform: `translate(calc(-50% + ${s.dx}px), calc(-50% + ${s.dy}px))`
  };
};
</script>

<style scoped>
.vjoy {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 20;
}
.vjoy.disabled {
  display: none;
}
.vjoy-stick {
  position: absolute;
  bottom: 30px;
  width: 140px;
  height: 140px;
  pointer-events: auto;
  touch-action: none;
}
.vjoy-left { left: 24px; }
.vjoy-right { right: 24px; }
.vjoy-base {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.12);
  border: 2px solid rgba(255, 255, 255, 0.35);
}
.vjoy-knob {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  border: 2px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}
</style>
