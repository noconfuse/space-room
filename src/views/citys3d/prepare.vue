<template>
    <div class="prepare-page">
        <img class="logo" src="@/assets/images/logo.png" alt="logo">
        <div v-if="loadingStatus==0" class="upload-container">
            <el-upload
                ref="uploadArea"
                class="upload-area"
                drag
                :auto-upload="true"
                :limit="1"
                :http-request="handleUpload"
                action
                accept=".glb,.gltf"
                :show-file-list="false"
            >
                <div class="upload-title">创建新的场景</div>
                <div class="upload-tips">拖拽上传 glTF 或 glb 模型文件</div>

                <PanelButton class="upload-btn">点击选择文件</PanelButton>
            </el-upload>
        </div>
        <div v-else-if="!languageSeted" class="language-block">
            <SetLanguage @next="handleNext" />
        </div>
        <div v-else class="prgress">
            <div class="progressTips">上传中</div>
            <div class="progressBar">
                <div
                    class="progressStack"
                    :style="{ width: progressRate + '%' }"
                />
            </div>
        </div>

    </div>
</template>

<script>
import { getCityDetail, getStagingDetail } from '@/api/city3d';
import store from '@/store';
import { multipartUpload } from '@/utils/oss-upload';
import PanelButton from './components/PanelButton.vue';
import SetLanguage from './components/SetLanguage.vue';
import { DEFAULT_SCENE_CONFIG } from './constants';
export default {
    components: { PanelButton, SetLanguage },
    data() {
        return {
            progressRate: 0,
            loadingStatus: 0,
            languageSeted: false,
            uuid: this.$route.query.uuid
        };
    },
    computed: {
        lang() {
            return store.getters.language;
        },
        isSetLang() {
            return this.$route.query.isSetLang;
        },

        cityDetail() {
            return store.getters.cityDetail;
        }
    },
    created() {
        if (this.isSetLang) {
            this.loadingStatus = 2;
            return;
        }
        let setted = false;

        // 获取暂存数据
        const dataContent = localStorage.getItem(`sceneConfig_${this.uuid}`);

        if (dataContent) {
            try {
                const sceneContent = JSON.parse(dataContent);
                const { currentSceneId, config } = sceneContent;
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

        Promise.all(proArr).then(([
             cityRes, stagingRes
        ]) => {
            const { data } = cityRes;

            store.dispatch('citys/setCityDetail', { ...data });

            if (stagingRes) {
                const { dataContent } = stagingRes.data;
                if (dataContent) {
                    const sceneContent = JSON.parse(dataContent);
                    const { currentSceneId, config } = sceneContent;
                    store.dispatch('citys/setSceneConfig', config);
                    store.dispatch('citys/setCurrentSceneId', currentSceneId);
                    setted = true;
                }
            }

            if (data.modelText) {
                const sceneDetail = JSON.parse(data.modelText);
                if (!setted) {
                    store.dispatch('citys/setSceneConfig', sceneDetail.sceneConfig);
                    setted = true;
                }
                store.dispatch('citys/setLanguage', sceneDetail.language);
                this.languageSeted = true;
            }
            if (setted) {
                this.$router.replace({
                    name: 'citys3d',
                    query: {
                        uuid: this.uuid
                    }
                });
            }
        });
    },
    methods: {
        handleNext() {
            this.languageSeted = true;
            if (this.loadingStatus == 2) {
                this.loadingStatus = 0;
                this.languageSeted = false;
                this.$router.push({
                    name: 'citys3d',
                    query: {
                        uuid: this.uuid
                    }
                });
            }
        },
        async handleUpload(params) {
            console.log(params);
            const file = params.file;
            const { res } = await multipartUpload(file, (p) => {
                this.loadingStatus = 1; // 上传中
                this.progressRate = Math.floor(p * 100);
            });
            if (res.status === 200) {
                this.loadingStatus = 2;
                const requestUrls = res.requestUrls[0];
                const fileUrl = requestUrls.split('?')[0];

                const { data } = res;
                let sceneConfig = {};
                sceneConfig[this.uuid] = {
                    ...DEFAULT_SCENE_CONFIG,
                    type: 'main',
                    name: this.cityDetail.cityName,
                    id: this.uuid,
                    modelLinkUrl: fileUrl
                };
                try {
                    sceneConfig = JSON.parse(data.modalText);
                } catch (error) {
                    console.log(error);
                }

                store.dispatch('citys/setSceneConfig', sceneConfig);

                if (!this.languageSeted) {
                    return;
                }
                this.$router.push({
                    name: 'citys3d',
                    query: {
                        uuid: this.uuid
                    }
                });
            }
        }
    }
};
</script>

<style lang="scss">
@import "~@/styles/variables.scss";

.prepare-page {
    position: relative;
    height: 100%;
    background-color: #121316;
    .logo {
        width: 1.77rem;
        height: 0.63rem;
        top: 0.77rem;
        left: 1.28rem;
        position: absolute;
        z-index: 10;
    }

    .upload-container {
        position: absolute;
        border-radius: 0.15rem 0.15rem 0.15rem 0.15rem;
        width: 7.12rem;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        .upload-area {
            width: 100%;
            .el-upload-dragger {
                height: 2.22rem;
                background: #3d3d3d;
                border: 0;
                position: static;
                overflow: auto;
            }
        }
        .upload-title {
            margin-top: 0.57rem;
            font-size: 0.2rem;
            color: $tipText;
        }
        .upload-tips {
            margin-top: 0.18rem;
            font-size: 0.22rem;
            line-height: 0.24rem;
            color: #ffffff;
        }
        .upload-btn {
            height: 0.36rem;
            font-size: 0.14rem;
            color: #ffffff;
            border: 0;
            border-radius: 0.04rem 0.04rem 0.04rem 0.04rem;
            background-color: #4948ff;
            position: absolute;
            bottom: -0.78rem;
            left: 50%;
            transform: translateX(-50%);
        }
    }
    .prgress {
        position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        .progressTips {
            font-size: 0.2rem;
            color: $tipText;
            text-align: center;
            margin-bottom: 0.35rem;
        }
        .progressBar {
            width: 6.59rem;
            height: 0.1rem;
            background: #959595;
            box-shadow: inset 0px 0.03rem 0.06rem 0.01rem rgba(0, 0, 0, 0.16);
            border-radius: 0.06rem 0.06rem 0.06rem 0.06rem;
            .progressStack {
                height: 100%;
                width: 50%;
                background: #4948ff;
                box-shadow: inset 0px 0.03rem 0.06rem 0.01rem
                    rgba(0, 0, 0, 0.16);
                border-radius: 0.06rem 0.06rem 0.06rem 0.06rem;
            }
        }
    }
    .language-block {
        padding-top: 2.16rem;
        padding-left: 1.28rem;
    }
}
</style>
