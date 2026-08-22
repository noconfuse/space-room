<template>
  <Teleport to="body">
    <transition name="modal-fade">
      <div v-if="visible" class="modal-overlay" @click.self="onOverlayClick">
        <div class="modal">
          <div class="modal-title">项目设置</div>
          <div class="modal-tip">调整项目的名称与描述，保存后立即生效。</div>

          <div class="field">
            <label class="field-label">项目名称</label>
            <input
              class="field-input"
              v-model.trim="formName"
              type="text"
              maxlength="60"
              placeholder="请输入项目名称"
              @keyup.enter="handleSave"
            />
          </div>

          <div class="field">
            <label class="field-label">项目描述</label>
            <textarea
              class="field-textarea"
              v-model="desc"
              rows="4"
              maxlength="200"
              placeholder="简要描述这个项目，例如用途、体验方式等（可选）"
            ></textarea>
            <div class="field-count">{{ desc.length }}/200</div>
          </div>

          <!-- 内置展示（仅管理员）：控制项目是否进入首页公开展示 -->
          <div v-if="isAdmin" class="featured-block">
            <div class="featured-info">
              <div class="featured-title">内置展示</div>
              <div class="featured-tip">开启后项目将进入首页，所有访客都可以预览</div>
            </div>
            <button
              class="featured-btn"
              :class="{ 'is-on': isFeatured }"
              :disabled="featuredSaving"
              @click="$emit('toggle-featured')"
            >
              {{ featuredSaving ? '处理中…' : isFeatured ? '已开启' : '未开启' }}
            </button>
          </div>

          <div class="modal-actions">
            <button class="btn" @click="$emit('close')">取消</button>
            <button class="btn primary" :disabled="saving" @click="handleSave">
              {{ saving ? '保存中…' : '保存' }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  name: {
    type: String,
    default: ''
  },
  desc: {
    type: String,
    default: ''
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  saving: {
    type: Boolean,
    default: false
  },
  featuredSaving: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['close', 'save', 'toggle-featured']);

const formName = ref('');
const desc = ref('');

// 每次打开时用当前项目数据初始化表单
watch(
  () => props.visible,
  (v) => {
    if (v) {
      formName.value = props.name || '';
      desc.value = props.desc || '';
    }
  }
);

const handleSave = () => {
  const name = formName.value.trim();
  if (!name) return;
  emit('save', { name, desc: desc.value.trim() });
};

const onOverlayClick = () => {
  if (!props.saving) emit('close');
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
  width: 460px;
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
  margin-bottom: 18px;
}

.field {
  margin-bottom: 16px;
}

.field-label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #333;
  margin-bottom: 6px;
}

.field-input {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #d8d8d6;
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
  color: #1a1a1a;
  background: #fff;
  outline: none;

  &:focus {
    border-color: #1a1a1a;
  }
}

.field-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 1px solid #d8d8d6;
  border-radius: 8px;
  font-size: 13px;
  font-family: inherit;
  color: #1a1a1a;
  background: #fff;
  outline: none;
  resize: vertical;

  &:focus {
    border-color: #1a1a1a;
  }
}

.field-count {
  margin-top: 4px;
  text-align: right;
  font-size: 11px;
  color: #b0b0ae;
}

.featured-block {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e8e8e6;
  border-radius: 8px;
  background: #fafaf9;
  margin-bottom: 4px;
}

.featured-title {
  font-size: 13px;
  font-weight: 500;
  color: #1a1a1a;
}

.featured-tip {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}

.featured-btn {
  flex-shrink: 0;
  padding: 6px 14px;
  border-radius: 6px;
  border: 1px solid #d8d8d6;
  background: #fff;
  color: #666;
  font-size: 12px;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;

  &.is-on {
    background: #dcfce7;
    border-color: #86efac;
    color: #166534;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
}

.modal-actions {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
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

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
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
