<template>
  <div
    class="upload-area"
    :class="{ dragging, uploading }"
    role="button"
    tabindex="0"
    @click="pick"
    @keyup.enter="pick"
    @dragover.prevent="dragging = true"
    @dragleave.prevent="dragging = false"
    @drop.prevent="onDrop"
  >
    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      style="display: none"
      @change="onPick"
    />
    <!-- 上传中：实时进度 -->
    <div v-if="uploading" class="ua-progress">
      <div class="ua-progress-info">
        <span class="ua-progress-name">{{ fileName }}</span>
        <span class="ua-progress-pct">{{ percentText }}</span>
      </div>
      <div class="ua-progress-track">
        <div
          class="ua-progress-bar"
          :class="{ indeterminate: progress === 0 }"
          :style="{ width: (progress || 0) + '%' }"
        ></div>
      </div>
    </div>
    <template v-else>
      <div class="ua-icon">↥</div>
      <div class="ua-title">{{ title }}</div>
      <div class="ua-sub">{{ tip }}</div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { dialog } from '@/utils/dialog';
import { ACCEPT, SUPPORT_TIP, validateModelFile, uploadModelFile } from '@/utils/modelUpload';

defineProps({
  title: {
    type: String,
    default: '拖拽模型文件到此处，或点击选择'
  },
  tip: {
    type: String,
    default: SUPPORT_TIP
  }
});

const emit = defineEmits(['uploaded']);

const fileInput = ref(null);
const dragging = ref(false);
const uploading = ref(false);
const progress = ref(0);
const fileName = ref('');
const accept = ACCEPT;

const percentText = computed(() =>
  progress.value === 0 ? '准备中…' : `${progress.value}%`
);

const pick = () => {
  if (!uploading.value) fileInput.value?.click();
};

const onPick = (e) => {
  const file = e.target.files?.[0];
  if (file) handleFile(file);
  e.target.value = '';
};

const onDrop = (e) => {
  dragging.value = false;
  if (uploading.value) return;
  const file = e.dataTransfer?.files?.[0];
  if (file) handleFile(file);
};

const handleFile = async (file) => {
  if (uploading.value) return;
  const err = validateModelFile(file);
  if (err) {
    dialog.alert(err, { title: '模型文件不支持' });
    return;
  }
  uploading.value = true;
  progress.value = 0;
  fileName.value = file.name;
  try {
    const meta = await uploadModelFile(file, (p) => {
      progress.value = p.percent;
    });
    emit('uploaded', meta);
  } catch (e) {
    dialog.alert(e.message || '模型文件处理失败', { title: '上传失败' });
  } finally {
    uploading.value = false;
  }
};
</script>

<style lang="scss" scoped>
.upload-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 32px;
  border: 2px dashed #c8c8c6;
  border-radius: 12px;
  background: #fafaf9;
  cursor: pointer;
  outline: none;
  transition: all 0.15s;
  text-align: center;

  &:hover,
  &:focus-visible,
  &.dragging {
    border-color: #1a1a1a;
    background: #f0f0ee;
  }
}

.ua-icon {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: #1a1a1a;
  color: #fff;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.ua-title {
  font-size: 15px;
  color: #1a1a1a;
}

.ua-sub {
  margin-top: 8px;
  font-size: 12px;
  color: #999;
}

.uploading {
  cursor: default;
}

.ua-progress {
  width: 100%;
  text-align: left;
}

.ua-progress-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.ua-progress-name {
  font-size: 13px;
  color: #1a1a1a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ua-progress-pct {
  flex: none;
  font-size: 13px;
  color: #1a1a1a;
  font-variant-numeric: tabular-nums;
}

.ua-progress-track {
  height: 6px;
  border-radius: 3px;
  background: #e8e8e6;
  overflow: hidden;
}

.ua-progress-bar {
  height: 100%;
  border-radius: 3px;
  background: #1a1a1a;
  transition: width 0.2s ease;

  // 未知进度（如等待服务器处理）时用流动动画表示“进行中”
  &.indeterminate {
    width: 40% !important;
    animation: ua-slide 1.2s ease-in-out infinite;
  }
}

@keyframes ua-slide {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(250%); }
}
</style>
