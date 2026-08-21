<template>
  <div class="guide-mask">
    <div class="guide-card">
      <h3 class="guide-title">漫游操作指南</h3>
      <div class="guide-body">
        <template v-if="isMobile()">
          <div class="guide-row"><span class="g-ico">🕹</span><span>左摇杆：移动</span></div>
          <div class="guide-row"><span class="g-ico">🕹</span><span>右摇杆：环顾四周</span></div>
          <div class="guide-row"><span class="g-ico">👆</span><span>点击图标：触发事件</span></div>
          <div class="guide-row"><span class="g-ico">📱</span><span>建议横屏体验</span></div>
        </template>
        <template v-else>
          <div class="guide-row"><span class="g-ico">🖱</span><span>拖动鼠标：环顾四周</span></div>
          <div class="guide-row"><span class="g-ico">👆</span><span>点击地面：向前移动</span></div>
          <div class="guide-row"><span class="g-ico">🎯</span><span>点击图标：触发事件</span></div>
        </template>
      </div>
      <button class="guide-btn" @click="$emit('dismiss')">开始漫游</button>
    </div>
  </div>
</template>

<script setup>
import { isMobile } from '@/three/utils';
defineEmits(['dismiss']);
</script>

<style scoped>
.guide-mask {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.35);
  /* 遮罩不拦截事件，场景在背后仍可交互；仅卡片可点 */
  pointer-events: none;
}
.guide-card {
  pointer-events: auto;
  width: min(320px, 86vw);
  background: #fff;
  border-radius: 12px;
  padding: 22px 24px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.25);
  text-align: center;
}
.guide-title {
  margin: 0 0 14px;
  font-size: 17px;
  color: #1a1a1a;
}
.guide-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 18px;
}
.guide-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  color: #444;
  text-align: left;
}
.g-ico {
  width: 26px;
  text-align: center;
  font-size: 18px;
}
.guide-btn {
  width: 100%;
  padding: 10px 0;
  border: none;
  border-radius: 8px;
  background: #1a1a1a;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
}
.guide-btn:active {
  opacity: 0.85;
}
</style>
