<template>
    <div>
        <div v-if="menuIsOpen" class="mask" @click="collposeSubMenu" />
        <div class="menu menu-panel" @click="expandSubMenu">
            <span class="menu-name">{{ $t('sceneList.menuName') }}</span>
            <span class="menu-value">{{ currentScene.name }}</span>
            <svg-icon :icon-class="menuIsOpen ? 'arrow-r' : 'arrow-d'" />
            <transition name="fade-transform" mode="out-in">
                <div v-show="menuIsOpen" class="menu-panel subMenu">
                    <div class="first-item">
                        <div class="menu-cate">{{ $t('sceneList.menuCate[0]') }}</div>
                        <div :class="`menu-item ${mainScene.id==currentScene.id?'active':''}`" @click="handleSwitchScene(mainScene)">
                            <span>{{ mainScene.name }}</span>
                            <span class="icon-group">
                                <span class="icon-wrapper" @click.stop="handleReplaceScene(mainScene)">
                                    <svg-icon
                                        icon-class="replace"
                                        class="icon-replace"
                                    />
                                    <span>{{ $t('btn.replace') }}</span>
                                </span>
                            </span>
                        </div>
                    </div>
                    <div class="devide-H" />
                    <div class="second-item">
                        <div class="menu-cate">{{ $t('sceneList.menuCate[1]') }}</div>
                        <div v-for="scene in childScene" :class="`menu-item ${scene.id==currentScene.id?'active':''}`" @click="handleSwitchScene(scene)">
                            <span v-if="editSceneId!==scene.id" class="menu-text">
                                {{ scene.name }}
                            </span>
                            <input v-else type="text" class="editInput" :value="scene.name" @click.stop="()=>{}" @blur="editSceneId=''" @input="handleInput(scene,$event)">
                            <span class="icon-group">
                                <span v-if="confirmDeleteSceneId==scene.id" class="confirm-delete-btn" @click.stop="handleConfirmDeleteScene(scene)">{{ $t('btn.confirmDelete') }}</span>
                                <template v-else>
                                    <span class="icon-wrapper" @click.stop="handleRename(scene)">
                                        <svg-icon icon-class="edit" />
                                        <span>{{ $t('btn.rename') }}</span>
                                    </span>
                                    <span class="icon-wrapper" @click.stop="handleReplaceScene(scene)">
                                        <svg-icon
                                            icon-class="replace"
                                            class="icon-replace"
                                        />
                                        <span>{{ $t('btn.replace') }}</span>
                                    </span>
                                    <span
                                        class="icon-wrapper"
                                        @click.stop="handleDeleteScene(scene)"
                                    >
                                        <svg-icon icon-class="delete" />
                                        <span>{{ $t('btn.delete') }}</span>
                                    </span>

                                </template>
                            </span>
                        </div>
                        <!-- <div class="menu-item">
                        东方明珠内部
                    </div>
                    <div class="menu-item">
                        上海环球金融中心100层
                    </div>
                    <div class="menu-item">
                        外白渡桥细节场景
                    </div> -->
                    </div>
                    <div class="third-item">
                        <PanelButton @click="handleAddScene"
                            >{{ $t('btn.addScene') }}</PanelButton
                        >
                    </div>
                </div>
            </transition>
        </div>
    </div>
</template>
<script>
import store from '@/store';
import PanelButton from './PanelButton.vue';

export default {
    components: { PanelButton },
    data() {
        return {
            menuIsOpen: false,
            editSceneId: '',
            confirmDeleteSceneId: ''
        };
    },
    computed: {
        mainScene() {
            const scenes = Object.values(store.getters.sceneConfig);

            return scenes.find((s) => s.type == 'main') || {};
        },
        childScene() {
            const scenes = Object.values(store.getters.sceneConfig);
            return scenes.filter((s) => s.type == 'child') || [];
        },
        currentScene() {
            const sceneConfig = store.getters.sceneConfig;
            const currentSceneId = store.getters.currentSceneId;
            console.log(sceneConfig, currentSceneId);
            return sceneConfig[currentSceneId] || {};
        }
    },
    created() {},
    destroy() {
        document.body.removeEventListener('click', this.collposeSubMenu);
    },
    methods: {
        expandSubMenu() {
            store.dispatch('citys/setNodeInEdit', '');
            this.menuIsOpen = true;
        },
        handleDeleteScene(scene) {
            this.confirmDeleteSceneId = scene.id;
        },
        handleConfirmDeleteScene(scene) {
            store.dispatch('citys/deleteSceneConfig', scene.id);
        },
        handleAddScene() {
            store.dispatch('citys/setUploadModalShow', {
                replaceSceneId: '',
                show: true
            });
        },
        collposeSubMenu() {
            this.confirmDeleteSceneId = '';
            this.menuIsOpen = false;
        },
        handleRename(scene) {
            this.editSceneId = scene.id;
        },
        handleInput(scene, event) {
            const targetValue = event.target.value;
            // TODO: 校验重复名称
            store.dispatch('citys/addSceneConfig', {
                sceneId: scene.id,
                config: {
                    ...scene,
                    name: targetValue
                }
            });
        },
        handleReplaceScene(scene) {
            store.dispatch('citys/setUploadModalShow', {
                replaceSceneId: scene.id,
                show: true
            });
        },
        handleSwitchScene(scene) {
            this.confirmDeleteSceneId = '';
            store.dispatch('citys/setCurrentSceneId', scene.id);
        }
    }
};
</script>
<style lang="scss" scoped>
.mask {
    position: absolute;
    background: transparent;
    width: 2000px;
    height: 2000px;
    top: -400px;
    left: -400px;
    z-index: 1;
}
.menu {
    padding: 0.12rem 0.22rem 0.12rem 0.17rem;
    display: flex;
    justify-content: space-between;
    font-size: 0.18rem;
    position: relative;
    z-index: 10;

    .menu-name {
        color: #707070;
    }
    .menu-value {
        flex: 1;
        padding-left: 0.15rem;
    }

    .subMenu {
        width: 4.1rem;
        padding: 0.16rem 0.15rem 0.22rem 0.15rem;
        top: 0;
        left: calc(100% + 0.1rem);
        position: absolute;
    }
    .devide-H {
        width: 3.5rem;
        height: 0;
        margin: 0.17rem auto;
        border: 0.01rem solid #3d3d3d;
    }

    .menu-cate {
        color: #707070;

        margin: 0.08rem 0 0.08rem;
        padding-left: 0.15rem;
    }

    .menu-item {
        height: 0.4rem;
        line-height: 0.4rem;
        border-radius: 0.05rem;
        padding: 0 0.15rem;
        display: flex;
        justify-content: space-between;
        align-items: center;
        &:hover {
            background: rgba(255, 255, 255, 0.23);
            .icon-group {
                display: block;
            }
        }
        &.active {
            background: #4948ff;
        }
        .icon-group {
            .icon-wrapper {
                position: relative;
                display: inline-block;
                height: 100%;
                margin-left: 0.15rem;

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
            display: none;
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
        .editInput{
            width: 2.04rem;
            height: 0.36rem;
            border-radius: 0.05rem ;
            background: #3d3d3d;
            outline: none;
            color: #fff;
            border: none;
        }
    }
    .third-item {
        margin-top: 0.42rem;
        display: flex;
        justify-content: center;
    }
}
</style>
