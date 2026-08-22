<template>
  <transition name="dialog">
    <div v-if="visible" class="dialog-mask" @click.self="close">
      <div
        ref="dialogEl"
        class="dialog"
        :style="{ transform: `translate(${dragOffset.x}px, ${dragOffset.y}px)` }"
      >
        <div class="dialog-head" @mousedown.prevent="startDrag">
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
                <label>正文</label>
                <RichTextEditor
                  :model-value="event.modalContent.text"
                  @update:model-value="(v) => updateModal('text', v)"
                />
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
                      <span class="param-label">音频覆盖范围</span>
                      <span class="param-val">
                        <span class="v-ref">满音 {{ event.audioContent.refDistance }}m</span>
                        <span class="v-max">至 {{ event.audioContent.maxDistance }}m</span>
                      </span>
                    </div>
                    <div class="dual-range-wrap">
                      <input
                        type="number"
                        class="dual-num dual-num-ref"
                        min="1"
                        :max="Math.max(2, event.audioContent.maxDistance - 1)"
                        step="1"
                        :value="event.audioContent.refDistance"
                        @change="onRefDistance(Number($event.target.value))"
                      />
                      <div class="dual-range" ref="dualRangeEl">
                        <div class="dual-track" :style="dualRangeTrackStyle"></div>
                        <div
                          class="dual-thumb dual-thumb-ref"
                          :style="refThumbStyle"
                          @mousedown.prevent="startThumbDrag('ref', $event)"
                        ></div>
                        <div
                          class="dual-thumb dual-thumb-max"
                          :style="maxThumbStyle"
                          @mousedown.prevent="startThumbDrag('max', $event)"
                        ></div>
                      </div>
                      <input
                        type="number"
                        class="dual-num dual-num-max"
                        min="1"
                        :max="audioMaxRange"
                        step="1"
                        :value="event.audioContent.maxDistance"
                        @change="onMaxDistance(Number($event.target.value))"
                      />
                    </div>
                    <div class="dual-legend">
                      <span class="g">● 满音量</span>
                      <span class="o">● 衰减区</span>
                      <span class="r">● 最大半径（外端）</span>
                    </div>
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
                </div>
                <div class="range-legend">
                  <span><i class="dot max"></i>红圈/红面 = 最大半径（超出此距离则完全无声）</span>
                  <span><i class="dot ref"></i>绿圈 = 参考距离（圈内音量不减，圈外到红圈之间按衰减系数逐渐变弱）</span>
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
import { computed, ref, reactive, watch, onMounted } from 'vue';
import { useSceneStore } from '@/store/scene';
import { dialog } from '@/utils/dialog';
import RichTextEditor from './RichTextEditor.vue';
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

// 弹窗拖拽偏移量（标题栏可拖动移动弹窗，避免遮挡场景）
const dialogEl = ref(null);
const dragOffset = reactive({ x: 0, y: 0 });
let _dragging = false;
let _dragStartX = 0;
let _dragStartY = 0;
let _dragOffX = 0;
let _dragOffY = 0;

const startDrag = (e) => {
  _dragging = true;
  _dragStartX = e.clientX;
  _dragStartY = e.clientY;
  _dragOffX = dragOffset.x;
  _dragOffY = dragOffset.y;
  document.addEventListener('mousemove', onDragMove);
  document.addEventListener('mouseup', stopDrag);
};

const onDragMove = (e) => {
  if (!_dragging) return;
  // 限制弹窗不超出视口：以未变换的布局尺寸为准，把偏移夹在居中基准两侧
  const w = dialogEl.value ? dialogEl.value.offsetWidth : 540;
  const h = dialogEl.value ? dialogEl.value.offsetHeight : 480;
  const maxX = Math.max(0, (window.innerWidth - w) / 2);
  const maxY = Math.max(0, (window.innerHeight - h) / 2);
  dragOffset.x = Math.min(maxX, Math.max(-maxX, _dragOffX + (e.clientX - _dragStartX)));
  dragOffset.y = Math.min(maxY, Math.max(-maxY, _dragOffY + (e.clientY - _dragStartY)));
};

