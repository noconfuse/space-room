# 场景配置

## 数据结构

```js
{
  cities: [{ id, name, desc, createdAt }],
  currentCityId: '',
  currentSceneId: '',
  sceneConfig: {
    [sceneId]: {
      sceneId,
      type: 'main' | 'child',
      name: '',
      modelLinkUrl: '',
      hdrPic: '',
      toneMapping: 1 | 4,
      toneMappingExposure: 0 ~ 2,
      lightOpen: 0 | 1,
      ambientColor: '#ffffff',
      ambientIntensity: 0 ~ 4,
      directColor: '#ffffff',
      directIntensity: 0 ~ 4,
      cameraPosition: { x, y, z } | null,
      groundNode: '',
      currentNodeInEdit: '',
      hideNodes: [],
      eventList: {
        [nodeName]: {
          type: 1 | 2 | 3,
          name: '',
          order: 1,
          modalContent: { title: '', text: '' },
          jumpContent: { toSceneId: '' },
          seniorContent: {
            questionList: [{ text, answer }],
            audioUrl: ''
          }
        }
      }
    }
  }
}
```

## 事件类型

- `1` 弹窗 — 展示富文本卡片
- `2` 跳转 — 切换到另一场景
- `3` 问答 — 问题列表，点击展示答案

## 编辑器与引擎的交互

`SceneEngine` 封装了 Three.js，Vue 通过 `SceneViewer` 访问：

```js
viewerRef.applyConfig(scene)        // 应用场景配置
viewerRef.setPickType(0 | 1 | 2)    // 0: 选择节点 1: 拾取点 2: 拾取相机
viewerRef.pickNode(x, y)            // 在屏幕坐标处拾取节点
viewerRef.moveCamera(obj, point, d) // 平滑移动相机
viewerRef.setControllerEnable(bool)
```

引擎通过 viewer 上报事件：

- `select` — 选中节点（编辑器模式）
- `pick-point` — 拾取了坐标点（编辑器模式）
- `pick-camera` — 拾取了相机位置（编辑器模式）
- `model-added` — 节点树就绪
- `load-progress` — `{ type, loaded, total }`