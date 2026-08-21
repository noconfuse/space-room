<template>
  <transition name="dialog">
    <div v-if="visible" class="dialog-mask" @click.self="close">
      <div class="dialog">
        <div class="dialog-head">
          <span class="dialog-title">事件编辑</span>
          <button class="close" @click="close">×</button>
        </div>

        <template v-if="event">
          <div class="dialog-body">
            <div class="field">
              <label>事件名称</label>
              <input
                type="text"
                :value="event.name"
                @input="(e) => updateEvent('name', e.target.value)"
              />
            </div>

            <div class="field kind">
              <label>事件类型</label>
              <span class="kind-tag">{{ event.kind === 'point' ? '点事件' : '节点事件' }}</span>
              <span class="kind-target">{{ kindTargetLabel }}</span>
              <button class="repick" @click="$emit('repick', event.kind)">
                {{ event.kind === 'point' ? '更换位置' : '更换节点' }}
              </button>
            </div>

            <div class="tabs">
              <button
                v-for="t in tabs"
                :key="t.value"
                :class="{ on: String(event.type) === t.value }"
                @click="handleTabChange(t.value)"
              >
                {{ t.label }}
              </button>
            </div>

            <!-- Modal -->
            <div v-show="event.type === 1" class="tab-pane">
              <div class="field">
                <label>标题</label>
                <input
                  type="text"
                  :value="event.modalContent.title"
                  @input="(e) => updateModal('title', e.target.value)"
                />
              </div>
              <div class="field">
                <label>正文（支持 HTML）</label>
                <textarea
                  rows="6"
                  :value="event.modalContent.text"
                  @input="(e) => updateModal('text', e.target.value)"
                ></textarea>
              </div>
            </div>

            <!-- Jump -->
            <div v-show="event.type === 2" class="tab-pane">
              <div class="field">
                <label>跳转目标</label>
                <select
                  :value="event.jumpContent.toSceneId"
                  @change="(e) => updateJump(e.target.value)"
                >
                  <option value="">—</option>
                  <option v-for="s in otherScenes" :key="s.sceneId" :value="s.sceneId">
                    {{ s.name }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Q&A -->
            <div v-show="event.type === 3" class="tab-pane">
              <div class="field">
                <label>音频地址（可选）</label>
                <div class="audio-row">
                  <input
                    type="text"
                    placeholder="粘贴音频地址，或点右侧上传"
                    :value="event.seniorContent.audioUrl"
                    @input="(e) => updateSenior('audioUrl', e.target.value)"
                  />
                  <input
                    ref="seniorAudioFileInput"
                    type="file"
                    :accept="audioAccept"
                    style="display: none"
                    @change="onSeniorAudioFilePicked"
                  />
                  <button class="ghost small" @click="seniorAudioFileInput?.click()" :disabled="seniorAudioUploading">
                    {{ seniorAudioUploading ? '上传中…' : '上传' }}
                  </button>
                  <button v-if="event.seniorContent.audioUrl" class="ghost small" @click="updateSenior('audioUrl', '')">
                    移除
                  </button>
                </div>
              </div>
              <div class="field">
                <label>问答列表</label>
                <div
                  v-for="(q, idx) in event.seniorContent.questionList"
                  :key="idx"
                  class="qa-item"
                >
                  <input
                    type="text"
                    placeholder="问题"
                    :value="q.text"
                    @input="(e) => updateQuestion(idx, 'text', e.target.value)"
                  />
                  <textarea
                    rows="2"
                    placeholder="答案"
                    :value="q.answer"
                    @input="(e) => updateQuestion(idx, 'answer', e.target.value)"
                  ></textarea>
                  <button class="remove" @click="removeQuestion(idx)">删除</button>
                </div>
                <button class="add" @click="addQuestion">+ 添加问答</button>
              </div>
            </div>

            <!-- Audio：3D 空间音频事件源 -->
            <div v-show="event.type === 4" class="tab-pane">
              <div class="field">
                <label>音频文件</label>
                <div class="audio-row">
                  <input
                    type="text"
                    placeholder="粘贴音频地址，或点右侧上传"
                    :value="event.audioContent.url || ''"
                    @input="(e) => updateAudio('url', e.target.value)"
                  />
                  <input
                    ref="audioFileInput"
                    type="file"
                    :accept="audioAccept"
                    style="display: none"
                    @change="onAudioFilePicked"
                  />
                  <button class="ghost small" @click="pickAudioFile" :disabled="audioUploading">
                    {{ audioUploading ? '上传中…' : '上传' }}
                  </button>
                  <button v-if="event.audioContent.url" class="ghost small" @click="clearAudioFile">
                    移除
                  </button>
                </div>
                <div class="audio-hint">{{ audioHint }}</div>
                <!-- 简易播放器预览：编辑时通过普通 Audio 试听，配置生效后再听空间效果 -->
                <audio
                  v-if="event.audioContent.url"
                  :src="event.audioContent.url"
                  controls
                  preload="none"
                  class="audio-preview"
                ></audio>
              </div>

              <div class="field">
                <label>音频参数</label>
                <div class="param-grid">
                  <div class="param">
                    <div class="param-row">
                      <span class="param-label">最大半径（米）</span>
                      <span class="param-val">{{ event.audioContent.maxDistance }}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="200"
                      step="1"
                      :value="event.audioContent.maxDistance"
                      @input="(e) => updateAudio('maxDistance', Number(e.target.value))"
                    />
                    <div class="param-tip">超出此距离听不见；越大覆盖越广</div>
                  </div>

                  <div class="param">
                    <div class="param-row">
                      <span class="param-label">参考距离（米）</span>
                      <span class="param-val">{{ event.audioContent.refDistance }}</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="20"
                      step="0.1"
                      :value="event.audioContent.refDistance"
                      @input="(e) => updateAudio('refDistance', Number(e.target.value))"
                    />
                    <div class="param-tip">距离此值时保持原始音量；越小声音越近</div>
                  </div>

                  <div class="param">
                    <div class="param-row">
                      <span class="param-label">衰减系数</span>
                      <span class="param-val">{{ event.audioContent.rolloffFactor }}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="5"
                      step="0.1"
                      :value="event.audioContent.rolloffFactor"
                      @input="(e) => updateAudio('rolloffFactor', Number(e.target.value))"
                    />
                    <div class="param-tip">越大声音衰减越快；0 = 不衰减（按最大半径切断）</div>
                  </div>

                  <div class="param">
                    <div class="param-row">
                      <span class="param-label">音量</span>
                      <span class="param-val">{{ event.audioContent.volume.toFixed(2) }}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      :value="event.audioContent.volume"
                      @input="(e) => updateAudio('volume', Number(e.target.value))"
                    />
                  </div>
                </div>
              </div>

              <div class="field">
                <label>播放设置</label>
                <div class="checkbox-row">
                  <label class="checkbox">
                    <input
                      type="checkbox"
                      :checked="event.audioContent.loop"
                      @change="(e) => updateAudio('loop', e.target.checked)"
                    />
                    <span>循环播放</span>
                  </label>
                  <label class="checkbox">
                    <input
                      type="checkbox"
                      :checked="event.audioContent.autoplay"
                      @change="(e) => updateAudio('autoplay', e.target.checked)"
                    />
                    <span>进入场景自动播放（靠近才真正出声）</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div class="dialog-foot">
            <button class="ghost" @click="close">关闭</button>
            <button class="primary" @click="doConfirm">确认</button>
          </div>
        </template>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useSceneStore } from '@/store/scene';
