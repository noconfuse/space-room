<template>
  <div class="events">
    <div class="head">
      <span class="title">事件列表</span>
      <div class="head-actions">
        <span class="count">{{ events.length }}</span>
        <div class="add-menu" @click.stop>
          <button class="add-btn" @click="toggleMenu">
            + 添加事件 ▾
          </button>
          <div v-if="menuOpen" class="menu">
            <button class="menu-item" @click="pick('point')">点事件</button>
            <button class="menu-item" @click="pick('node')">节点事件</button>
          </div>
        </div>
      </div>
    </div>

    <div class="body">
      <div v-if="events.length === 0" class="empty">
        暂无事件，点击「添加事件」选择点事件或节点事件
      </div>

      <ul v-else class="list">
        <li
          v-for="event in orderedEvents"
          :key="event.nodeName"
          :class="{ active: currentNodeInEdit === event.nodeName }"
          @click="$emit('select', event.nodeName)"
        >
          <div class="row">
            <span class="name">{{ event.name || event.nodeName }}</span>
            <span class="type">{{ getTypeLabel(event.type) }}</span>
          </div>
          <div class="row sub">
            <span class="node">{{ event.nodeName }}</span>
            <div class="actions">
              <button class="edit" @click.stop="$emit('edit', event.nodeName)">编辑</button>
              <button class="del" @click.stop="$emit('delete', event.nodeName)">×</button>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onUnmounted } from 'vue';
import { useSceneStore } from '@/store/scene';

const emit = defineEmits(['select', 'edit', 'delete', 'add']);
void emit; // 编译器需要，但实际由 emit() 调用

const sceneStore = useSceneStore();
const menuOpen = ref(false);

const toggleMenu = () => {
  menuOpen.value = !menuOpen.value;
};
const pick = (kind) => {
  menuOpen.value = false;
  emit('add', kind);
};
const onDocClick = () => {
  menuOpen.value = false;
};
window.addEventListener('click', onDocClick);
onUnmounted(() => window.removeEventListener('click', onDocClick));

const events = computed(() => {
  const scene = sceneStore.currentScene;
  if (!scene) return [];
  return Object.entries(scene.eventList || {}).map(([nodeName, event]) => ({
    nodeName,
    ...event
  }));
});

const orderedEvents = computed(() =>
  [...events.value].sort((a, b) => (a.order || 0) - (b.order || 0))
);

const currentNodeInEdit = computed(() => sceneStore.currentScene?.currentNodeInEdit);

const getTypeLabel = (type) => {
  const map = { 1: '弹窗', 2: '跳转', 3: '问答', 4: '音频' };
  return map[type] || '—';
};
</script>

<style lang="scss" scoped>
.events {
  color: #1a1a1a;
}

.head {
  padding: 14px 20px;
  border-bottom: 1px solid #e8e8e6;
  display: flex;
  justify-content: space-between;
  align-items: center;

  .title {
    font-size: 11px;
    letter-spacing: 0.08em;
    color: #999;
  }

  .count {
    font-size: 11px;
    color: #999;
    font-variant-numeric: tabular-nums;
  }
}

.head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.add-btn {
  background: #1a1a1a;
  border: none;
  border-radius: 4px;
  padding: 3px 10px;
  font-size: 11px;
  font-family: inherit;
  color: #fff;
  cursor: pointer;

  &:hover { background: #000; }
}

.add-menu {
  position: relative;
}

.menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #e8e8e6;
  border-radius: 5px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  z-index: 100;
  min-width: 110px;
}

.menu-item {
  display: block;
  width: 100%;
  padding: 8px 12px;
  background: none;
  border: none;
  text-align: left;
  font-size: 12px;
  font-family: inherit;
  color: #1a1a1a;
  cursor: pointer;

  &:hover { background: #f5f5f4; }
}

.body {
  padding: 8px;
}

.empty {
  padding: 32px 20px;
  text-align: center;
  font-size: 12px;
  color: #999;
}

.list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

li {
  padding: 10px 12px;
  background: #fff;
  border: 1px solid transparent;
  border-radius: 5px;
  cursor: pointer;
  transition: all 0.15s;

  &:hover {
    background: #f5f5f4;
  }

  &.active {
    background: #1a1a1a;
    color: #fff;

    .node { color: rgba(255, 255, 255, 0.5); }
    .type { background: rgba(255, 255, 255, 0.15); color: #fff; }
    .edit { border-color: rgba(255, 255, 255, 0.4); color: rgba(255, 255, 255, 0.8); &:hover { color: #fff; border-color: #fff; } }
    .del { color: rgba(255, 255, 255, 0.6); &:hover { color: #fff; } }
  }
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;

  &.sub {
    margin-top: 3px;
    font-size: 11px;
  }
}

.actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.edit {
  background: none;
  border: 1px solid #d8d8d6;
  border-radius: 3px;
  color: #6b6b6b;
  font-size: 10px;
  padding: 1px 8px;
  cursor: pointer;
  font-family: inherit;
  white-space: nowrap;

  &:hover {
    border-color: #1a1a1a;
    color: #1a1a1a;
  }
}

.name {
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.type {
  font-size: 10px;
  padding: 2px 6px;
  background: #f5f5f4;
  border-radius: 3px;
  color: #6b6b6b;
  letter-spacing: 0.04em;
}

.node {
  color: #999;
  font-family: 'SF Mono', Menlo, Consolas, monospace;
  font-size: 10px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.del {
  background: none;
  border: none;
  color: #999;
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
  font-family: inherit;

  &:hover { color: #c4314b; }
}
</style>
