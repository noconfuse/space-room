<template>
    <div class="content-two">
        <template v-if="canEdit">
            <div class="event-new">
                <span class="event-label">{{ $t('eventJump.title') }}</span>
                <PanelButton @click="handleAddScene">{{ $t('btn.addScene') }}</PanelButton>
            </div>

            <div v-if="currentData.title" class="modal-content">
                <p>{{ currentData.title }}</p>
                <div class="btn-group">
                    <template v-if="!showConfirmDelete">
                        <span class="delete-btn" @click="handleClickDelete"
                            >{{ $t('btn.clear') }}</span
                        >
                        <PanelButton :has-icon="false">{{ $t('btn.edit') }}</PanelButton>
                    </template>
                    <template v-else>
                        <span
                            class="confirm-delete-btn"
                            @click="handleClickConfirmDelete"
                            >{{ $t('btn.confirmClear') }}</span
                        >
                    </template>
                </div>
            </div>
            <ul v-else-if="childSceneExcudeSelf.length" class="scene-list">
                <li
                    v-for="scene in childSceneExcudeSelf"
                    :class="[
                        'scene-item',
                        currentData.toSceneId == scene.id ? 'active' : '',
                    ]"
                    @click="hanldeSelectScene(scene)"
                >
                    <span> {{ scene.name }} </span>
                    <svg-icon
                        v-if="currentData.toSceneId == scene.id"
                        icon-class="checked"
                    />
                </li>
                <div class="btn-group">
                    <PanelButton
                        :has-icon="false"
                        :disabled="!currentData.toSceneId"
                        @click="handleConfirmSelect"
                        >{{ $t('btn.confirm') }}</PanelButton
                    >
                    <span class="cancel-btn" @click="hanldeCancelSelect">
                        {{ $t('btn.cancel') }}
                    </span>
                </div>
            </ul>
            <div v-else class="empty-box">
                <p>{{ $t('eventJump.tipText1') }}</p>
            </div>
        </template>
        <template v-else>
            <div class="disable-edit">{{ $t('eventJump.tipText2') }}</div>
        </template>
    </div>
</template>
<script>
import store from '@/store';
import PanelButton from './PanelButton.vue';

export default {
    components: {
        PanelButton
    },

    data() {
        return { showConfirmDelete: false };
    },
    computed: {
        childSceneExcudeSelf() {
            const currentSceneId = store.getters.currentSceneId;
            const sceneConfigArr = [];
            Object.keys(store.getters.sceneConfig).forEach((scendId) => {
                sceneConfigArr.push({
                    ...store.getters.sceneConfig[scendId],
                    id: scendId
                });
            });
            const scenes = sceneConfigArr.filter(
                (c) => c.id !== currentSceneId
            );
            return scenes;
        },
        canEdit() {
            const currentModalContent = this.currentEvent.modalContent;
            const currentSeniorContent = this.currentEvent.seniorContent;
            return !currentModalContent.text && !currentSeniorContent.audioUrl && !currentSeniorContent.questionList.length;
        },
        currentEvent() {
            return store.getters.currentEvent;
        },
        currentData() {
            return this.currentEvent.jumpContent;
        }
    },
    methods: {
        handleAddScene() {
            store.dispatch('citys/setUploadModalShow', { replaceSceneId: '', show: true });
        },
        handleClickDelete() {
            this.showConfirmDelete = true;
        },
        handleClickConfirmDelete() {
            store.dispatch('citys/updateCurrentEventJump', {
                ...this.currentData,
                toSceneId: ''
            });
        },
        hanldeSelectScene(scene) {
            store.dispatch('citys/updateCurrentEventJump', {
                ...this.currentData,
                toSceneId: scene.id
            });
        },
        hanldeCancelSelect() {
            store.dispatch('citys/updateCurrentEventJump', {
                ...this.currentData,
                toSceneId: ''
            });
        },
        handleConfirmSelect() {
            this.$emit('close');
        }
    }
};
</script>
<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.content-two {
    .event-new {
        padding: 0.24rem 0 0.14rem 0.12rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: relative;
        .event-label {
            color: $tipText;
        }
        &:after {
            content: "";
            left: 0.12rem;
            width: 3.16rem;
            border: 0.01rem solid #3d3d3d;
            bottom: 0;
            position: absolute;
        }
    }

    .scene-list {
        max-height: 2.8rem;
        margin-top: 0.08rem;
        .scene-item {
            height: 0.4rem;
            line-height: 0.4rem;
            padding: 0 0.12rem;
            border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
            &:hover {
                background-color: rgba(255, 255, 255, 0.23);
            }
            &.active {
                background: #4948ff;
                .checked {
                    display: block;
                }
            }
            .checked {
                display: none;
            }
        }
        .btn-group {
            margin-top: 0.18rem;
            gap: 0.33rem;
            height: 0.31rem;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 0.14rem;
            .cancel-btn {
                cursor: pointer;
            }
        }
    }

    .modal-content {
        width: 100%;
        height: 1.02rem;
        background: rgba(255, 255, 255, 0.23);
        border-radius: 5px 5px 5px 5px;
        overflow: hidden;
        p {
            margin-top: 0.2rem;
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
    .empty-box {
        height: 2.9rem;
        display: flex;
        justify-content: center;
        align-items: center;
        color: #c4c4c4;
    }
    .disable-edit {
        color: #707070;
        font-size: 0.2rem;
        padding: 1.41rem 0;
        text-align: center;
    }
}
</style>
