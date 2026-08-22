<template>
  <div class="scene-attr">
    <div class="head">
      <span class="title">场景属性</span>
    </div>
    <div class="body">
      <div class="field">
        <label>场景名称</label>
        <input
          type="text"
          :value="form.name"
          @input="(e) => updateField('name', e.target.value)"
        />
      </div>
      <div class="field">
        <label>模型</label>
        <div class="file-info">
          <span class="file-name">{{ modelFileName }}</span>
          <button class="link" @click="$emit('upload-model')">更换</button>
        </div>
      </div>
      <div class="field">
        <label>HDR 环境贴图</label>
        <input
          ref="hdrInput"
          type="file"
          accept=".hdr"
          style="display: none"
          @change="handleHdrUpload"
        />
        <div v-if="form.hdrPic" class="file-info">
          <span class="file-name">{{ hdrFileName }}</span>
          <button class="link" @click="clearHdr">清除</button>
        </div>
        <button v-else-if="!hdrUploading" class="secondary" @click="triggerHdrPicker">
          上传 .hdr 文件
        </button>
        <!-- 上传中：实时进度 -->
        <div v-else class="hdr-upload">
          <div class="hdr-upload-info">
            <span class="file-name">{{ hdrUploadName }}</span>
            <span class="hdr-pct">{{ hdrPercentText }}</span>
          </div>
          <div class="hdr-track">
            <div
              class="hdr-bar"
              :class="{ indeterminate: hdrProgress === 0 }"
              :style="{ width: (hdrProgress || 0) + '%' }"
            ></div>
          </div>
        </div>
        <p class="hint">
          环境贴图会持久化保存到云端，刷新与发布后依然生效
        </p>
      </div>

      <div class="divider"></div>

      <div class="field">
        <label>色调映射</label>
        <div class="seg">
          <button
            :class="{ on: form.toneMapping === 1 }"
            @click="updateField('toneMapping', 1)"
          >
            Linear
          </button>
          <button
            :class="{ on: form.toneMapping === 4 }"
            @click="updateField('toneMapping', 4)"
          >
            ACES
          </button>
        </div>
      </div>

      <div class="field">
        <label>曝光度</label>
        <div class="row">
          <input
            type="range"
            min="0"
            max="2"
            step="0.05"
            :value="form.toneMappingExposure"
            @input="(e) => updateField('toneMappingExposure', parseFloat(e.target.value))"
          />
          <span class="value">{{ Number(form.toneMappingExposure || 0).toFixed(2) }}</span>
        </div>
      </div>

      <div class="divider"></div>

      <div class="field">
        <label>灯光</label>
        <button
          :class="['toggle', { on: form.lightOpen === 1 }]"
          @click="updateField('lightOpen', form.lightOpen === 1 ? 0 : 1)"
        >
          <span class="dot"></span>
          {{ form.lightOpen === 1 ? '开启' : '关闭' }}
        </button>
      </div>

      <div class="field-row">
        <div class="field">
          <label>环境光</label>
          <div class="row">
            <input
              type="color"
              :value="form.ambientColor"
              @input="(e) => updateField('ambientColor', e.target.value)"
            />
            <input
              type="number"
              min="0"
              max="4"
              step="0.1"
              :value="form.ambientIntensity"
              @input="(e) => updateField('ambientIntensity', parseFloat(e.target.value))"
            />
          </div>
        </div>
        <div class="field">
          <label>平行光</label>
          <div class="row">
            <input
              type="color"
              :value="form.directColor"
              @input="(e) => updateField('directColor', e.target.value)"
            />
            <input
              type="number"
              min="0"
              max="4"
              step="0.1"
              :value="form.directIntensity"
              @input="(e) => updateField('directIntensity', parseFloat(e.target.value))"
            />
          </div>
        </div>
      </div>

      <div class="divider"></div>

      <div class="field">
        <label>漫游模式</label>
        <div class="seg">
          <button
            :class="{ on: (form.roamMode ?? 'ground') === 'ground' }"
            @click="updateField('roamMode', 'ground')"
          >
            地面漫游
          </button>
          <button
            :class="{ on: form.roamMode === 'fly' }"
            @click="updateField('roamMode', 'fly')"
          >
            自由飞行
          </button>
        </div>
        <p class="hint">无地面节点时自动以模型底部为虚拟地面</p>
      </div>

      <div class="field">
        <label>地面节点（可选）</label>
        <div class="view-info">
          <span>{{ form.groundNode || '未设置' }}</span>
          <button v-if="form.groundNode" class="link" @click="updateField('groundNode', '')">
            清除
          </button>
        </div>
        <p class="hint">有地形时可指定，漫游更贴合</p>
      </div>

      <div class="field">
        <label>初始视角</label>
        <div v-if="form.cameraPosition" class="view-info">
          <span>
            x:{{ form.cameraPosition.x?.toFixed(1) }}
            y:{{ form.cameraPosition.y?.toFixed(1) }}
            z:{{ form.cameraPosition.z?.toFixed(1) }}
          </span>
          <button class="link" @click="clearCamera">清除</button>
        </div>
        <button v-else class="secondary" @click="$emit('pick-camera')">
          拾取视角
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue';
import { useSceneStore } from '@/store/scene';
import { dialog } from '@/utils/dialog';
import { uploadHdrFile } from '@/utils/modelUpload';

const emit = defineEmits(['pick-camera', 'upload-model']);

const sceneStore = useSceneStore();
const form = ref({});
const hdrInput = ref(null);
const hdrFileName = ref('');
const modelFileName = ref('');
const hdrUploading = ref(false);
const hdrProgress = ref(0);
const hdrUploadName = ref('');