import { dialog } from '@/utils/dialog';
import {
  validateAudioFile,
  uploadAudioFile,
  AUDIO_ACCEPT,
  AUDIO_SUPPORT_TIP,
  AUDIO_MAX_MB
} from '@/utils/modelUpload';

const props = defineProps({
  visible: Boolean,
  bus: Object
});
const emit = defineEmits(['update:visible', 'repick']);

const sceneStore = useSceneStore();
// bus 通过 prop 传入，可能在组件创建后才由 Editor 赋值，必须用 computed 保持响应式
const bus = computed(() => props.bus);

// 待编辑事件：来自 SceneEngine 的 pendingEvent
const event = computed(() => {
  return bus.value?.pendingEvent?.value || null;
});

// tabs 列表中：1 弹窗 / 2 跳转 / 3 问答 / 4 音频
const tabs = [
  { value: '1', label: '弹窗' },
  { value: '2', label: '跳转' },
  { value: '3', label: '问答' },
  { value: '4', label: '音频' }
];

const otherScenes = computed(() =>
  Object.entries(sceneStore.sceneConfig)
    .filter(
      ([id]) => id !== sceneStore.currentSceneId && id.startsWith(sceneStore.currentCityId)
    )
    .map(([sceneId, cfg]) => ({ sceneId, ...cfg }))
);

