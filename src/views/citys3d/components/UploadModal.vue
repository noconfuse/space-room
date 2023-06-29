<template>
    <div v-if="uploadModalShow" class="uploadModal">
        <div v-if="showNameEdit" class="renameScene">
            <div class="title">{{ $t('uploadModal.label1') }}</div>
            <div class="inputWrapper">
                <input v-model="sceneName" type="text" :placeholder="$t('uploadModal.placeHoldText1')">
                <span v-if="inputError" class="error">
                    <svg-icon icon-class="alert" />
                    <span>{{ $t('uploadModal.tipText1') }}</span>
                </span>
            </div>
            <PanelButton :has-icon="false" @click="confirmResolve"
                >{{ $t('btn.confirm') }}</PanelButton
            >
        </div>
        <div v-else-if="loadingStatus == 1" class="progress">
            <div class="progressTips">{{ $t('eventSenior.tipText7') }}</div>
            <div class="progressBar">
                <div
                    class="progressStack"
                    :style="{ width: progressRate + '%' }"
                />
            </div>
        </div>
        <template v-else>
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
                <div class="upload-title">{{ $t('uploadModal.title') }}</div>
                <div class="upload-tips">{{ $t('uploadModal.tipText2') }}</div>
                <span class="upload-btn" icon="el-icon-plus">
                    <svg-icon icon-class="plus" />
                    {{ $t('uploadModal.tipText3') }}
                </span>
            </el-upload>
            <svg-icon
                icon-class="close"
                class="icon-close"
                @click="handleClickClose"
            />
        </template>
    </div>
</template>

<script>
import store from '@/store';
import { getRandomNum } from '@/utils/index';
import { abortUpload, multipartUpload } from '@/utils/oss-upload';
import { DEFAULT_SCENE_CONFIG } from '../constants';
import PanelButton from './PanelButton';

export default {
    components: {
        PanelButton
    },
    data() {
        return {
            progressRate: 0,
            loadingStatus: 0,
            confirmResolve: () => {},
            sceneName: '',
            showNameEdit: false,
            inputError: false
        };
    },
    computed: {
        uploadModalShow() {
            return store.getters.uploadModalShow;
        },
        replaceSceneId() {
            return store.getters.replaceSceneId;
        },
        replaceSceneConfig() {
            return store.getters.sceneConfig[this.replaceSceneId];
        },
        sceneConfig() {
            return store.getters.sceneConfig;
        }
    },
    methods: {
        confirmName() {
            this.nameConfirmed = true;
        },
        handleClickClose() {
            abortUpload();
            this.progressRate = 0;
            this.loadingStatus = 0;
            this.showNameEdit = false;
            store.dispatch('citys/setUploadModalShow', {
                replaceSceneId: '',
                show: false
            });
        },
        handleUpload(params) {
            const file = params.file;
            const proArr = [];
            const uploadPro = multipartUpload(file, (p) => {
                console.log(p);
                this.progressRate = Math.floor(p * 100);
            });
            this.loadingStatus = 1;
            proArr.push(uploadPro);

            if (!this.replaceSceneId) { // 新创建场景
                this.showNameEdit = true;
                const waitPro = new Promise((resolve) => {
                    this.confirmResolve = () => {
                        // 名字校验
                        const duplicate = Object.values(this.sceneConfig).find(scene => {
                            scene.name == this.sceneName;
                        });
                        if (duplicate) {
                            this.inputError = true;
                        } else {
                            resolve();
                        }
                    };
                }).then(() => {
                    this.showNameEdit = false;
                });
                proArr.push(waitPro);
            }

            Promise.all(proArr).then(([{ res }]) => {
                if (res.status === 200) {
                    const requestUrls = res.requestUrls[0];
                    const fileUrl = requestUrls.split('?')[0];
                    if (!this.replaceSceneId) {
                        const newSceneId = getRandomNum(6) + Date.now();

                        store.dispatch('citys/addSceneConfig', {
                            sceneId: newSceneId,
                            config: {
                                // TODO: 默认配置提取出来
                                ...DEFAULT_SCENE_CONFIG,
                                type: 'child',
                                name: this.sceneName,
                                modelLinkUrl: fileUrl,
                                id: newSceneId
                            }
                        });
                    } else {
                        store.dispatch('citys/addSceneConfig', {
                            sceneId: this.replaceSceneId,
                            config: {
                                ...this.replaceSceneConfig,
                                modelLinkUrl: fileUrl
                            }
                        });
                    }
                    this.loadingStatus = 0;
                    store.dispatch('citys/setUploadModalShow', {
                        replaceSceneId: '',
                        show: false
                    });
                }
            });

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
    z-index: 10;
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
    .renameScene {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        height: 100%;
        .title {
            font-size: 0.2rem;
            color: $tipText;
            margin-bottom: 0.1rem;
        }
        .inputWrapper {
            font-size: 0.18rem;
            position: relative;
            margin: 0.2rem auto;
            color: #121316;

            &.disabled {
                color: #707070;
                .error {
                    display: inline-block;
                }
            }

            .error {
                color: #ff0000;
                position: absolute;
                right: 0.15rem;
                top: 50%;
                transform: translateY(-50%);
                display: none;
                svg {
                    margin-right: 0.05rem;
                    font-size: 0.2rem;
                }
            }
        }
        input {
            width: 3.58rem;
            height: 0.48rem;
            border: 0;
            outline: 0;
            background: #f8f8f8;
            border-radius: 0.05rem;
            padding: 0 0.15rem;
            &::placeholder {
                color: #707070;
            }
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
