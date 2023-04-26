<template>
    <div class="content-one">
        <template v-if="canEdit">
            <div class="box-wrapper">
            <div v-if="currentData.text" class="modal-content">
                <p>{{ currentData.title }}</p>
                <div class="btn-group">
                    <template v-if="!showConfirmDelete">
                        <span class="delete-btn" @click="handleClickDelete"
                            >删除</span
                        >
                        <PanelButton :has-icon="false" @click="handleClickEdit">编辑</PanelButton>
                    </template>
                    <template v-else>
                        <span
                            class="confirm-delete-btn"
                            @click="handleClickConfirmDelete"
                            >确认删除</span
                        >
                    </template>
                </div>
            </div>
            <DashBox v-else-if="modalShow">
                <div class="tips-text">请在右侧编辑框内上传文字和素材</div>
            </DashBox>
            <PanelButton v-else @click="handleClickModalShow"
                >创建并编辑内容</PanelButton
            >
        </div>
        <p class="content-tips">
            <span> 内容格式规范 </span>
            <span class="icon-wrapper">
                <svg-icon icon-class="tips" />
                <div class="tips-text">
                    支持 JPG\PNG 图片格式
                    <br>
                    宽度不超过 900px <br>单张图片体积不超过 1MB
                    <br>
                    <br>支持 MP4(H.264) 格式视频 <br>清晰度不小于 1080p
                    <br>视频体积不超过 100MB
                    <br>
                    <br>支持 MP3 格式音频 <br>码率 192 kbps <br>采样率
                    44.1kHz <br>音频体积不超过 5MB
                </div>
            </span>
        </p>
        </template>
        <template v-else>
            <div class="disable-edit">该节点已添加其他事件</div>
        </template>
    </div>
</template>
<script>
import store from '@/store';
import DashBox from './DashBox.vue';
import PanelButton from './PanelButton.vue';

export default {
    components: { DashBox, PanelButton },
    data() {
        return {
            showConfirmDelete: false
        };
    },
    computed: {
        currentEvent() {
            return store.getters.currentEvent;
        },
        currentData() {
            return store.getters.currentEvent.modalContent;
        },
        canEdit() {
            const currentJumpContent = this.currentEvent.jumpContent;
            const currentSeniorContent = this.currentEvent.seniorContent;
            return !currentJumpContent.toSceneId && !currentSeniorContent.audioUrl && !currentSeniorContent.questionList.length;
        },
        modalShow() {
            return store.getters.modalShow;
        }
    },

    methods: {
        handleClickDelete() {
            this.showConfirmDelete = true;
        },
        handleClickEdit() {
            store.dispatch('citys/setModalShow', true);
        },
        handleClickConfirmDelete() {
            store.dispatch('citys/updateCurrentEventModal', {
                title: '',
                text: ''
            });
        },
        handleClickModalShow() {
            store.dispatch('citys/setModalShow', true);
        }
    }
};
</script>
<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.content-one {
    position: relative;
    .box-wrapper {
        height: 1.04rem;
        margin-top: 0.15rem;
        display: flex;
        justify-content: center;
        align-items: center;

        .tips-text {
            color: $tipText;
        }

        .modal-content {
            width: 100%;
            height: 100%;
            background: rgba(255, 255, 255, 0.23);
            border-radius: 5px 5px 5px 5px;

            p {
                margin-top: 0.23rem;
                text-align: center;
            }

            .btn-group {
                margin-top: 0.1rem;
                gap: 0.33rem;
                height: 0.31rem;
                display: flex;
                justify-content: center;
                align-items: center;

                .delete-btn {
                    cursor: pointer;
                    color: #c4c4c4;
                }
                .confirm-delete-btn {
                    cursor: pointer;
                    color: #ff0000;
                }
            }
        }
    }

    .content-tips {
        padding-left: 0.13rem;
        margin-top: 0.15rem;
        color: #c4c4c4;

        .icon-wrapper {
            cursor: pointer;
            position: relative;

            &:hover {
                .tips-text {
                    display: block;
                }
            }

            .tips-text {
                display: none;
                left: 0.26rem;
                top: 0;
                width: 2.49rem;
                padding: 0.15rem;
                font-size: 0.16rem;
                line-height: 0.24rem;
                border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
                position: absolute;
                background: #3d3d3d;
            }
        }
    }

    .disable-edit{
        color: #707070;
        font-size: 0.2rem;
        padding: 0.5rem 0;
        text-align: center;
    }

}
</style>
