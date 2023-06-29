<template>
    <div v-if="currentData" class="content-three">
        <input id="uploadInput" type="file" accept=".mp3" @change="handleFileChange">
        <template v-if="!editType">
            <template v-for="category in eventCategories">
                <div
                    v-if="dataEventType && dataEventType !== category.type"
                    class="question-cate disable"
                >
                    <span>{{ category.name }}</span>
                    <span>{{ $t('eventSenior.tipText1') }}</span>
                </div>
                <div v-else class="question-cate">
                    <span>{{ category.name }}</span>
                    <div
                        v-if="dataEventType"
                        class="btn-group"
                    >
                        <span
                            v-if="confirmDeleteType == category.type"
                            class="confirm-delete-btn"
                            @click="confirmDelete(category.type)"
                            >{{ $t('btn.confirmDelete') }}</span
                        >
                        <span
                            v-else
                            class="delete-btn"
                            @click="deleteEvent(category.type)"
                            >{{ $t('btn.delete') }}</span
                        >
                        <PanelButton
                            :has-icon="false"
                            @click="editType = category.type"
                            >{{ $t('btn.edit') }}</PanelButton
                        >
                    </div>
                    <PanelButton v-else-if="canEdit"
                        @click="handleClickCreate(category.type)"
                        >{{ $t('btn.create') }}</PanelButton
                    >
                </div>
            </template>
            <div v-if="canEdit" class="box-more">{{ $t('eventSenior.tipText2') }}</div>
            <div v-else class="disable-edit">{{ $t('eventSenior.tipText3') }}</div>
        </template>
        <template v-else>
            <div v-if="currentData.type == 1" class="question-edit">
                <div class="question-title">
                    <span>{{ $t('eventSenior.categories[0]') }}</span>
                    <span class="icon-wrapper">
                        <svg-icon icon-class="tips" />
                        <div :class="`tips-text ${tipsError ? 'show' : ''}`">
                            · {{ $t('eventSenior.tipText4') }}<br>
                            · {{ $t('eventSenior.tipText5') }}<br>
                            · {{ $t('eventSenior.tipText6') }}
                        </div>
                    </span>
                </div>
                <div class="question-container">
                    <div v-if="currentData.questionList" class="question-list">
                        <template
                            v-for="(
                                question, index
                            ) in currentData.questionList"
                        >
                            <AutoSizeInput
                                v-if="index == editQuestionIndex"
                                :key="question.text"
                                :placeholder="$t('eventSenior.placeHoldText1')"
                                class="question-item-edit"
                                :value="question.text"
                                @blur="handleInputBlur"
                                @focus="handleInputFocus"
                            />
                            <div v-else class="question-item">
                                <span>{{ question.text }}</span>

                                <div class="question-mask">
                                    <span
                                        class="delete-btn"
                                        @click="deleteQuestion(index)"
                                        >{{ $t('btn.delete') }}</span
                                    >
                                    <span
                                        class="edit-btn"
                                        @click="editQuestion(index)"
                                        >{{ $t('btn.edit') }}</span
                                    >
                                    <span class="sort-icon">
                                        <img
                                            src="@/assets/images/sort_u.png"
                                            alt=""
                                        >
                                        <img
                                            src="@/assets/images/sort_d.png"
                                            alt=""
                                        >
                                    </span>
                                </div>
                            </div>
                        </template>
                    </div>
                    <div
                        v-if="currentData.questionList.length < 5"
                        class="addNew-btn"
                    >
                        <PanelButton @click="addNewQuestion"
                            >{{ $t('btn.newQuestion') }}</PanelButton
                        >
                    </div>
                </div>

                <div class="footer-btn">
                    <PanelButton :has-icon="false" @click="handleClickFinish(1)"
                        >{{ $t('btn.finish') }}</PanelButton
                    >
                </div>
            </div>
            <div v-else class="audio-edit">
                <div class="item-audio">
                    <div class="item-label">{{ $t('eventSenior.categories[1]') }}</div>
                    <div class="audio-name">
                        <span v-if="isUploading" class="audio-u-tip">{{ $t('eventSenior.tipText7') }}</span>
                        <template v-else>
                            <span class="audio-f">{{ filename }}</span>
                            <svg-icon icon-class="replace" class="icon-replace" @click="triggerUpload" />
                        </template>
                    </div>
                </div>
                <div class="item-audio">
                    <div class="item-label">{{ $t('eventSenior.label1') }}</div>
                    <div class="progress-wrapper">
                        <el-slider
                            v-model="sliderProgress"
                            class="slide-progress"
                            :show-tooltip="false"
                            :step="1"
                            :max="50"
                            :min="0"
                        />

                        <input
                            v-model="sliderProgress"
                            type="text"
                            class="progress-prompt"
                        >
                        <span> {{ $t('eventSenior.unit') }} </span>
                    </div>
                    <!-- <div class="progress-prompt">
                        <span :style="{left:sliderProgress+'%'}" class="prompt-l">{{ currentData.nearDistance }}米</span>
                        <span v-show="sliderProgress<80">50米</span>
                    </div> -->
                </div>
                <div class="btn-group">
                    <PanelButton v-if="currentData.audioUrl" :has-icon="false" @click="handleClickFinish(2)">{{ $t('btn.finish') }}</PanelButton>
                </div>
            </div>
        </template>
    </div>
