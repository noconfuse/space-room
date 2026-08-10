<template>
  <li :data-uuid="node.uuid">
    <div
      :class="['node-row', { active: isActive, hasChildren: node.children?.length }]"
      :style="{ paddingLeft: depth * 12 + 8 + 'px' }"
      @click="$emit('select', node.name)"
    >
      <span class="caret" @click.stop="toggle">
        {{ isOpen ? '▾' : '▸' }}
      </span>
      <span class="name">{{ node.name || '(未命名)' }}</span>
      <span class="row-actions">
        <button
          v-if="isActive || isHidden"
          class="icon-btn"
          :class="{ on: isHidden }"
          :title="isHidden ? '显示节点' : '隐藏节点'"
          @click.stop="toggleHide"
        >
          <svg v-if="isHidden" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
          </svg>
        </button>
        <button
          v-if="isActive || isGround"
          class="icon-btn"
          :class="{ on: isGround }"
          :title="isGround ? '取消地面（恢复自动）' : '设为地面节点'"
          @click.stop="toggleGround"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/>
          </svg>
        </button>
      </span>
    </div>
    <ul v-if="isOpen && node.children?.length">
      <SceneNodeItem
        v-for="child in node.children"
        :key="child.uuid"
        :node="child"
        :depth="depth + 1"
        @select="$emit('select', $event)"
      />
    </ul>
  </li>
</template>

<script setup>
import { ref, computed, inject, onMounted, onUnmounted } from 'vue';
import { useSceneStore } from '@/store/scene';

const props = defineProps({
  node: { type: Object, required: true },
  depth: { type: Number, default: 0 }
});
defineEmits(['select']);

const sceneStore = useSceneStore();
// 选中判断放到 item 内部读 store：点击时只有 active 变化的条目 re-render，
// 避免父列表因 currentNodeInEdit 依赖重建整棵 12324 节点的 vnode 树
const isActive = computed(
  () => sceneStore.currentScene?.currentNodeInEdit === props.node.name
);
// 当前节点是否被设为地面节点
const isGround = computed(
  () => sceneStore.currentScene?.groundNode === props.node.name
);
// 当前节点是否在隐藏名单中（隐藏后预览/编辑时均不可见）
const isHidden = computed(
  () => (sceneStore.currentScene?.hideNodes || []).includes(props.node.name)
);

const isOpen = ref(props.depth < 2);

const toggle = () => {
  isOpen.value = !isOpen.value;
};

// 隐藏 / 显示节点：写入 store.hideNodes（引擎监听后设置 visible）
const toggleHide = () => {
  const hideNodes = [...(sceneStore.currentScene?.hideNodes || [])];
  const idx = hideNodes.indexOf(props.node.name);
  if (idx >= 0) hideNodes.splice(idx, 1);
  else hideNodes.push(props.node.name);
  sceneStore.setHideNodes(hideNodes);
};

// 设为地面 / 取消地面（先选中节点在场景中确认形状，再点「设为地面」）
const toggleGround = () => {
  sceneStore.setGroundNode(isGround.value ? '' : props.node.name);
};

// 注册「强制展开」能力：3D 场景选中节点时，父列表逐层展开祖先节点
const nodeRefs = inject('nodeRefs', null);
onMounted(() => {
  nodeRefs?.set(props.node.uuid, {
    open: () => {
      isOpen.value = true;
    }
  });
});
onUnmounted(() => {
  nodeRefs?.delete(props.node.uuid);
});
</script>

<style lang="scss" scoped>
li {
  list-style: none;
}

ul {
  padding: 0;
  margin: 0;
}

.node-row {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px 4px 8px;
  border-radius: 3px;
  cursor: pointer;
  font-size: 11px;
  color: #1a1a1a;
  line-height: 1.6;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  &:hover {
    background: #f5f5f4;
  }

  &.active {
    background: #1a1a1a;
    color: #fff;
  }

  .caret {
    display: inline-block;
    width: 10px;
    font-size: 9px;
    color: #999;
    flex-shrink: 0;
  }

  &.active .caret {
    color: rgba(255, 255, 255, 0.6);
  }

  &:not(.hasChildren) .caret {
    visibility: hidden;
  }

  .name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .row-actions {
    display: flex;
    align-items: center;
    gap: 2px;
    flex-shrink: 0;
    margin-left: 4px;
  }

  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    padding: 0;
    border: none;
    background: transparent;
    color: #999;
    cursor: pointer;
    border-radius: 3px;

    svg {
      width: 14px;
      height: 14px;
      fill: currentColor;
    }

    &:hover {
      color: #1a1a1a;
      background: #f0f0ef;
    }

    &.on {
      color: #1a1a1a;
    }
  }

  &.active {
    .icon-btn {
      color: rgba(255, 255, 255, 0.55);

      &:hover {
        color: #fff;
        background: rgba(255, 255, 255, 0.12);
      }

      &.on {
        color: #fff;
      }
    }
  }
}
</style>