<template>
    <div>
        <iframe id="sceneIframe" :src="iframeUrl" />
        <div class="btn-group">
                <div class="backBtn" @click="goBack">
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
import { getCityDetail, updateCityDetail } from '@/api/city3d';
import { Message } from 'element-ui';
export default {
    data() {
        return {
            iframeLoaded: false,
            iframeUrl: process.env.VUE_APP_IFRAME_PREVIEW_URL,
            uuid: this.$route.query.uuid
        };
    },
    computed: {
        sceneConfig() {
            return store.getters.sceneConfig;
        },
        cityDetail() {
            return store.getters.cityDetail;
        }
    },
    mounted() {
        window.addEventListener('message', this.onMessage);
        // getCityDetail(this.uuid).then(res => {
        //     const { modelText } = res.data;

        //     store.dispatch('citys/initSceneConfig', JSON.parse(modelText));
        // });
    },
    destroyed() {
        window.removeEventListener('message', this.onMessage);
    },
    methods: {
        onMessage(event) {
            const { eventType } = event.data;
            if (eventType == 'ready') {
                // 传入当前场景配置
                this.iframeLoaded = true;
                console.log(this.sceneConfig, 'sceneConfig');
                this.dispatchIframeEvent('him_preview', { ...this.sceneConfig });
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
        },
        async handleSubmit() {
            console.log(this.sceneConfig, 'sceneConfig');
            await updateCityDetail(this.uuid, {
                ...this.cityDetail,
                modelText: JSON.stringify(this.sceneConfig)
            });
            Message.success('提交成功');
        },
        goBack() {
            this.$router.go(-1);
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