const hdrPercentText = computed(() =>
  hdrProgress.value === 0 ? '准备中…' : `${hdrProgress.value}%`
);

const extractFileName = (url) => {
  try {
    const path = new URL(url, location.origin).pathname;
    return path.split('/').pop() || url;
  } catch {
    return url;
  }
};

watch(
  () => sceneStore.currentScene,
  (val) => {
    form.value = { ...val };
    modelFileName.value = val?.modelFileName || extractFileName(val?.modelLinkUrl || '');
    hdrFileName.value = val?.hdrName || (val?.hdrPic ? extractFileName(val.hdrPic) : '');
  },
  { immediate: true, deep: true }
);

const updateField = (key, value) => {
  sceneStore.updateCurrentScene({ [key]: value });
};

const clearCamera = () => {
  sceneStore.updateCurrentScene({ cameraPosition: null });
};

const triggerHdrPicker = () => {
  hdrInput.value?.click();
};

const handleHdrUpload = async (e) => {
  const input = e.target;
  const file = input.files?.[0];
  if (!file) return;
  input.value = '';
  hdrUploading.value = true;
  hdrProgress.value = 0;
  hdrUploadName.value = file.name;
  try {
    const meta = await uploadHdrFile(file, (p) => {
      hdrProgress.value = p.percent;
    });
    hdrFileName.value = meta.name;
    updateField('hdrPic', meta.url);
    updateField('hdrName', meta.name);
  } catch (err) {
    dialog.alert(err.message || 'HDR 上传失败', { title: '上传失败' });
  } finally {
    hdrUploading.value = false;
  }
};

const clearHdr = () => {
  if (hdrInput.value) hdrInput.value.value = '';
  hdrFileName.value = '';
  updateField('hdrPic', '');
  updateField('hdrName', '');
};
</script>

<style lang="scss" scoped>
.scene-attr {
  color: #1a1a1a;
}

.head {
  padding: 14px 20px;
  border-bottom: 1px solid #e8e8e6;

  .title {
    font-size: 11px;
    letter-spacing: 0.08em;
    color: #999;
  }
}

.body {
  padding: 16px 20px;
}

.divider {
  height: 1px;
  background: #f0f0ee;
  margin: 16px 0;
}

.field {
  margin-bottom: 14px;

  label {
    display: block;
    font-size: 11px;
    letter-spacing: 0.06em;
    color: #999;
    margin-bottom: 6px;
  }

  input[type="text"],
  input[type="number"],
  select {
    width: 100%;
    padding: 6px 10px;
    border: 1px solid #d8d8d6;
    border-radius: 4px;
    font-size: 13px;
    font-family: inherit;
    background: #fff;
    color: #1a1a1a;
    outline: none;
    transition: border-color 0.15s;

    &:focus { border-color: #1a1a1a; }
  }

  input[type="color"] {
    width: 32px;
    height: 28px;
    padding: 0;
    border: 1px solid #d8d8d6;
    border-radius: 4px;
    cursor: pointer;
    background: none;
  }

  input.readonly {
    background: #f5f5f4;
    color: #6b6b6b;
    cursor: not-allowed;
  }

  input[type="range"] {
    flex: 1;
    accent-color: #1a1a1a;
  }
}

.row {
  display: flex;
  gap: 8px;
  align-items: center;

  .value {
    font-size: 12px;
    color: #6b6b6b;
    font-variant-numeric: tabular-nums;
    min-width: 32px;
    text-align: right;
  }
}

.field-row {
  display: flex;
  gap: 12px;

  .field { flex: 1; min-width: 0; }
}

.seg {
  display: flex;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  overflow: hidden;

  button {
    flex: 1;
    padding: 5px;
    background: #fff;
    border: none;
    font-size: 12px;
    font-family: inherit;
    color: #6b6b6b;
    cursor: pointer;
    border-right: 1px solid #d8d8d6;

    &:last-child { border-right: none; }

    &.on {
      background: #1a1a1a;
      color: #fff;
    }
  }
}

.toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  font-size: 12px;
  font-family: inherit;
  color: #6b6b6b;
  cursor: pointer;

  .dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #d8d8d6;
  }

  &.on {
    color: #1a1a1a;

    .dot { background: #1a1a1a; }
  }
}

.secondary {
  width: 100%;
  padding: 6px 10px;
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  font-size: 12px;
  font-family: inherit;
  color: #1a1a1a;
  cursor: pointer;

  &:hover { border-color: #1a1a1a; }
}

.hdr-upload {
  padding: 6px 10px;
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
}

.hdr-upload-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.hdr-pct {
  flex: none;
  font-size: 11px;
  color: #6b6b6b;
  font-variant-numeric: tabular-nums;
}

.hdr-track {
  height: 4px;
  border-radius: 2px;
  background: #e8e8e6;
  overflow: hidden;
}

.hdr-bar {
  height: 100%;
  border-radius: 2px;
  background: #1a1a1a;
  transition: width 0.2s ease;

  // 未知进度（如等待服务器处理）时用流动动画表示“进行中”
  &.indeterminate {
    width: 40% !important;
    animation: hdr-slide 1.2s ease-in-out infinite;
  }
}

@keyframes hdr-slide {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(250%); }
}

.view-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  font-size: 11px;
  color: #6b6b6b;
  font-variant-numeric: tabular-nums;
}

.file-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  font-size: 11px;
}

.file-name {
  color: #1a1a1a;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 8px;
}

.link {
  background: none;
  border: none;
  color: #1a1a1a;
  font-size: 11px;
  cursor: pointer;
  font-family: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.hint {
  margin: 4px 0 0;
  font-size: 11px;
  color: #999;
  line-height: 1.5;
}
</style>
