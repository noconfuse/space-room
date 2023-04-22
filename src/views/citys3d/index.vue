<template>
    <div>
        <iframe id="sceneIframe" :src="iframeUrl" />
        <template v-if="!isPreview">
            <SideBarL />
            <SideBarR />
            <Toolbar />
            <UploadModal />
            <EventModal />
        </template>
        <template v-else>
            <div class="btn-group">
                <div class="backBtn">
                    <svg-icon icon-class="arrow-back" />
                    <span>退出预览</span>
                </div>
                <div class="submitBtn">
                    <svg-icon icon-class="upload" />
                    <span>提交审核</span>
                </div>

            </div>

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
import store from '@/store';
export default {
    name: 'Login',
    components: {
        SideBarL,
        SideBarR,
        Toolbar,
        UploadModal,
        EventModal
    },
    data() {
        return {
            iframeUrl: process.env.VUE_APP_IFRAME_EDIT_URL,
            iframeLoaded: false
        };
    },
    computed: {
        sceneConfig() {
            return store.getters.sceneConfig;
        },
        currentScene() {
            return store.getters.currentScene;
        },
        isPreview() {
            return store.getters.isPreview;
        }
    },
    watch: {
        currentScene: {
            deep: true,
            handler(newValue) {
                // TODO: 区分变化的字段
                if (!newValue || !this.iframeLoaded) {
                    return;
                }
                console.log(newValue, 1111);
                this.dispatchIframeEvent('him_update', { ...newValue });
            }
        },
        isPreview(b) {
            if (b) {
                this.dispatchIframeEvent('him_status', 1);
            } else {
                this.dispatchIframeEvent('him_status', 0);
            }
        }
    },

    mounted() {
        this.initListener();
    },
    methods: {
        initListener() {
            window.addEventListener('message', (event) => {
                const { eventType, data } = event.data;
                if (eventType == 'ready') {
                    // 传入当前场景配置
                    this.iframeLoaded = true;
                    this.dispatchIframeEvent('him_update', { ...this.currentScene });
                }
                if (eventType == 'onSelect') {
                    store.dispatch('citys/setNodeInEdit', data);
                }
                if (eventType == 'modelAdded') {
                    store.dispatch('citys/setCurrentNodeList', data);
                }
            });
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

</style>
<style lang="scss" scoped>
.btn-group{
    width: 100%;
    position: fixed;
    display: flex;
    justify-content: center;
    align-items: center;
    bottom: 0.5rem;
    .backBtn,.submitBtn{
        color: #fff;
        font-size: 0.2rem;
        width: 1.54rem;
        height: 0.51rem;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 0.35rem;
        svg{
            margin-right: 0.08rem;
        }
    }
    .backBtn{
        background: rgba($color: #000000, $alpha: 0.3);
        margin-right: 0.29rem;
    }
    .submitBtn{
        background: #4948FF;
    }
}</style>
