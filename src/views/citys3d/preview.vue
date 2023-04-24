<template>
    <div>
        <iframe id="sceneIframe" :src="iframeUrl" />
        <div class="btn-group">
                <div class="backBtn">
                    <svg-icon icon-class="arrow-back" />
                    <span>退出预览</span>
                </div>
                <div class="submitBtn" @click="handleSubmit">
                    <svg-icon icon-class="upload-w" />
                    <span>提交审核</span>
                </div>

            </div>
    </div>
</template>
<script>
import store from '@/store';

export default {
    data() {
        return {
            iframeLoaded: false,
            iframeUrl: process.env.VUE_APP_IFRAME_PREVIEW_URL
        };
    },
    computed: {
        sceneConfig() {
            return store.getters.sceneConfig;
        }
    },
    mounted() {
        this.initListener();
    },
    methods: {
        initListener() {
            window.addEventListener('message', (event) => {
                const { eventType } = event.data;
                if (eventType == 'ready') {
                    // 传入当前场景配置
                    this.iframeLoaded = true;
                    this.dispatchIframeEvent('him_preview', { ...this.currentScene });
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
        },
        handleSubmit() {

        }
    }
};
</script>
<style lang="scss" scoped>
#sceneIframe {
    position: fixed;
    width: 100%;
    height: 100%;
    top: 0;
    left: 0;
    border: 0;
}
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
        cursor: pointer;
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
}
</style>
