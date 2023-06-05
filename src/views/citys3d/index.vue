<template>
    <div>
        <iframe id="sceneIframe" :src="iframeUrl" />
        <template>
            <SideBarL />
            <SideBarR />
            <Toolbar />
            <UploadModal />
            <EventModal />
            <BindEvent />
        </template>

        <el-button type="primary" @click="$router.back()">返回</el-button>
    </div>
</template>

<script>
import SideBarL from './components/SideBarL.vue';
import SideBarR from './components/SideBarR.vue';
import Toolbar from './components/Toolbar.vue';
import UploadModal from './components/UploadModal.vue';
import EventModal from './components/EventModal.vue';
import BindEvent from './components/BindEvent.vue';
import { throttle } from '@/utils';
let loading;
import store from '@/store';
import { getCityDetail, getStagingDetail, stagingAdd } from '@/api/city3d';
export default {
    name: 'Login',
    components: {
        SideBarL,
        SideBarR,
        Toolbar,
        UploadModal,
        EventModal,
        BindEvent
    },
    data() {
        return {
            iframeLoaded: false,
            iframeUrl: process.env.VUE_APP_IFRAME_EDIT_URL,
            uuid: this.$route.query.uuid
        };
    },

    computed: {
        sceneConfig() {
            return store.getters.sceneConfig;
        },
        currentScene() {
            return store.getters.currentScene;
        },
        toolbarType() {
            return store.getters.toolbar.activeType;
        },
        currentSceneId() {
            return store.getters.currentSceneId;
        }
    },
    watch: {
        currentScene: {
            deep: true,
            handler(newValue) {
                if (!newValue || !this.iframeLoaded) {
                    return;
                }
                this.dispatchIframeEvent('him_update', { ...newValue });
            }
        },
        toolbarType(value) {
            if (value == 'point') {
                this.dispatchIframeEvent('him_active_pick', true);
            } else {
                this.dispatchIframeEvent('him_active_pick', false);
            }
        },
        sceneConfig: {
            deep: true,
            handler(config, oldValue) {
                if (oldValue) {
                    // 修改时保存
                    this.saveStaging();
                }
            }
        },
        currentSceneId() {
            this.saveStaging();
        }
    },

    async created() {
        if (JSON.stringify(this.sceneConfig) !== '{}') { // store中存在
            return;
        }
        const sceneData = localStorage.getItem(`sceneConfig_${this.uuid}`); // 从localstorage中拿
        let setted = false;
        if (sceneData) {
            try {
                const sceneContent = JSON.parse(sceneData);
                const { currentSceneId, config } = sceneContent;
                store.dispatch('citys/setSceneConfig', config);
                store.dispatch('citys/setCurrentSceneId', currentSceneId || this.$route.query.uuid);
                setted = true;
            } catch (error) {
                console.log(error);
            }
        }

        if (!setted) {
            const res = await getStagingDetail(); // 从服务端暂存接口拿
            const { dataContent } = res.data;
            if (dataContent) {
                const sceneContent = JSON.parse(dataContent);
                const { currentSceneId, config } = sceneContent;
                store.dispatch('citys/setSceneConfig', config);
                store.dispatch('citys/setCurrentSceneId', currentSceneId || this.$route.query.uuid);
                setted = true;
            }
        }

        if (!setted) {
            getCityDetail(this.uuid).then((res) => { // 从正式接口拿，没有当前场景id
                const { modelText } = res.data;
                const sceneConfig = JSON.parse(modelText).sceneConfig;
                store.dispatch('citys/setSceneConfig', sceneConfig);
            });
        }
    },

    mounted() {
        window.addEventListener('message', this.onMessage);
    },
    destroyed() {
        window.removeEventListener('message', this.onMessage);
    },
    methods: {
        saveStaging: throttle(function () {
            let cityDetailStore = {};
            try {
                cityDetailStore = JSON.parse(localStorage.getItem(`cityDetail_${this.uuid}`));
            } catch (error) {
                console.log(error);
            }
            const content = JSON.stringify({
                config: this.sceneConfig,
                currentSceneId: this.currentSceneId,
                cityDetailStore
            });
            localStorage.setItem(`sceneConfig_${this.uuid}`, content);
            stagingAdd(content);
        }, 300),
        onMessage(event) {
            const { eventType, data } = event.data;
            if (eventType == 'ready') {
                // 传入当前场景配置
                this.iframeLoaded = true;
                this.dispatchIframeEvent('him_update', {
                    ...this.currentScene
                });
            }
            if (eventType == 'onSelect') {
                store.dispatch('citys/setNodeInEdit', data);
            }
            if (eventType == 'modelAdded') {
                store.dispatch('citys/setCurrentNodeList', data);
            }
            if (eventType == 'onPickPoint') {
                store.dispatch('citys/setToolbarType', '');
                store.dispatch(
                    'citys/setNodeInEdit',
                    'point_' + JSON.stringify(data.point)
                );
            }
            if (eventType == 'assetsLoading') {
                if (!loading) {
                    loading = this.$loading({
                        lock: true,
                        text: 'Loading',
                        spinner: 'el-icon-loading',
                        background: 'rgba(0, 0, 0, 0.7)'
                    });
                }
                if (data.loaded == data.total) {
                    loading.close();
                    loading = undefined;
                }
            }
        },
        dispatchIframeEvent(action, data) {
            const iframe = document.getElementById('sceneIframe').contentWindow;
            iframe.postMessage(
                {
                    action,
                    data
                },
                this.iframeUrl
            );
        }
    }
};
</script>

<style lang="scss">
#sceneIframe {
    position: fixed;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    border: 0;
}
.menu-panel {
    width: 3.28rem;
    color: #f8f8f8;
    background: #121316;
    border-radius: 0.15rem 0.15rem 0.15rem 0.15rem;
    user-select: none;
}
.confirm-delete-btn {
    cursor: pointer;
    color: #ff0000;
    font-size: 0.16rem;
}
</style>
