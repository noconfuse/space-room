<template>
    <ul class="toolbar">
        <!-- <li class="toolbar-item default" @click="handleClickToolbar('default')" />
        <li class="toolbar-item rotate" @click="handleClickToolbar('rotate')" />
        <li class="toolbar-item move" @click="handleClickToolbar('move')" />
        <li class="toolbar-item zoom" @click="handleClickToolbar('zoom')" /> -->
        <li :class="`toolbar-item cameraSet ${toolbarType == 'cameraSet' ? 'active' : ''}`"
            @click="handleClickToolbar('cameraSet')" />
        <li :class="`toolbar-item point ${toolbarType == 'point' ? 'active' : ''}`" @click="handleClickToolbar('point')" />
        <li class="toolbar-item hide" @click="handleClickToolbar('hide')" />
    </ul>
</template>
<script>
import store from '@/store';
export default {
    data() {
        return {
            toastConfig: {
                show: false,
                text: ''
            }
        };
    },
    computed: {
        toolbarType() {
            return store.getters.toolbar.activeType;
        },
        currentScene() {
            return store.getters.currentScene;
        }
    },
    methods: {
        handleClickToolbar(type) {
            if (type == 'cameraSet') {
                if (!this.currentScene.groundNode) {
                    store.dispatch('citys/setToast', '若要添加初始视角，请先指定地面节点');
                    return;
                }
            }
            store.dispatch('citys/setToolbarType', type);
        }

    }
};
</script>
<style lang="scss" scoped>

.toolbar {
    position: fixed;
    bottom: 0.47rem;
    width: fit-content;
    display: flex;
    gap: 0.15rem;
    left: 50%;
    transform: translateX(-50%);

    .toolbar-item {
        width: 0.45rem;
        height: 0.45rem;
        background-size: cover;
        cursor: pointer;

        &.default {
            background: url('~@/assets/images/mouse_default.png') no-repeat 0 0 / 100% 100%;

            &.active {
                background: url('~@/assets/images/mouse_default_active.png') no-repeat 0 0 / 100% 100%;
            }

            &:hover {
                background: url('~@/assets/images/mouse_default_hover.png') no-repeat 0 0 / 100% 100%;
            }
        }

        &.rotate {
            background: url('~@/assets/images/mouse_rotate.png') no-repeat 0 0 / 100% 100%;

            &.active {
                background: url('~@/assets/images/mouse_rotate_active.png') no-repeat 0 0 / 100% 100%;
            }

            &:hover {
                background: url('~@/assets/images/mouse_rotate_hover.png') no-repeat 0 0 / 100% 100%;
            }
        }

        &.move {
            background: url('~@/assets/images/mouse_move.png') no-repeat 0 0 / 100% 100%;

            &.active {
                background: url('~@/assets/images/mouse_move_active.png') no-repeat 0 0 / 100% 100%;
            }

            &:hover {
                background: url('~@/assets/images/mouse_move_hover.png') no-repeat 0 0 / 100% 100%;
            }
        }

        &.zoom {
            background: url('~@/assets/images/mouse_zoom.png') no-repeat 0 0 / 100% 100%;

            &.active {
                background: url('~@/assets/images/mouse_zoom_active.png') no-repeat 0 0 / 100% 100%;
            }

            &:hover {
                background: url('~@/assets/images/mouse_zoom_hover.png') no-repeat 0 0 / 100% 100%;
            }
        }

        &.point {
            background: url('~@/assets/images/mouse_point.png') no-repeat 0 0 / 100% 100%;

            &.active {
                background: url('~@/assets/images/mouse_point_active.png') no-repeat 0 0 / 100% 100%;
            }

            &:hover {
                background: url('~@/assets/images/mouse_point_hover.png') no-repeat 0 0 / 100% 100%;
            }
        }

        &.hide {
            background: url('~@/assets/images/mouse_hide.png') no-repeat 0 0 / 100% 100%;

            &.active {
                background: url('~@/assets/images/mouse_hide_active.png') no-repeat 0 0 / 100% 100%;
            }

            &:hover {
                background: url('~@/assets/images/mouse_hide_hover.png') no-repeat 0 0 / 100% 100%;
            }
        }

        &.cameraSet {
            background: url('~@/assets/images/mouse_camera.png') no-repeat 0 0 / 100% 100%;

            &.active {
                background: url('~@/assets/images/mouse_camara_active.png') no-repeat 0 0 / 100% 100%;
            }

            &:hover {
                background: url('~@/assets/images/mouse_camera_hover.png') no-repeat 0 0 / 100% 100%;
            }
        }
    }
}</style>
