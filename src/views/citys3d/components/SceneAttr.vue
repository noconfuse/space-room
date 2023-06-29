<template>
    <div class="menu-panel sceneAttr">
        <input id="hdrUpload" type="file" accept=".hdr" :multiple="false" :limit="1" @change="updateFileList">
        <div class="panel-title">{{ $t('sceneAttr.title') }}</div>
        <div class="panel-content">
            <div class="attr-text">{{ $t('sceneAttr.label1') }}</div>
            <div class="attr-text">
                <span> {{ $t('sceneAttr.label2') }} </span>
                <PanelButton :has-icon="false" @click="chooseHdr">
                    <svg-icon icon-class="upload-w" />
                    <span>{{ $t('btn.upload') }}</span>
                </PanelButton>
            </div>
            <div class="attr-item">
                <span class="attr-label">{{ $t('sceneAttr.label3') }}</span>
                <div class="attr-value">
                    <el-radio-group v-model="toneMapping">
                        <el-radio :label="1">Linear</el-radio>
                        <el-radio :label="4">ACES Filmic</el-radio>
                    </el-radio-group>
                </div>
            </div>
            <div class="attr-item">
                <span class="attr-label">{{ $t('sceneAttr.label4') }}</span>
                <div class="attr-value">
                    <div class="progress-wrapper">
                        <el-slider
                            v-model="toneMappingExposure"
                            class="slide-progress"
                            :show-tooltip="false"
                            :step="0.1"
                            :max="1"
                            :min="0"
                        />

                        <input
                            v-model="toneMappingExposure"
                            type="text"
                            class="progress-prompt"
                        >
                    </div>
                </div>
            </div>
            <div class="attr-item">
                <span class="attr-label">{{ $t('sceneAttr.label5') }}</span>
                <div class="attr-value">
                    <div class="switch-wrapper">
                        <el-switch
                            v-model="lightOpen"
                            active-color="#4948FF"
                            inactive-color="#707070"
                            :active-value="1"
                            :inactive-value="0"
                        />
                        <span>{{ lightOpen ? $t('sceneAttr.radio1') :$t('sceneAttr.radio2') }}</span>
                    </div>
                </div>
            </div>
            <div :class="{ 'light-attr': !lightOpen }">
                <div class="attr-item">
                    <span class="attr-label">{{ $t('sceneAttr.label6') }}</span>
                    <div class="attr-value">
                        <div class="progress-wrapper">
                            <el-slider
                                v-model="ambientIntensity"
                                class="slide-progress"
                                :show-tooltip="false"
                                :step="0.1"
                                :max="4"
                                :min="0"
                            />

                            <input
                                v-model="ambientIntensity"
                                type="text"
                                class="progress-prompt"
                            >
                        </div>
                    </div>
                </div>
                <div class="attr-item">
                    <span class="attr-label">{{ $t('sceneAttr.label7') }}</span>
                    <div class="attr-value">
                        <div class="switch-wrapper">
                            <el-color-picker v-model="ambientColor" />
                        </div>
                    </div>
                </div>
                <div class="attr-item">
                    <span class="attr-label">{{ $t('sceneAttr.label8') }}</span>
                    <div class="attr-value">
                        <div class="progress-wrapper">
                            <el-slider
                                v-model="directIntensity"
                                class="slide-progress"
                                :show-tooltip="false"
                                :step="0.1"
                                :max="4"
                                :min="0"
                            />

                            <input
                                v-model="directIntensity"
                                type="text"
                                class="progress-prompt"
                            >
                        </div>
                    </div>
                </div>
                <div class="attr-item">
                    <span class="attr-label">{{ $t('sceneAttr.label9') }}</span>
                    <div class="attr-value">
                        <div class="switch-wrapper">
                            <el-color-picker v-model="directColor" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { uploadPic } from '@/api/upload';