const kindTargetLabel = computed(() => {
  const e = event.value;
  if (!e) return '';
  if (e.kind === 'point') {
    const p = e.target || {};
    return `(${p.x?.toFixed?.(1)}, ${p.y?.toFixed?.(1)}, ${p.z?.toFixed?.(1)})`;
  }
  return e.target || '';
});

const updateEvent = (key, value) => bus.value?.updatePendingEvent({ [key]: value });
const updateModal = (key, value) => {
  bus.value?.updatePendingEvent({ modalContent: { [key]: value } });
};
const updateJump = (toSceneId) => bus.value?.updatePendingEvent({ jumpContent: { toSceneId } });
const updateSenior = (key, value) => {
  bus.value?.updatePendingEvent({ seniorContent: { [key]: value } });
};
const updateQuestion = (idx, key, value) => {
  const list = [...event.value.seniorContent.questionList];
  list[idx] = { ...list[idx], [key]: value };
  bus.value?.updatePendingEvent({ questionList: list });
};
const addQuestion = () => {
  const list = [...(event.value.seniorContent.questionList || []), { text: '', answer: '' }];
  bus.value?.updatePendingEvent({ questionList: list });
};
const removeQuestion = (idx) => {
  const list = [...event.value.seniorContent.questionList];
  list.splice(idx, 1);
  bus.value?.updatePendingEvent({ questionList: list });
};

// 音频相关：tab 4 专属字段更新（patch.audioContent 走整体替换）
const updateAudio = (key, value) => {
  bus.value?.updatePendingEvent({ audioContent: { [key]: value } });
};

const audioFileInput = ref(null);
const audioUploading = ref(false);
const audioAccept = AUDIO_ACCEPT;
const audioHint = AUDIO_SUPPORT_TIP + `（${AUDIO_MAX_MB}MB）`;

const pickAudioFile = () => audioFileInput.value?.click();

const onAudioFilePicked = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const err = validateAudioFile(file);
  if (err) {
    // 与 ModelUploadArea 行为一致：用 dialog 提示
    dialog.alert(err, { title: '音频文件不支持' });
    return;
  }
  audioUploading.value = true;
  try {
    const meta = await uploadAudioFile(file);
    // 一次性写入 url 与 name；其它参数保留原值（首次创建时使用默认值）
    bus.value?.updatePendingEvent({
      audioContent: { url: meta.url, name: meta.name }
    });
  } catch (err) {
    dialog.alert(err.message || '上传失败', { title: '上传失败' });
  } finally {
    audioUploading.value = false;
  }
};

const clearAudioFile = () => {
  bus.value?.updatePendingEvent({
    audioContent: { url: '', name: '' }
  });
};

// 问答 tab 的音频上传：与 type=4 音频事件共用同一套校验 / 上传逻辑
const seniorAudioFileInput = ref(null);
const seniorAudioUploading = ref(false);
const onSeniorAudioFilePicked = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const err = validateAudioFile(file);
  if (err) {
    dialog.alert(err, { title: '音频文件不支持' });
    return;
  }
  seniorAudioUploading.value = true;
  try {
    const meta = await uploadAudioFile(file);
    updateSenior('audioUrl', meta.url);
  } catch (err) {
    dialog.alert(err.message || '上传失败', { title: '上传失败' });
  } finally {
    seniorAudioUploading.value = false;
  }
};

const handleTabChange = (v) => bus.value?.updatePendingEvent({ type: Number(v) });

const close = () => {
  bus.value?.cancelPendingEvent();
  emit('update:visible', false);
};

const doConfirm = () => {
  bus.value?.confirmPendingEvent();
  emit('update:visible', false);
};
</script>

<style lang="scss" scoped>
.dialog-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog {
  width: 540px;
  max-width: 92vw;
  max-height: 88vh;
  background: #fff;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.dialog-head {
  padding: 14px 18px;
  border-bottom: 1px solid #e8e8e6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-title {
  font-size: 13px;
  font-weight: 500;
}