</template>
<script>
import store from '@/store';
import PanelButton from './PanelButton.vue';
import AutoSizeInput from './AutoSizeInput.vue';
import { uploadPic } from '@/api/upload';
export default {
    components: {
        PanelButton,
        AutoSizeInput
    },

    data() {
        return {
            editQuestionIndex: -1,
            tipsError: false,
            editType: 0,
            confirmDeleteType: 0,
            isUploading: false,
            eventCategories: [
                {
                    name: this.$t('eventSenior.categories[0]'),
                    type: 1
                },
                {
                    name: this.$t('eventSenior.categories[1]'),
                    type: 2
                }
            ],
            filename: '',
            confirmAudioDelete: false
        };
    },
    computed: {
        sliderProgress: {
            set(rate) {
                store.dispatch('citys/updateCurrentEventSenior', {
                    ...this.currentData,
                    nearDistance: rate
                });
            },
            get() {
                return this.currentData.nearDistance;
            }
        },
        currentEvent() {
            return store.getters.currentEvent;
        },
        currentData() {
            return this.currentEvent.seniorContent;
        },
        dataEventType() {
            return this.currentData.type;
        },
        canEdit() {
            const currentModalContent = this.currentEvent.modalContent;
            const currentJumpContent = this.currentEvent.jumpContent;
            return !currentModalContent.text && !currentJumpContent.toSceneId;
        }
    },
    methods: {
        triggerUpload() {
            const uploadInput = document.getElementById('uploadInput');
            uploadInput.click();
        },
        async handleFileChange(event) {
            this.editType = 2;
            const file = event.target.files[0];
            if (!file) return;
            this.isUploading = true;
            const res = await uploadPic(file);
            this.isUploading = false;
            this.filename = file.name;

            const { data } = res;
            store.dispatch('citys/updateCurrentEventSenior', {
                ...this.currentData,
                type: 2,
                audioUrl: data
            });
        },
        handleClickCreate(type) {
            if (type == 2) {
                // 选择文件上传
                this.triggerUpload();
                return;
            }

            this.editType = type;
            store.dispatch('citys/updateCurrentEventSenior', {
                ...this.currentData,
                type: 1,
                questionList: [
                    {
                        text: ''
                    }
                ]
            });
            this.editQuestionIndex = 0;
        },
        deleteEvent(type) {
            this.confirmDeleteType = type;
        },

        confirmDelete() {
            store.dispatch('citys/updateCurrentEventSenior', {
                type: 0,
                questionList: [],
                audioUrl: '',
                nearDistance: 1
            });
        },
        handleInputFocus() {
            this.tipsError = false;
        },
        handleInputBlur(targetValue) {
            if (!targetValue) {
                this.tipsError = true;
                return;
            }
            const currentQuestionList = this.currentData.questionList;
            // 校验
            const questionInEdit = currentQuestionList[this.editQuestionIndex];
            questionInEdit.text = targetValue;
            store.dispatch('citys/updateCurrentEventSenior', {
                ...this.currentData,
                questionList: currentQuestionList
            });
            this.editQuestionIndex = -1;
        },
        addNewQuestion() {
            const currentQuestionList = this.currentData.questionList;
            // 校验
            const questionInEdit = currentQuestionList[this.editQuestionIndex];
            if (questionInEdit && !questionInEdit.text) {
                this.tipsError = true;
                return;
            }

            currentQuestionList.push({ text: '' });
            store.dispatch('citys/updateCurrentEventSenior', {
                ...this.currentData,
                questionList: currentQuestionList
            });
            this.editQuestionIndex = currentQuestionList.length - 1;
        },
        deleteQuestion(index) {
            const currentQuestionList = this.currentData.questionList;
            currentQuestionList.splice(index, 1);
            store.dispatch('citys/updateCurrentEventSenior', {
                ...this.currentData,
                questionList: currentQuestionList
            });
        },
        editQuestion(index) {
            this.editQuestionIndex = index;
        },
        validate() {
            const currentQuestionList = this.currentData.questionList;
            // 校验
            const questionInEdit = currentQuestionList[this.editQuestionIndex];
            if (questionInEdit && !questionInEdit.text) {
                this.tipsError = true;
                return false;
            }
            return true;
        },
        handleClickFinish(type) {
            if (type == 1) {
                const result = this.validate();
                if (!result) {
                    return;
                }
            } else if (type == 2) {
                if (!this.currentData.audioUrl) return;
            }
            this.$emit('close');
        }
    }
};
</script>
<style lang="scss" scoped>
.question-cate {
    height: 0.64rem;
    padding: 0.14rem 0.02rem 0.14rem 0.14rem;
    border-bottom: 0.01rem solid #3d3d3d;
    display: flex;
    justify-content: space-between;
    align-items: center;
    &.disable {
        color: #3d3d3d;
    }
    .btn-group {
        display: flex;
        justify-content: flex-end;
        align-items: center;
        .delete-btn {
            color: #707070;
            margin-right: 0.1rem;
            cursor: pointer;
        }
        .confirm-delete-btn {
            color: #ff0000;
            margin-right: 0.1rem;
            cursor: pointer;
        }
    }
}
.box-more {
    padding: 1.1rem 0;
    color: #c4c4c4;
    display: flex;
    justify-content: center;
    align-items: center;
}
.question-edit {
    .question-title {
        padding: 0.3rem 0.14rem 0.05rem 0.14rem;
        .icon-wrapper {
            cursor: pointer;
            position: relative;
            margin-left: 0.05rem;
            &:hover {
                .tips-text {
                    display: block;
                }
            }

            .tips-text {
                display: none;
                left: 0.26rem;
                top: 50%;
                width: 2.49rem;
                padding: 0.15rem;
                font-size: 0.16rem;
                line-height: 0.24rem;
                border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
                transform: translateY(-50%);
                position: absolute;
                background: #3d3d3d;
                z-index: 10;
                &.show {
                    display: block;
                }
            }
        }
    }
    .question-container {
        /* min-height: 3.66rem; */
    }
    .question-list {
        .question-item {
            width: 3.3rem;
            margin: 0.15rem auto 0;
            padding: 0.11rem 0.15rem 0.13rem 0.15rem;
            background: #f8f8f8;
            border-radius: 0.05rem;
            color: #121316;
            position: relative;
            overflow: hidden;

            &:hover {
                .question-mask {
                    display: flex;
                }
            }

            .question-mask {
                background: rgba(18, 19, 22, 0.8);
                right: 0;
                top: 0;
                width: 100%;
                position: absolute;
                align-items: center;
                justify-content: flex-end;
                display: none;
                .delete-btn {
                    margin-right: 0.2rem;
                    color: #c4c4c4;
                    cursor: pointer;
                }
                .edit-btn {
                    margin-right: 0.07rem;
                    color: #fff;
                    cursor: pointer;
                }
                .sort-icon {
                    width: 0.35rem;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    img {
                        width: 100%;
                        cursor: pointer;
                    }
                }
            }
        }
        .question-item-edit {
            width: 3.3rem;
            margin: 0.15rem auto 0;
            padding: 0.11rem 0.15rem 0.13rem 0.15rem;
        }
    }
    .addNew-btn {
        margin-top: 0.2rem;
        display: flex;
        justify-content: center;
    }
    .footer-btn {
        margin-top: 0.18rem;
        display: flex;
        justify-content: flex-end;
    }
}
.audio-edit {
    padding: 0 0.05rem;
    .item-label {
        margin: 0.3rem 0 0.2rem;
        padding-left: 0.07rem;
    }
    .audio-name{
        height: 0.4rem;
        line-height: 0.4rem;
        text-align: center;
        background: #3D3D3D;
        border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
        color: #C4C4C4;
        .audio-f{
            width: 2.68rem;
            margin-right: 0.1rem;
            display: inline-block;
        }
        .icon-replace{
            cursor: pointer;
        }

    }
    .btn-group {
        display: flex;
        justify-content: center;
        align-items: center;
        margin-top: 0.2rem;

    }
}
#uploadInput{
    visibility: hidden;
    height: 0;
}

.disable-edit{
        color: #707070;
        font-size: 0.2rem;
        padding: 0.5rem 0;
        text-align: center;
    }
</style>
<style lang="scss">
.audio-edit {

    .progress-wrapper {
        display: flex;
        justify-content: flex-start;
        align-items: center;
        .slide-progress {
            width: 2.7rem;
            .el-slider__runway {
                height: 0.2rem;
                border-radius: 0.1rem;
                overflow: hidden;
                margin: 0;
                .el-slider__bar {
                    height: 0.2rem;
                    background: #4948ff;
                }
                .el-slider__button-wrapper {
                    width: 0.2rem;
                    height: 0.2rem;
                    top: 50%;
                    transform: translate(-50%, -50%);
                    .el-slider__button {
                        background: #4948ff;
                        height: 0.2rem;
                        width: 0.2rem;
                        border: 0;
                        display: block;
                    }
                }
            }
        }
        .progress-prompt{
            width: 0.44rem;
            height: 0.28rem;
            outline: none;
            border: 0;
            background: #F8F8F8;
            border-radius: 0.03rem 0.03rem 0.03rem 0.03rem;
            text-align: center;
            margin: 0 0.05rem 0 0.1rem;

    }
    }
}
</style>
