<template>
    <div>
        <iframe id="sceneIframe" :src="iframeUrl" />

        <div v-if="confirmModalShow" class="confirm-modal">
            <svg-icon
                icon-class="close"
                class="icon-close"
                @click="handleClickClose"
            />
            <div class="modal-title">提交该场景</div>
            <div class="modal-content">提交审核后，您将无法继续编辑该场景</div>
            <div class="modal-footer">
                <div class="btn-group">
                    <span class="btn-cancel" @click="handleClickClose"
                        >取消</span
                    >
                    <PanelButton :has-icon="false" @click="handleSubmit"
                        >确认提交</PanelButton
                    >
                </div>
            </div>
        </div>

        <div class="bottom">
            <div class="backBtn" @click="goBack">
                <svg-icon icon-class="arrow-back" />
                <span>退出预览</span>
            </div>
            <div class="submitBtn" @click="confirmModalShow = true">
                <svg-icon icon-class="upload-w" />
                <span>提交审核</span>
            </div>
        </div>
    </div>
</template>
<script>
import store from '@/store';
import { getCityDetail, getStagingDetail } from '@/api/city3d';
import { authorUpdate } from '@/api/city3d';
import { Message } from 'element-ui';
import PanelButton from './components/PanelButton.vue';
export default {
    components: { PanelButton },
    data() {
        return {
            iframeLoaded: false,
            iframeUrl: process.env.VUE_APP_IFRAME_PREVIEW_URL,
            cityDetailStore: {},
            confirmModalShow: false
        };
    },
    computed: {
        sceneConfig() {
            return store.getters.sceneConfig;
        },
        currentSceneId() {
            return store.getters.currentSceneId;
        },
        cityDetail() {
            return store.getters.cityDetail;
        },
        language() {
            return store.getters.language;
        },
        uuid() {
            return this.$route.query.uuid;
        }
    },
    created() {
        if (JSON.stringify(this.sceneConfig) !== '{}') {
            // store中存在
            return;
        }
        let setted = false;
        // 获取暂存数据
        const dataContent = localStorage.getItem(`sceneConfig_${this.uuid}`);

        if (dataContent) {
            try {
                const sceneContent = JSON.parse(dataContent);
                const { currentSceneId, config, cityDetailStore } = sceneContent;
                this.cityDetailStore = cityDetailStore;
                store.dispatch('citys/setSceneConfig', config);
                store.dispatch('citys/setCurrentSceneId', currentSceneId);
                setted = true;
            } catch (error) {
                console.log(error);
            }
        }

        const proArr = [getCityDetail(this.uuid)];
        if (!setted) {
            proArr.push(getStagingDetail());
        }

        Promise.all(proArr).then(([cityRes, stagingRes]) => {
            const { data } = cityRes;

            store.dispatch('citys/setCityDetail', { ...data });

            if (stagingRes) {
                const { dataContent } = stagingRes.data;
                if (dataContent) {
                    const sceneContent = JSON.parse(dataContent);
                    const { currentSceneId, config, cityDetailStore } = sceneContent;
                    this.cityDetailStore = cityDetailStore;
                    store.dispatch('citys/setSceneConfig', config);
                    store.dispatch('citys/setCurrentSceneId', currentSceneId);
                    setted = true;
                }
            }

            if (data.modelText) {
                const sceneDetail = JSON.parse(data.modelText);
                if (!setted) {
                    store.dispatch(
                        'citys/setSceneConfig',
                        sceneDetail.sceneConfig
                    );
                    setted = true;
                }
                store.dispatch('citys/setLanguage', sceneDetail.language);
            }
        });
    },
    mounted() {
        window.addEventListener('message', this.onMessage);
    },
    destroyed() {
        window.removeEventListener('message', this.onMessage);
    },
    methods: {
        handleClickClose() {
            this.confirmModalShow = false;
        },
        onMessage(event) {
            const { eventType } = event.data;
            if (eventType == 'ready') {
                // 传入当前场景配置
                this.iframeLoaded = true;
                this.dispatchIframeEvent('him_preview', {
                    config: this.sceneConfig,
                    currentSceneId: this.currentSceneId
                });
                this.dispatchIframeEvent('him_setLang', this.language);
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

            await authorUpdate(this.uuid, {
                ...this.cityDetail,
                ...this.cityDetailStore,
                modelText: JSON.stringify({
                    language: this.language,
                    sceneConfig: this.sceneConfig
                })
            });
            this.confirmModalShow = false;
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
.bottom {
    width: 100%;
    position: fixed;
    display: flex;
    justify-content: center;
    align-items: center;
    bottom: 0.5rem;
    pointer-events: none;
    .backBtn,
    .submitBtn {
        pointer-events: auto;
        color: #fff;
        font-size: 0.2rem;
        width: 1.54rem;
        height: 0.51rem;
        display: flex;
        justify-content: center;
        align-items: center;
        border-radius: 0.35rem;
        cursor: pointer;
        svg {
            margin-right: 0.08rem;
        }
    }
    .backBtn {
        background: rgba($color: #000000, $alpha: 0.3);
        margin-right: 0.29rem;
    }
    .submitBtn {
        background: #4948ff;
    }
}
.confirm-modal {
    width: 5.78rem;
    height: 2.35rem;
    background: #3d3d3d;
    border-radius: 0.15rem;
    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    .icon-close {
        position: absolute;
        top: 0.24rem;
        right: 0.24rem;
        cursor: pointer;
    }
    .modal-title {
        font-size: 0.2rem;
        color: #707070;
        text-align: center;
        margin-top: 0.4rem;
    }
    .modal-content {
        font-size: 0.22rem;
        margin-top: 0.2rem;
        text-align: center;
        color: #fff;
    }
    .modal-footer {
        margin-top: 0.4rem;
        .btn-group {
            display: flex;
            justify-content: center;
            align-items: center;
            color: #fff;
            font-size: 0.16rem;
            .btn-cancel {
                cursor: pointer;
                margin-right: 0.35rem;
                display: inline-block;
            }
        }
    }
}
</style>
