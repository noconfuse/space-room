<template>
    <div v-if="uploadModalShow" class="uploadModal">
        <div v-if="loadingStatus" class="progress">
            <div class="progressTips">上传中</div>
            <div class="progressBar">
                <div
                    class="progressStack"
                    :style="{ width: progressRate + '%' }"
                />
            </div>
        </div>
        <el-upload
            v-else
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
            <span class="upload-btn" icon="el-icon-plus">
                <svg-icon icon-class="plus" />
                点击选择文件
            </span>
        </el-upload>

        <svg-icon
            icon-class="close"
            class="icon-close"
            @click="handleClickClose"
        />
        <!-- 进度条 -->
    </div>
</template>

<script>
import store from '@/store';
import { getRandomNum } from '@/utils/index';
import { abortUpload, multipartUpload } from '@/utils/oss-upload';
import { DEFAULT_SCENE_CONFIG } from '../constants';

export default {
    data() {
        return {
            progressRate: 0,
            loadingStatus: 0
        };
    },
    computed: {
        uploadModalShow() {
            return store.getters.uploadModalShow;
        },
        replaceSceneId() {
            return store.getters.replaceSceneId;
        }

    },
    methods: {
        handleClickClose() {
            abortUpload();
            this.progressRate = 0;
            this.loadingStatus = 0;
            store.dispatch('citys/setUploadModalShow', { replaceSceneId: '', show: false });
        },
        async handleUpload(params) {
            console.log(params);
            const file = params.file;

            const { res } = await multipartUpload(file, (p) => {
                this.loadingStatus = 1; // 上传中
                this.progressRate = Math.floor(p * 100);
            });
            if (res.status === 200) {
                const requestUrls = res.requestUrls[0];
                const fileUrl = requestUrls.split('?')[0];

                if (!this.replaceSceneId) {
                    const newSceneId = getRandomNum(6) + Date.now();
                    store.dispatch('citys/addSceneConfig', {
                        sceneId: newSceneId,
                        config: { // TODO: 默认配置提取出来
                            ...DEFAULT_SCENE_CONFIG,
                            type: 'child',
                            name: file.name,
                            modelLinkUrl: fileUrl,
                            id: newSceneId
                        }
                    });
                } else {
                    const sceneConfig = store.getters.sceneConfig;
                    const replaceSceneConfig = sceneConfig[this.replaceSceneId];
                    store.dispatch('citys/addSceneConfig', {
                        sceneId: this.replaceSceneId,
                        config: {
                            ...replaceSceneConfig,
                            modelLinkUrl: fileUrl
                        }
                    });
                }
                this.loadingStatus = 0;
                store.dispatch('citys/setUploadModalShow', { replaceSceneId: '', show: false });
            }

            console.log(res);
            // 保存场景
        }
    }
};
</script>

<style lang="scss">
@import "~@/styles/variables.scss";

.uploadModal {
    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 7.12rem;
    height: 2.85rem;
    background-color: #3d3d3d;
    border-radius: 0.15rem;
    .icon-close {
        position: absolute;
        top: 0.2rem;
        right: 0.2rem;
        cursor: pointer;
    }
    .upload-area,
    .el-upload,
    .el-upload-dragger {
        width: 100%;
        height: 100%;
    }
    .el-upload-dragger {
        background-color: #3d3d3d;
        border: none;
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
            width: 1.43rem;
            height: 0.36rem;
            line-height: 0.36rem;
            font-size: 0.14rem;
            border-radius: 0.04rem 0.04rem 0.04rem 0.04rem;
            margin: 0.62rem auto;
            border: 0;
            display: block;
            color: #ffffff;
            background-color: #4948ff;
        }
    }
    .progress {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        height: 100%;
        .progressTips {
            font-size: 0.2rem;
            color: $tipText;
            margin-bottom: 0.1rem;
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
    /* position: absolute;
        left: 50%;
        top: 50%;
        transform: translate(-50%,-50%); */
}
</style>