import store from '@/store';
import PanelButton from './PanelButton.vue';
export default {
    components: {
        PanelButton

    },
    data() {
        return {};
    },
    computed: {
        toneMapping: {
            get() {
                const currentSceneId = store.getters.currentSceneId;
                const currentSceneConfig =
                    store.getters.sceneConfig[currentSceneId];
                if (!currentSceneConfig) {
                    return 1;
                }
                return currentSceneConfig.toneMapping;
            },
            set(value) {
                store.dispatch('citys/updateCurrentScene', {
                    toneMapping: value
                });
            }
        },
        toneMappingExposure: {
            get() {
                const currentSceneId = store.getters.currentSceneId;
                const currentSceneConfig =
                    store.getters.sceneConfig[currentSceneId];
                if (!currentSceneConfig) {
                    return 0.5;
                }
                return currentSceneConfig.toneMappingExposure;
            },
            set(value) {
                store.dispatch('citys/updateCurrentScene', {
                    toneMappingExposure: value
                });
            }
        },
        lightOpen: {
            get() {
                const currentSceneId = store.getters.currentSceneId;
                const currentSceneConfig =
                    store.getters.sceneConfig[currentSceneId];
                if (!currentSceneConfig) {
                    return 0;
                }
                return currentSceneConfig.lightOpen;
            },
            set(value) {
                store.dispatch('citys/updateCurrentScene', {
                    lightOpen: value
                });
            }
        },
        ambientIntensity: {
            get() {
                const currentSceneId = store.getters.currentSceneId;
                const currentSceneConfig =
                    store.getters.sceneConfig[currentSceneId];
                if (!currentSceneConfig) {
                    return 0.3;
                }
                return currentSceneConfig.ambientIntensity;
            },
            set(value) {
                store.dispatch('citys/updateCurrentScene', {
                    ambientIntensity: value
                });
            }
        },
        directIntensity: {
            get() {
                const currentSceneId = store.getters.currentSceneId;
                const currentSceneConfig =
                    store.getters.sceneConfig[currentSceneId];
                if (!currentSceneConfig) {
                    return 2;
                }
                return currentSceneConfig.directIntensity;
            },
            set(value) {
                store.dispatch('citys/updateCurrentScene', {
                    directIntensity: value
                });
            }
        },
        ambientColor: {
            get() {
                const currentSceneId = store.getters.currentSceneId;
                const currentSceneConfig =
                    store.getters.sceneConfig[currentSceneId];
                if (!currentSceneConfig) {
                    return '#ffffff';
                }
                return currentSceneConfig.ambientColor;
            },
            set(value) {
                store.dispatch('citys/updateCurrentScene', {
                    ambientColor: value
                });
            }
        },
        directColor: {
            get() {
                const currentSceneId = store.getters.currentSceneId;
                const currentSceneConfig =
                    store.getters.sceneConfig[currentSceneId];
                if (!currentSceneConfig) {
                    return '#fffff';
                }
                return currentSceneConfig.directColor;
            },
            set(value) {
                store.dispatch('citys/updateCurrentScene', {
                    directColor: value
                });
            }
        }
    },
    methods: {
        chooseHdr() {
            const input = document.getElementById('hdrUpload');
            input.click();
        },

        async updateFileList(event) {
            const file = event.target.files[0];
            const loading = this.$loading({
                lock: true,
                text: 'Loading',
                spinner: 'el-icon-loading',
                background: 'rgba(0, 0, 0, 0.7)'
            });
            const res = await uploadPic(file);
            loading.close();
            const { data } = res;
            document.getElementById('hdrUpload').value = null;
            store.dispatch('citys/updateCurrentHdrPic', data);
        }
    }
};
</script>

<style lang="scss">
#hdrUpload{
    height: 0;
    visibility: hidden;
}
.sceneAttr {
    flex: 1;
    .panel-title {
        font-size: 0.22rem;
        padding: 0.14rem 0;
        position: relative;
        text-align: center;
        &:after {
            content: "";
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 3rem;
            height: 0;
            border: 0.01rem solid #3d3d3d;
        }
    }
    .panel-content {
        padding: 0.03rem 0.16rem 0.3rem 0.3rem;
        .attr-text {
            margin-top: 0.16rem;
            font-size: 0.2rem;
            display: flex;
            justify-content: space-between;
        }
        .attr-item {
            margin-top: 0.16rem;
            display: flex;
            align-items: center;
            .attr-label {
                font-size: 0.18rem;
                width: fit-content;
                margin-right: 0.1rem;
            }
            .attr-value {
                flex: 1;
                font-size: 0.14rem;
                .el-radio-group {
                    display: flex;
                    justify-content: space-between;
                }
                .el-radio {
                    margin: 0;
                }
                .el-radio__label {
                    padding-left: 0.05rem;
                }
                .progress-wrapper {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    .slide-progress {
                        flex: 1;
                        margin-right: 0.1rem;
                        .el-slider__bar {
                            background: #4948ff;
                        }
                        .el-slider__button {
                            border-color: #4948ff;
                        }
                    }
                    .progress-prompt {
                        width: 0.44rem;
                        height: 0.28rem;
                        text-align: center;
                        background: #f8f8f8;
                        border-radius: 0.03rem;
                        outline: none;
                        border: 0;
                    }
                }
                .switch-wrapper {
                    display: flex;
                    align-items: center;
                    .el-switch {
                        margin-right: 0.1rem;
                    }
                }
            }
        }
        .light-attr {
            pointer-events: none;
            color: #3d3d3d;

            .progress-prompt {
                background: #707070 !important;
            }
            .el-slider__runway {
                background: #707070 !important;
                .el-slider__bar {
                    background: #3d3d3d !important;
                }
                .el-slider__button {
                    background: #3d3d3d !important;
                }
            }
            .el-color-picker__trigger {
                border-color: #707070 !important;
            }
            .el-color-picker__color-inner {
                background: #3d3d3d !important;
            }
        }
    }
}
</style>
