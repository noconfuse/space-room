<template>
  <Teleport to="body">
    <transition name="dialog-fade">
      <div v-if="dialogState.visible" class="dialog-overlay" @click.self="onCancel">
        <div class="dialog" role="dialog" :aria-label="dialogState.title">
          <div v-if="dialogState.title" class="dialog-title">{{ dialogState.title }}</div>
          <div v-if="dialogState.type !== 'prompt'" class="dialog-message">
            {{ dialogState.message }}
          </div>
          <div v-else class="dialog-message">{{ dialogState.message }}</div>

          <input
            v-if="dialogState.type === 'prompt'"
            v-model="inputValue"
            class="dialog-input"
            :placeholder="dialogState.placeholder"
            @keyup.enter="onOk"
          />

          <div class="dialog-actions">
            <button
              v-if="dialogState.type !== 'alert'"
              class="dialog-btn"
              @click="onCancel"
            >
              {{ dialogState.cancelText }}
            </button>
            <button
              class="dialog-btn primary"
              :class="{ danger: dialogState.danger }"
              @click="onOk"
            >
              {{ dialogState.okText }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue';
import { dialogState, closeDialog } from '@/utils/dialog';

const inputValue = ref('');

// prompt 打开时同步默认值
watch(
  () => dialogState.visible,
  (v) => {
    if (v) inputValue.value = dialogState.value;
  }
);

const onOk = () => {
  if (dialogState.type === 'prompt') {
    closeDialog(inputValue.value);
  } else {
    closeDialog(true);
  }
};

const onCancel = () => {
  closeDialog(dialogState.type === 'prompt' ? null : false);
};
</script>

<style lang="scss" scoped>
.dialog-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(3, 6, 16, 0.6);
  backdrop-filter: blur(4px);
}

.dialog {
  width: 400px;
  max-width: calc(100vw - 48px);
  padding: 24px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: #0d1324;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55);
  color: #e6edf7;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.dialog-title {
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  margin-bottom: 12px;
}

.dialog-message {
  font-size: 14px;
  line-height: 1.65;
  color: rgba(230, 237, 247, 0.85);
  margin-bottom: 16px;
  white-space: pre-wrap;
  word-break: break-word;
}

.dialog-input {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  margin-bottom: 16px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(255, 255, 255, 0.06);
  color: #e6edf7;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s;

  &::placeholder {
    color: rgba(230, 237, 247, 0.3);
  }

  &:focus {
    border-color: rgba(34, 211, 238, 0.6);
  }
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.dialog-btn {
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: transparent;
  color: rgba(230, 237, 247, 0.8);
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    border-color: rgba(255, 255, 255, 0.3);
    color: #fff;
  }

  &.primary {
    background: linear-gradient(135deg, #22d3ee, #4948ff);
    border: none;
    color: #fff;
    font-weight: 500;

    &:hover {
      opacity: 0.88;
    }

    &.danger {
      background: linear-gradient(135deg, #f87171, #ef4444);

      &:hover {
        opacity: 0.88;
      }
    }
  }
}

.dialog-fade-enter-active,
.dialog-fade-leave-active {
  transition: opacity 0.18s;
}

.dialog-fade-enter-active .dialog,
.dialog-fade-leave-active .dialog {
  transition: transform 0.18s;
}

.dialog-fade-enter-from,
.dialog-fade-leave-to {
  opacity: 0;

  .dialog {
    transform: translateY(8px) scale(0.98);
  }
}
</style>