.close {
  background: none;
  border: none;
  font-size: 20px;
  color: #999;
  cursor: pointer;
  line-height: 1;
  padding: 0 4px;
  font-family: inherit;

  &:hover { color: #1a1a1a; }
}

.dialog-body {
  padding: 18px;
  overflow-y: auto;
}

.kind {
  display: flex;
  align-items: center;
  gap: 10px;

  label {
    margin-bottom: 0;
  }
}

.kind-tag {
  font-size: 11px;
  padding: 3px 8px;
  background: #1a1a1a;
  color: #fff;
  border-radius: 3px;
  letter-spacing: 0.04em;
}

.kind-target {
  font-family: 'SF Mono', Menlo, Consolas, monospace;
  font-size: 11px;
  color: #6b6b6b;
}

.repick {
  margin-left: auto;
  background: none;
  border: 1px dashed #d8d8d6;
  border-radius: 3px;
  color: #6b6b6b;
  font-size: 11px;
  font-family: inherit;
  padding: 3px 10px;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    border-color: #1a1a1a;
    color: #1a1a1a;
  }
}

.dialog-foot {
  padding: 12px 18px;
  border-top: 1px solid #e8e8e6;
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  background: #fafaf9;
}

.dialog-foot .ghost {
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  padding: 6px 16px;
  font-size: 13px;
  font-family: inherit;
  color: #1a1a1a;
  cursor: pointer;

  &:hover { border-color: #1a1a1a; }
}

.dialog-foot .primary {
  background: #1a1a1a;
  border: 1px solid #1a1a1a;
  border-radius: 4px;
  padding: 6px 18px;
  font-size: 13px;
  font-family: inherit;
  color: #fff;
  cursor: pointer;

  &:hover { background: #000; }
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
  select,
  textarea {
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
    resize: vertical;

    &:focus { border-color: #1a1a1a; }
  }
}

.tabs {
  display: flex;
  border-bottom: 1px solid #e8e8e6;
  margin-bottom: 16px;

  button {
    background: none;
    border: none;
    padding: 8px 14px;
    font-size: 12px;
    font-family: inherit;
    color: #999;
    cursor: pointer;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    transition: all 0.15s;

    &:hover { color: #1a1a1a; }

    &.on {
      color: #1a1a1a;
      border-bottom-color: #1a1a1a;
    }
  }
}

.tab-pane {
  padding-top: 4px;
}

.qa-item {
  padding: 10px;
  background: #fafaf9;
  border: 1px solid #e8e8e6;
  border-radius: 5px;
  margin-bottom: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.remove {
  background: none;
  border: none;
  color: #999;
  font-size: 11px;
  cursor: pointer;
  text-align: left;
  padding: 0;
  font-family: inherit;

  &:hover { color: #c4314b; }
}

.add {
  width: 100%;
  padding: 8px;
  background: #fff;
  border: 1px dashed #d8d8d6;
  border-radius: 5px;
  font-size: 12px;
  font-family: inherit;
  color: #6b6b6b;
  cursor: pointer;

  &:hover { border-color: #1a1a1a; color: #1a1a1a; }
}

.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.2s;

  .dialog { transition: transform 0.2s; }
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;

  .dialog { transform: translateY(8px); }
}

// ============= 音频事件 tab 样式 =============

.audio-row {
  display: flex;
  gap: 6px;
  align-items: stretch;

  input[type="text"] {
    flex: 1;
    min-width: 0;
  }
}

.ghost.small {
  background: #fff;
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 12px;
  font-family: inherit;
  color: #1a1a1a;
  cursor: pointer;
  white-space: nowrap;

  &:hover { border-color: #1a1a1a; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
}

.audio-hint {
  font-size: 11px;
  color: #999;
  margin-top: 6px;
}

.audio-preview {
  display: block;
  width: 100%;
  margin-top: 8px;
  height: 32px;
}

.param-grid {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 12px;
  background: #fafaf9;
  border: 1px solid #e8e8e6;
  border-radius: 5px;
}

.param {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.param-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 12px;
}

.param-label {
  color: #6b6b6b;
}

.param-val {
  font-family: 'SF Mono', Menlo, Consolas, monospace;
  font-size: 12px;
  color: #1a1a1a;
}

.param input[type="range"] {
  width: 100%;
  margin: 2px 0;
  accent-color: #1a1a1a;
}

.param-tip {
  font-size: 11px;
  color: #999;
}

.checkbox-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #1a1a1a;
  cursor: pointer;

  input[type="checkbox"] {
    width: 14px;
    height: 14px;
    accent-color: #1a1a1a;
    cursor: pointer;
  }
}
</style>