const stopDrag = () => {
  _dragging = false;
  document.removeEventListener('mousemove', onDragMove);
  document.removeEventListener('mouseup', stopDrag);
};

// 关闭弹窗时复位拖拽偏移；打开时刷新音频覆盖范围上限（按当前模型尺寸）
watch(() => props.visible, (v) => {
  if (v) {
    refreshAudioMaxRange();
  } else {
    dragOffset.x = 0;
    dragOffset.y = 0;
    stopDrag();
  }
});

// 待编辑事件：来自 SceneEngine 的 pendingEvent
const event = computed(() => {
  return bus.value?.pendingEvent?.value || null;
});

// 切到音频 tab 时也刷新覆盖范围上限（模型可能刚加载/更换）
watch(() => event.value?.type, (t) => {
  if (t === 4) refreshAudioMaxRange();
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

// 双端滑块：内绿端=参考距离（满音量），外红端=最大半径（无声边界），之间为衰减区
// 覆盖范围上限按模型尺寸动态调整：至少 10m，最多覆盖整个模型对角线
const audioMaxRange = ref(10);
const refreshAudioMaxRange = () => {
  const size = bus.value?.getModelSize?.() || 0;
  audioMaxRange.value = Math.max(10, Math.ceil(size));
};
// 供 UI 直接展示模型尺寸，便于核对范围上限是否正确
const modelSizeInfo = computed(() => {
  const s = bus.value?.getModelSize?.() || 0;
  return s > 0 ? s.toFixed(1) : '—';
});
onMounted(() => refreshAudioMaxRange());

// 线性刻度：位置与米数成正比
const posPct = (v) => {
  const min = 1;
  const max = Math.max(audioMaxRange.value, 2);
  return Math.max(0, Math.min(100, ((Math.max(v, 1) - min) / (max - min)) * 100));
};
const valueAtPct = (pct) => {
  const min = 1;
  const max = Math.max(audioMaxRange.value, 2);
  const t = Math.max(0, Math.min(100, pct)) / 100;
  return Math.round(min + t * (max - min));
};

const dualRangeEl = ref(null);
const refThumbStyle = computed(() => {
  const ac = event.value?.audioContent;
  if (!ac) return { left: '0%' };
  const ref = Math.min(ac.refDistance ?? 1, (ac.maxDistance ?? 30) - 1);
  return { left: posPct(ref) + '%' };
});
const maxThumbStyle = computed(() => {
  const ac = event.value?.audioContent;
  if (!ac) return { left: '0%' };
  return { left: posPct(ac.maxDistance ?? 30) + '%' };
});
const dualRangeTrackStyle = computed(() => {
  const ac = event.value?.audioContent;
  if (!ac) return {};
  const max = ac.maxDistance ?? 30;
  const ref = Math.min(ac.refDistance ?? 1, max - 1);
  const maxP = posPct(max);
  const refP = posPct(ref);
  return {
    background: `linear-gradient(90deg, #22c55e 0%, #22c55e ${refP}%, #f59e0b ${refP}%, #f59e0b ${maxP}%, #e6e6e4 ${maxP}%, #e6e6e4 100%)`
  };
});

// 拖动滑块：按对数刻度把指针位置换算成米
const startThumbDrag = (which, e) => {
  const el = dualRangeEl.value;
  if (!el) return;
  const rect = el.getBoundingClientRect();
  const move = (ev) => {
    const x = ev.clientX - rect.left;
    const pct = (x / rect.width) * 100;
    const v = valueAtPct(pct);
    if (which === 'max') onMaxDistance(v);
    else onRefDistance(v);
  };
  const up = () => {
    document.removeEventListener('mousemove', move);
    document.removeEventListener('mouseup', up);
  };
  document.addEventListener('mousemove', move);
  document.addEventListener('mouseup', up);
};

// 外端：最大半径。若把最大半径拖到 ≤ 参考距离，则参考距离跟随收缩，保证 ref < max
const onMaxDistance = (v) => {
  updateAudio('maxDistance', v);
  const curRef = event.value?.audioContent?.refDistance ?? 1;
  if (curRef >= v) updateAudio('refDistance', Math.max(1, v - 1));
};
// 内端：参考距离。钳制在 [1, max-1]，保证 ref < max，且与轨道使用同一刻度对齐
const onRefDistance = (v) => {
  const max = event.value?.audioContent?.maxDistance ?? 30;
  updateAudio('refDistance', Math.max(1, Math.min(v, max - 1)));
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
  const e = event.value;
  // 跳转事件必须选择目标场景，否则不允许确认（避免确认后被当空事件删除）
  if (e?.type === 2 && !e.jumpContent?.toSceneId) {
    dialog.alert('跳转事件必须选择一个目标场景', { title: '缺少跳转目标' });
    return;
  }
  bus.value?.confirmPendingEvent();
  emit('update:visible', false);
};
</script>

<style lang="scss" scoped>
.dialog-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.12);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  pointer-events: none; /* 不拦截鼠标，场景仍可拖动旋转；仅弹窗自身响应 */
}

