<template>
  <div class="nodes">
    <div class="head">
      <span class="title">节点列表</span>
      <span class="count">{{ flatCount }}</span>
    </div>
    <div class="body">
      <div v-if="tree.length === 0" class="empty">
        模型加载完成后会显示节点
      </div>
      <ul v-else class="tree">
        <SceneNodeItem
          v-for="node in tree"
          :key="node.uuid"
          :node="node"
          :depth="0"
          @select="$emit('select', $event)"
        />
      </ul>
    </div>
  </div>
</template>

<script setup>
import { computed, watch, provide, nextTick } from 'vue';
import { useSceneStore } from '@/store/scene';
import SceneNodeItem from './SceneNodeItem.vue';

defineEmits(['select']);

const sceneStore = useSceneStore();
const tree = computed(() => sceneStore.currentNodeList || []);

// 节点组件注册表：uuid -> { open }，供「3D 选中 → 列表自动展开」使用
const nodeRefs = new Map();
provide('nodeRefs', nodeRefs);

const flatCount = computed(() => {
  let count = 0;
  const walk = (nodes) => {
    nodes.forEach((n) => {
      count++;
      if (n.children?.length) walk(n.children);
    });
  };
  walk(tree.value);
  return count;
});

// 在节点树中按名称查找从根到目标节点的路径
const findPath = (nodes, name, path = []) => {
  for (const n of nodes) {
    const next = [...path, n];
    if (n.name === name) return next;
    if (n.children?.length) {
      const res = findPath(n.children, name, next);
      if (res) return res;
    }
  }
  return null;
};

// 选中节点后（列表点击 / 3D 场景点击）：逐层展开祖先，并把目标行滚动到可视区。
// 每展开一层，下一层的组件才挂载注册，因此用 nextTick 接力。
const ensureVisible = (name) => {
  if (!name) return;
  const path = findPath(tree.value, name);
  if (!path) return;
  const target = path[path.length - 1];
  const expandStep = (i) => {
    if (i >= path.length - 1) {
      nextTick(() => {
        const el = document.querySelector(`.nodes [data-uuid="${target.uuid}"]`);
        el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      });
      return;
    }
    nodeRefs.get(path[i].uuid)?.open();
    nextTick(() => expandStep(i + 1));
  };
  expandStep(0);
};

// 列表点击选中 / 3D 场景选中都写入 store.currentNodeInEdit，统一在此联动
watch(
  () => sceneStore.currentScene?.currentNodeInEdit,
  (name) => {
    if (name) ensureVisible(name);
  }
);

// 模型重新加载后列表重建，恢复此前选中项的展开与滚动
watch(
  () => sceneStore.currentNodeList,
  (list) => {
    if (!list?.length) return;
    const name = sceneStore.currentScene?.currentNodeInEdit;
    if (name) nextTick(() => ensureVisible(name));
  }
);
</script>

<style lang="scss" scoped>
.nodes {
  color: #1a1a1a;
  border-top: 1px solid #e8e8e6;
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

.body {
  padding: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.empty {
  padding: 24px 20px;
  text-align: center;
  font-size: 12px;
  color: #999;
}

.tree {
  list-style: none;
  font-size: 12px;
  font-family: 'SF Mono', Menlo, Consolas, monospace;
}
</style>