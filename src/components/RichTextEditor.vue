<template>
  <div class="rte">
    <div class="rte-toolbar">
      <button
        type="button"
        title="加粗"
        class="rte-btn"
        @mousedown.prevent="exec('bold')"
      ><b>B</b></button>
      <button
        type="button"
        title="斜体"
        class="rte-btn"
        @mousedown.prevent="exec('italic')"
      ><i>I</i></button>
      <button
        type="button"
        title="下划线"
        class="rte-btn"
        @mousedown.prevent="exec('underline')"
      ><u>U</u></button>
      <span class="rte-sep"></span>
      <button
        type="button"
        title="小标题"
        class="rte-btn"
        @mousedown.prevent="exec('formatBlock', 'H3')"
      >标题</button>
      <button
        type="button"
        title="正文"
        class="rte-btn"
        @mousedown.prevent="exec('formatBlock', 'P')"
      >正文</button>
      <span class="rte-sep"></span>
      <button
        type="button"
        title="无序列表"
        class="rte-btn"
        @mousedown.prevent="exec('insertUnorderedList')"
      >• 列表</button>
      <button
        type="button"
        title="插入链接"
        class="rte-btn"
        @mousedown.prevent="insertLink"
      >🔗 链接</button>
      <button
        type="button"
        title="清除格式"
        class="rte-btn"
        @mousedown.prevent="exec('removeFormat')"
      >清除</button>
    </div>
    <div
      ref="editorEl"
      class="rte-body"
      contenteditable="true"
      :data-placeholder="placeholder"
      @input="onInput"
      @blur="onInput"
    ></div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '输入正文…' }
});
const emit = defineEmits(['update:modelValue']);

const editorEl = ref(null);

// 把外部值写入 contenteditable。
// 注意：不能依赖 watch(immediate) —— 它会在组件 setup 阶段（DOM 未挂载）就执行，
// 此时 editorEl 还是 null，会被跳过，导致重新打开既有事件时正文不回显。
// 因此在 onMounted 里写入一次，并在 modelValue 变化时同步更新。
const apply = (val) => {
  const el = editorEl.value;
  if (el && el.innerHTML !== (val || '')) {
    el.innerHTML = val || '';
  }
};

onMounted(() => apply(props.modelValue));

// 只在内容确实不同时更新，避免打字时光标被重置
watch(() => props.modelValue, (val) => apply(val));

const sync = () => {
  const el = editorEl.value;
  if (el) emit('update:modelValue', el.innerHTML);
};

// 模板上 @input / @blur 都绑定了 onInput —— 这里必须定义并转发到 sync。
// 若缺失，打字时不会 emit update:modelValue，正文永远不会保存到 store（回显为空）。
const onInput = () => {
  sync();
};

const exec = (command, value) => {
  editorEl.value?.focus();
  document.execCommand(command, false, value);
  sync();
};

const insertLink = () => {
  editorEl.value?.focus();
  const url = window.prompt('请输入链接地址（http://…）');
  if (url) document.execCommand('createLink', false, url);
  sync();
};
</script>

<style lang="scss" scoped>
.rte {
  border: 1px solid #d8d8d6;
  border-radius: 4px;
  overflow: hidden;
}

.rte-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px;
  padding: 4px;
  background: #f7f7f5;
  border-bottom: 1px solid #e8e8e6;
}

.rte-btn {
  padding: 3px 7px;
  font-size: 12px;
  color: #1a1a1a;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 3px;
  cursor: pointer;
  font-family: inherit;
  line-height: 1.2;

  &:hover {
    background: #ececea;
    border-color: #d8d8d6;
  }
}

.rte-sep {
  width: 1px;
  height: 14px;
  background: #ddd;
  margin: 0 3px;
}

.rte-body {
  min-height: 120px;
  max-height: 300px;
  overflow-y: auto;
  padding: 8px 10px;
  font-size: 13px;
  line-height: 1.6;
  color: #1a1a1a;
  outline: none;

  &:empty::before {
    content: attr(data-placeholder);
    color: #b0b0ae;
  }

  :deep(p) { margin: 0 0 8px; }
  :deep(h1), :deep(h2), :deep(h3), :deep(h4) { margin: 6px 0; }
  :deep(ul), :deep(ol) { padding-left: 20px; margin: 0 0 8px; }
  :deep(a) { color: #2563eb; }
}
</style>