.dialog {
  pointer-events: auto;
  width: 540px;
  max-width: 92vw;
  max-height: 88vh;
  background: #fff;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
}

.dialog-head {
  padding: 14px 18px;
  border-bottom: 1px solid #e8e8e6;
  background: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: move;
  user-select: none;
  touch-action: none;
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
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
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

// 双端范围滑块：内绿端=参考距离，外红端=最大半径
.dual-range-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.dual-num {
  width: 64px;
  flex: none;
  padding: 4px 6px;
  font-size: 12px;
  font-family: 'SF Mono', Menlo, Consolas, monospace;
  border: 1px solid #d6d6d3;
  border-radius: 4px;
  background: #fff;
  color: #1a1a1a;
  text-align: center;
}
.dual-num:focus {
  outline: none;
  border-color: #1a1a1a;
}
.dual-num-ref { border-color: #22c55e; }
.dual-num-max { border-color: #ff3b5c; }

.dual-range {
  position: relative;
  flex: 1;
  height: 28px;
  user-select: none;
  touch-action: none;
}

.dual-track {
  position: absolute;
  left: 9px;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
  height: 8px;
  border-radius: 4px;
  background: #e6e6e4;
}

.dual-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  -webkit-appearance: none;
  appearance: none;
  background: transparent;
  pointer-events: none;
}

.dual-input::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  pointer-events: auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  cursor: pointer;
}
.dual-max::-webkit-slider-thumb { background: #ff3b5c; }
.dual-ref::-webkit-slider-thumb { background: #22c55e; }
.dual-input::-moz-range-thumb {
  pointer-events: auto;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  cursor: pointer;
}
.dual-max::-moz-range-thumb { background: #ff3b5c; }
.dual-ref::-moz-range-thumb { background: #22c55e; }

.dual-thumb {
  position: absolute;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 18px;
  height: 18px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
  cursor: pointer;
  z-index: 2;
}
.dual-thumb-ref { background: #22c55e; }
.dual-thumb-max { background: #ff3b5c; }

.dual-legend {
  display: flex;
  gap: 12px;
  font-size: 11px;
  color: #999;
  margin: 2px 0;
}
.dual-legend .g { color: #22c55e; }
.dual-legend .o { color: #f59e0b; }
.dual-legend .r { color: #ff3b5c; }

.audio-scale-info {
  font-size: 11px;
  color: #999;
  margin-top: 4px;
}

.param-val .v-ref { color: #22c55e; }
.param-val .v-max { color: #ff3b5c; }
.range-legend {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 10px;
  padding: 8px 10px;
  background: #fafaf9;
  border: 1px dashed #e0e0de;
  border-radius: 5px;
  font-size: 11px;
  color: #6b6b6b;

  .dot {
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    margin-right: 6px;
    vertical-align: -1px;

    &.max {
      background: #ff3b5c;
      box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.25);
    }
    &.ref {
      background: #22c55e;
    }
  }

  .tip {
    color: #999;
  }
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
