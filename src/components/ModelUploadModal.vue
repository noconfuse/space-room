<template>
  <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
        <div class="modal">
          <!-- 第一步：确认更换（清空配置警告） -->
          <template v-if="step === 'confirm'">
            <div class="modal-title">更换模型</div>
            <div class="modal-tip">更换后将清空该场景的事件、地面节点、初始视角等配置，是否继续？</div>
            <div class="modal-actions">
              <button class="btn" @click="$emit('close')">取消</button>
              <button class="btn primary danger" @click="step = 'upload'">确认更换</button>
            </div>
          </template>

          <!-- 第二步：上传新模型 -->
          <template v-else>
            <div class="modal-title">更换模型</div>
            <div class="modal-tip">选择新的模型文件，上传成功后自动应用</div>
            <ModelUploadArea @uploaded="onUploaded" />
            <div class="modal-actions">
              <button class="btn" @click="step = 'confirm'">返回</button>
            </div>
          </template>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue';
import ModelUploadArea from './ModelUploadArea.vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'uploaded']);

// 每次打开弹窗都从「确认」步骤开始
const step = ref('confirm');
watch(
  () => props.visible,
  (v) => {
    if (v) step.value = 'confirm';
  }
);

const onUploaded = (meta) => {
  emit('uploaded', meta);
  emit('close');
};
</script>

<style lang="scss" scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(3, 6, 16, 0.6);
  backdrop-filter: blur(4px);
}

.modal {
  width: 520px;
  max-width: calc(100vw - 48px);
  padding: 24px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.35);
  color: #1a1a1a;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 6px;
}

.modal-tip {
  font-size: 12px;
  color: #999;
  margin-bottom: 16px;
}

.modal-actions {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn {
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid #d8d8d6;
  background: #fff;
  color: #1a1a1a;
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;

  &:hover {
    border-color: #1a1a1a;
  }

  &.primary {
    background: #1a1a1a;
    border-color: #1a1a1a;
    color: #fff;

    &:hover {
      background: #333;
    }

    &.danger {
      background: #d93026;
      border-color: #d93026;

      &:hover {
        background: #c12a20;
      }
    }
  }
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.18s;
}

.modal-fade-enter-active .modal,
.modal-fade-leave-active .modal {
  transition: transform 0.18s;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;

  .modal {
    transform: translateY(8px) scale(0.98);
  }
}
</style>
