<template>
  <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="visible" class="modal-overlay" @click.self="$emit('close')">
        <div class="modal">
          <div class="modal-title">{{ republished ? '发布已更新' : '发布成功' }}</div>
          <div class="modal-tip">
            {{ republished ? '作品已重新发布，分享链接保持不变' : '作品已发布，分享这个链接给任何人' }}
          </div>
          <div class="link-row">
            <input ref="linkInput" class="link-input" :value="fullUrl" readonly @focus="$event.target.select()" />
            <button class="btn primary" @click="copyLink">复制链接</button>
          </div>
          <div class="modal-actions">
            <a class="btn" :href="fullUrl" target="_blank" rel="noopener">打开预览</a>
            <button class="btn" @click="$emit('close')">完成</button>
          </div>
          <div class="modal-foot">修改后点「重新发布」即可更新作品，链接不变</div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed, ref } from 'vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  url: {
    type: String,
    default: ''
  },
  republished: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close']);
const linkInput = ref(null);

const fullUrl = computed(() => {
  const u = props.url || '';
  return u.startsWith('http') ? u : `${location.origin}${u}`;
});

const copyLink = async () => {
  try {
    await navigator.clipboard.writeText(fullUrl.value);
  } catch {
    // 降级：选中输入框内容由用户手动复制
    linkInput.value?.select();
  }
  emit('copied');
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

.link-row {
  display: flex;
  gap: 8px;
}

.link-input {
  flex: 1;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid #d8d8d6;
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
  color: #1a1a1a;
  background: #fafaf9;
  outline: none;

  &:focus {
    border-color: #1a1a1a;
  }
}

.modal-actions {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.modal-foot {
  margin-top: 12px;
  font-size: 12px;
  color: #999;
  text-align: center;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 20px;
  border-radius: 8px;
  border: 1px solid #d8d8d6;
  background: #fff;
  color: #1a1a1a;
  font-size: 13px;
  font-family: inherit;
  cursor: pointer;
  text-decoration: none;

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
