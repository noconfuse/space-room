<template>
  <div
    class="upload-area"
    :class="{ dragging }"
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
    <div class="ua-icon">↥</div>
    <div class="ua-title">{{ title }}</div>
    <div class="ua-sub">{{ tip }}</div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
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
const accept = ACCEPT;

const pick = () => fileInput.value?.click();

const onPick = (e) => {
  const file = e.target.files?.[0];
  if (file) handleFile(file);
  e.target.value = '';
};

const onDrop = (e) => {
  dragging.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) handleFile(file);
};

const handleFile = async (file) => {
  const err = validateModelFile(file);
  if (err) {
    dialog.alert(err, { title: '模型文件不支持' });
    return;
  }
  try {
    const meta = await uploadModelFile(file);
    emit('uploaded', meta);
  } catch (e) {
    dialog.alert(e.message || '模型文件处理失败', { title: '上传失败' });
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
</style>
