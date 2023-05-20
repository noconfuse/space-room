<template>
    <div ref="nodeMenu" class="menu-panel nodeMenu">
        <div class="panel-title">
            <span v-if="!isEditing" class="title-text">{{
                currentScene.name
            }}</span>
            <input v-else type="text" class="editInput">
            <!-- <PanelButton>新场景</PanelButton> -->
            <span class="icon-group">
                <span
                    :class="`icon-wrapper ${
                        currentScene.type == 'main' ? 'disbaled' : ''
                    }`"
                    @click="handleEdit"
                >
                    <svg-icon
                        v-if="currentScene.type == 'main'"
                        icon-class="edit-dis"
                    />
                    <svg-icon v-else icon-class="edit" />
                    <span>重命名</span>
                </span>
                <span class="icon-wrapper" @click="replaceSceneModel(currentScene.id)">
                    <svg-icon icon-class="replace" class="icon-replace" />
                    <span>替换</span>
                </span>
                <span
                    v-if="currentScene.type == 'child'"
                    class="icon-wrapper"
                    @click="handleDeleteScene"
                >
                    <svg-icon icon-class="delete" />
                    <span>删除</span>
                </span>
            </span>
        </div>
        <div ref="nodeContainer" class="panel-content">
            <div
                v-for="node in currentNodeList"
                :id="node.name"
                :key="node.name"
                class="menu-item"
                :style="{
                    height: nodesExpanded.includes(node.name)
                        ? 'auto'
                        : '0.48rem',
                }"
            >
                <div
                    :class="[
                        'menu-main',
                        currentNodeInEdit == node.name ? 'active' : '',
                    ]"
                    @click="handleChooseNode(node.name)"
                >
                    <svg-icon
                        v-if="node.children && node.children.length"
                        class="icon-expand"
                        :icon-class="
                            nodesExpanded.includes(node.name)
                                ? 'arrow-d'
                                : 'arrow-r'
                        "
                        @click="handleClickExpand(node.name, $event)"
                    />
                    <span class="menu-text">
                        {{ node.name }}
                    </span>
                    <span>
                        <svg-icon
                            v-if="currentGroundNode !== node.name"
                            icon-class="ground"
                            class="icon-ground"
                            @click="handleAddGroundNode(node.name, $event)"
                        />
                        <svg-icon
                            v-else
                            icon-class="ground-gray"
                            class="icon-ground"
                        />
                        <svg-icon
                            v-if="currentGroundNode == node.name"
                            icon-class="eye-gray"
                        />
                        <svg-icon
                            v-else-if="currentHideNodes.includes(node.name)"
                            icon-class="eye-close"
                            @click="handleOpenNode(node.name, $event)"
                        />
                        <svg-icon
                            v-else
                            icon-class="eye-solid"
                            @click="handleHideNode(node.name, $event)"
                        />
                    </span>
                </div>
                <div
                    v-if="node.children && node.children.length"
                    class="subMenu"
                >
                    <div
                        v-for="subNode in node.children"
                        :id="subNode.name"
                        :class="[
                            'subMenu-item',
                            currentNodeInEdit == subNode.name ? 'active' : '',
                        ]"
                        @click="handleChooseNode(subNode.name)"
                    >
                        <span class="menu-text">
                            {{ subNode.name }}
                        </span>
                        <svg-icon
                            v-if="
                                currentHideNodes.includes(node.name) ||
                                currentHideNodes.includes(subNode.name)
                            "
                            icon-class="eye-close"
                            @click="handleOpenNode(subNode.name, $event)"
                        />
                        <svg-icon
                            v-else
                            icon-class="eye-solid"
                            @click="handleHideNode(subNode.name, $event)"
                        />
                    </div>
                </div>
            </div>
        </div>
        <div class="panel-bottom">
            <div v-if="!currentGroundNode" class="ground-menu border-top empty">
                <svg-icon icon-class="ground-gray" class="icon-ground-gray" />
                <span> 指定场景中的地面 </span>
                <div class="ground-desc">
                    <div class="desc-title">指定地面</div>
                    <div class="desc-t">请选择一个节点，作为该场景的地面</div>
                </div>
            </div>
            <div v-else class="ground-menu border-top">
                <svg-icon icon-class="ground" class="icon-ground-gray" />
                <span class="menu-text"> {{ currentGroundNode }} </span>
                <span>
                    <span class="icon-wrapper" @click="handleRemoveGroundNode">
                        <svg-icon icon-class="replace" class="icon-replace" />
                        <span>替换</span>
                    </span>

                    <svg-icon
                        v-if="currentHideNodes.includes(currentGroundNode)"
                        class="icon-eye"
                        icon-class="eye-close"
                        @click="handleOpenNode(currentGroundNode, $event)"
                    />
                    <svg-icon
                        v-else
                        class="icon-eye"
                        icon-class="eye-solid"
                        @click="handleHideNode(currentGroundNode, $event)"
                    />
                </span>
            </div>
            <div class="border-top btn-group">
                <div @click="handleGoSetLanguage">
                    <svg-icon icon-class="language" />
                    <span>默认语言</span>
                </div>
                <div @click="handleClickPreview">
                    <svg-icon icon-class="share" />
                    <span>查看预览</span>
                </div>
            </div>
        </div>

    </div>
</template>
<script>
// import PanelButton from './PanelButton.vue';
import store from '@/store';
export default {
    components: {
        // PanelButton,
    },
    data() {
        return {
            isEditing: false,
            eventModalPosition: {
                y: 0,
                x: 0
            },
            nodesExpanded: []
        };
    },
    computed: {
        currentScene() {
            const config = store.getters.sceneConfig;
            const currentSceneId = store.getters.currentSceneId;
            return config[currentSceneId] || {};
        },
        currentHideNodes() {
            return this.currentScene.hideNodes || [];
        },
        currentGroundNode() {
            return this.currentScene.groundNode;
        },
        currentNodeInEdit() {
            return store.getters.currentNodeInEdit;
        },
        currentNodeList() {
            return store.getters.currentNodeList;
        }
    },
    watch: {
        currentNodeInEdit(nodeName) {
            if (!nodeName) return;
            this.$nextTick(() => {
                if (nodeName.startsWith('point')) { // 热点，
                    store.dispatch('citys/setEventModalPosition', {
                        x: window.innerWidth / 2 - 200,
                        y: 300
                    });

                    return;
                }
                const nodeMenu = this.$refs['nodeMenu'];
                const nodeContainer = this.$refs['nodeContainer'];
                const nodeInEditEle = nodeMenu.querySelector(`[id='${nodeName}']`);
                if (nodeInEditEle) {
                    // 判断点击节点是否在可视范围内
                    const nodeMenuBox = nodeMenu.getBoundingClientRect();
                    const nodeContainerBox = nodeContainer.getBoundingClientRect();
                    const nodeInEditEleBox = nodeInEditEle.getBoundingClientRect();

                    if (nodeInEditEleBox.y + nodeInEditEleBox.height < nodeContainerBox.y || nodeInEditEleBox.y > nodeContainerBox.y + nodeContainerBox.height) { // 超出
                        // 滚动条定位
                        nodeContainerBox.scrollTop += nodeInEditEleBox.y - nodeContainerBox.y - 300;
                        store.dispatch('citys/setEventModalPosition', {
                            x: nodeMenuBox.x + nodeMenuBox.width + 10,
                            y: 300
                        });
                    } else {
                        store.dispatch('citys/setEventModalPosition', {
                            x: nodeMenuBox.x + nodeMenuBox.width + 10,
                            y: nodeInEditEleBox.y
                        });
                    }
                }
            });
        }
    },
    created() {
        this.currentSceneId = this.$route.query.uuid;
        store.dispatch('citys/setCurrentSceneId', this.currentSceneId);
    },
    methods: {
        replaceSceneModel(scendId) {
            store.dispatch('citys/setUploadModalShow', {
                replaceSceneId: scendId,
                show: true
            });
            // store.dispatch('citys/updateCurrentScene',{})
        },
        handleEdit() {
            this.isEditing = true;
        },
        handleAddGroundNode(nodeName, event) {
            event.stopPropagation();
            store.dispatch('citys/setGroundNode', nodeName);
        },
        handleRemoveGroundNode() {
            store.dispatch('citys/setGroundNode', '');
        },
        handleOpenNode(nodeName, event) {
            event.stopPropagation();
            store.dispatch('citys/removeHideNode', nodeName);
        },
        handleHideNode(nodeName, event) {
            event.stopPropagation();
            store.dispatch('citys/addHideNode', nodeName);
        },
        handleClickExpand(node, event) {
            event.stopPropagation();
            const nodesExpanded = [...this.nodesExpanded];
            const index = nodesExpanded.indexOf(node);
            if (index > -1) {
                nodesExpanded.splice(index, 1);
            } else {
                nodesExpanded.push(node);
            }
            this.nodesExpanded = nodesExpanded;
        },

        handleChooseNode(nodeName) {
            if (nodeName == this.currentGroundNode) return;
            store.dispatch('citys/setNodeInEdit', nodeName);
        },

        handleDeleteScene() {
            store.dispatch('citys/deleteSceneConfig', this.currentSceneId);
        },
        handleClickPreview() {
            this.$router.push({ name: 'citysPreview', query: {
                uuid: this.$route.query.uuid
            } });
        },
        handleGoSetLanguage() {
            this.$router.replace({ name: 'citysPrepare', query: {
                isSetLang: true,
                uuid: this.$route.query.uuid
            } });
        }
    }
};
</script>
<style lang="scss" scoped>
@import "~@/styles/mixin.scss";

.nodeMenu {
    margin-top: 0.16rem;
    flex: 1;
    display: flex;
    justify-content: space-between;
    flex-direction: column;
    max-height: calc(100% - 0.84rem);

    .panel-title {
        font-size: 0.22rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.11rem;

        .title-text {
            padding-left: 0.09rem;
        }

        .editInput {
            width: 2.04rem;
            height: 0.36rem;
            padding-left: 0.09rem;
            border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
            background: #3d3d3d;
            outline: none;
            color: #fff;
            border: none;
        }
    }

    .panel-content {
        flex: 1;
        overflow: auto;
        font-size: 0.2rem;
        padding-bottom: 0.93rem;
        @include scrollBar();
        &::-webkit-scrollbar {
            width: 0px;
        }

        .menu-item {
            color: #ebebeb;
            overflow: hidden;
            .menu-main {
                padding: 0 0.13rem;
                line-height: 0.48rem;
                height: 0.48rem;
                display: flex;
                justify-content: space-between;
                align-items: center;
                &:hover {
                    background: rgba(255, 255, 255, 0.23);
                }
                &.active {
                    background: #4948ff;
                }
            }

            .icon-expand {
                font-size: 0.14rem;
                margin-right: 0.13rem;
            }
            .menu-text {
                flex: 1;
                @include textEllipis();
            }

            .icon-ground {
                margin-right: 0.15rem;
            }
            svg {
                cursor: pointer;
            }
            .subMenu {
                width: 100%;
                .subMenu-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    height: 0.4rem;
                    position: relative;
                    padding: 0 0.13rem 0 0.6rem;
                    &:hover {
                        background: rgba(255, 255, 255, 0.23);
                    }
                    &.active {
                        background: #4948ff;
                    }

                    &::before {
                        content: "";
                        width: 0rem;
                        border: 0.01rem solid #3d3d3d;
                        position: absolute;
                        left: 0.35rem;
                        top: 0;
                    }

                    &::after {
                        content: "";
                        width: 0.15rem;
                        height: 0rem;
                        border: 0.01rem solid #3d3d3d;
                        position: absolute;
                        top: 50%;
                        left: 0.35rem;
                    }

                    &:not(:last-child) {
                        &::before {
                            height: 0.4rem;
                        }
                    }
                    &:last-child {
                        &::before {
                            height: 0.2rem;
                        }
                    }
                }
            }
        }
    }

    .panel-bottom {
        .btn-group {
            font-size: 0.16rem;
            padding: 0.13rem 0.45rem 0.15rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
            >div{
                cursor: pointer;
            }
        }

        svg {
            margin-right: 0.1rem;
        }

        .ground-menu {
            padding: 0.11rem 0.19rem 0.13rem 0.15rem;

            display: flex;
            align-items: center;
            justify-content: space-between;
            position: relative;

            .menu-text {
                flex: 1;
            }
            .icon-replace,
            .icon-eye {
                cursor: pointer;
                &.icon-replace {
                    margin-right: 0.1rem;
                }
            }
            .icon-wrapper {
                position: relative;
                display: inline-block;
                height: 100%;
                margin-left: 0.15rem;

                &.disabled {
                    color: #707070;
                    pointer-events: none;
                }

                span {
                    display: none;
                    padding: 0.08rem;
                    width: fit-content;
                    background: rgba(255, 255, 255, 0.23);
                    border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
                    position: absolute;
                    left: 50%;
                    bottom: calc(100% + 0.15rem);
                    transform: translateX(-50%);
                    white-space: nowrap;
                    line-height: 1;
                }

                &:hover {
                    span {
                        display: inline-block;
                    }
                }
            }
            &.empty {
                justify-content: flex-start;
                color: #707070;
                .icon-ground-gray {
                    font-size: 0.2rem;
                }
            }
            svg {
                margin-right: 0.06rem;
            }
            .ground-desc {
                width: 2.94rem;
                padding: 0.15rem;
                background: #3d3d3d;
                border-radius: 0.05rem;
                bottom: 100%;
                left: 50%;
                transform: translate(-50%, -0.13rem);
                position: absolute;
                font-size: 0.16rem;
                text-align: center;
                color: #c4c4c4;
                .desc-title {
                    font-weight: bold;
                    margin-bottom: 0.05rem;
                }
            }
        }

        .border-top {
            position: relative;

            &::before {
                content: "";
                border: 0.01rem solid #3d3d3d;
                width: 3rem;
                height: 0;
                position: absolute;
                left: 50%;
                top: 0;
                transform: translateX(-50%);
            }
        }
    }
}

.icon-group {
    font-size: 0.14rem;

    .icon-wrapper {
        position: relative;
        display: inline-block;
        height: 100%;
        margin-left: 0.15rem;

        &.disabled {
            color: #707070;
            pointer-events: none;
        }

        span {
            display: none;
            padding: 0.08rem;
            width: fit-content;
            background: rgba(255, 255, 255, 0.23);
            border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
            position: absolute;
            left: 50%;
            top: calc(100% + 0.04rem);
            transform: translateX(-50%);
            white-space: nowrap;
            line-height: 1;
        }

        &:hover {
            span {
                display: inline-block;
            }
        }
    }

    svg {
        cursor: pointer;

        &.icon-replace {
            transform: scale(1.5);
        }

        &::after {
            content: "";
            position: absolute;
            width: 10px;
            height: 10px;
            background: red;
        }
    }
}
</style>
