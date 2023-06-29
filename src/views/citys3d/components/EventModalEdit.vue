<template>
    <div class="content-one">
        <template v-if="canEdit">
            <div class="box-wrapper">
                <div v-if="currentData.text" class="modal-content">
                    <p>{{ currentData.title }}</p>
                    <div class="btn-group">
                        <template v-if="!showConfirmDelete">
                            <span class="delete-btn" @click="handleClickDelete">{{ $t('btn.delete') }}</span>
                            <PanelButton :has-icon="false" @click="handleClickEdit">{{ $t('btn.edit') }}</PanelButton>
                        </template>
                        <template v-else>
                            <span class="confirm-delete-btn" @click="handleClickConfirmDelete">{{ $t('btn.confirmDelete')
                            }}</span>
                        </template>
                    </div>
                </div>
                <DashBox v-else-if="modalShow">
                    <div class="tips-text">{{ $t('eventModalEdit.tipText1') }}</div>
                </DashBox>
                <PanelButton v-else @click="handleClickModalShow">{{ $t('eventModalEdit.tipText2') }}</PanelButton>
            </div>
            <p class="content-tips">
                <span> {{ $t('eventModalEdit.tipText3') }} </span>
                <span class="icon-wrapper">
                    <svg-icon icon-class="tips" />
                    <div class="tips-text">
                        {{ $t('eventModalEdit.tipText4') }}
                        <br>
                        {{ $t('eventModalEdit.tipText5') }}
                        <br> {{ $t('eventModalEdit.tipText6') }}
                        <br>
                        <br>{{ $t('eventModalEdit.tipText7') }} <br>{{ $t('eventModalEdit.tipText8') }}
                        <br>{{ $t('eventModalEdit.tipText9') }}
                        <br>
                        <br>{{ $t('eventModalEdit.tipText10') }} <br>{{ $t('eventModalEdit.tipText11') }} <br>{{
                            $t('eventModalEdit.tipText12') }}<br>{{ $t('eventModalEdit.tipText13') }}
                    </div>
                </span>
            </p>
        </template>
        <template v-else>
            <div class="disable-edit">{{ $t('eventModalEdit.tipText14') }}</div>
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
            text-align: center;;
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

    .disable-edit {
        color: #707070;
        font-size: 0.2rem;
        padding: 0.5rem 0;
        text-align: center;
    }

}
</style>
