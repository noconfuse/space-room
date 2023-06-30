<template>
    <div
        v-if="currentNodeInEdit && currentNodeList.length"
        ref="domRef"
        class="menu-panel event-bind"
        :style="{ top: domPosition.y + 'px', left: domPosition.x + 'px',opacity:domPosition.x?'1':'0'}"
    >
        <div class="panel-title">
            <span> {{ $t('bindEvent.title') }} </span>
            <svg-icon
                icon-class="close"
                class="icon-close"
                @click="handleClickClose"
            />
        </div>
        <div class="event-o">
            <span class="event-label">{{ $t('bindEvent.label1') }}</span>
            <input
                type="text"
                :placeholder="$t('bindEvent.placeHoldText1')"
                :value="currentEvent.name"
                @input="handleInput"
            >
        </div>
        <div class="event-c">
            <div class="event-label">{{ $t('bindEvent.label2') }}</div>
            <div class="event-tabs">
                <div
                    v-for="option in tabOptions"
                    :class="[
                        'event-tabs-item',
                        option.type == currentEvent.type ? 'active' : '',
                    ]"
                    @click="handleSwitchTab(option)"
                >
                    {{ option.name }}
                </div>
            </div>
        </div>
        <div class="event-tabs-content">
            <component :is="currentComName" @close="handleClickClose" />
        </div>
    </div>
</template>
<script>
import EventModalEdit from './EventModalEdit.vue';
import EventJumpEdit from './EventJumpEdit.vue';
import EventSeniorEdit from './EventSeniorEdit.vue';
import EventModal from './EventModal.vue';
import store from '@/store';
export default {
    components: {
        EventModalEdit,
        EventJumpEdit,
        EventSeniorEdit,
        EventModal
    },
    data() {
        return {
            eidtModalShow: false,
            showConfirmDelete: false,
            domPosition: { x: 0, y: 0 }
        };
    },

    computed: {
        tabOptions() {
            return [
                {
                    type: 1,
                    name: this.$t('bindEvent.tabTypes[0]')
                },
                {
                    type: 2,
                    name: this.$t('bindEvent.tabTypes[1]')
                },
                {
                    type: 3,
                    name: this.$t('bindEvent.tabTypes[2]')
                }
            ];
        },
        currentEvent() {
            return store.getters.currentEvent;
        },
        currentNodeInEdit() {
            return store.getters.currentNodeInEdit;
        },

        currentComName() {
            let comName = '';
            switch (this.currentEvent.type) {
                case 1:
                    comName = 'EventModalEdit';
                    break;
                case 2:
                    comName = 'EventJumpEdit';
                    break;
                default:
                    comName = 'EventSeniorEdit';
            }
            return comName;
        },
        currentNodeList() {
            return store.getters.currentNodeList;
        }
    },
    watch: {
        currentNodeList(nodeList) {
            this.$nextTick(() => {
                this.resetPosition();
            });
        },
        currentNodeInEdit(nodeName) {
            this.$nextTick(() => {
                this.resetPosition();
            });
        }
    },

    methods: {
        resetPosition() {
            if (!this.currentNodeInEdit || !this.currentNodeList.length) {
                return;
            }
            if (this.currentNodeInEdit.startsWith('point')) {
                // 热点，
                this.domPosition = {
                    x: window.innerWidth / 2 - 200,
                    y: 300
                };

                return;
            }
            const nodeContainer = document.getElementById('nodeContainer');
            const nodeInEditEle = document.querySelector(
                `[id='${this.currentNodeInEdit}']`
            );

            if (nodeInEditEle) {
                // 判断点击节点是否在可视范围内
                // const nodeMenuBox = nodeMenu.getBoundingClientRect();
                const nodeContainerBox = nodeContainer.getBoundingClientRect();
                const nodeInEditEleBox = nodeInEditEle.getBoundingClientRect();
                const x = nodeContainerBox.x + nodeContainerBox.width + 10;
                let y = 300;
                if (
                    nodeInEditEleBox.y + nodeInEditEleBox.height <
                        nodeContainerBox.y ||
                    nodeInEditEleBox.y >
                        nodeContainerBox.y + nodeContainerBox.height
                ) {
                    // 超出
                    // 滚动条定位
                    nodeContainer.scrollTop +=
                        nodeInEditEleBox.y - nodeContainerBox.y - 300;
                } else {
                    y = nodeInEditEleBox.y;
                }

                const selfHeight = this.$refs['domRef'].offsetHeight;
                // 限制自己不超过窗口
                if (y + selfHeight >= window.innerHeight) {
                    y = window.innerHeight - selfHeight;
                }

                this.domPosition = {
                    x: x,
                    y: y
                };
            }
        },
        handleClickClose() {
            store.dispatch('citys/setNodeInEdit', '');
            store.dispatch('citys/setModalShow', false);
        },

        handleSwitchTab(option) {
            store.dispatch('citys/updateCurrentEventType', option.type);
        },
        handleInput(event) {
            const value = event.target.value;
            store.dispatch('citys/updateCurrentEvent', {
                ...this.currentEvent,
                name: value
            });
        }
    }
};
</script>
<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.event-bind {
    width: 3.7rem;
    position: fixed;

    font-size: 0.18rem;

    .panel-title {
        padding: 0.2rem 0.18rem 0.2rem 0.22rem;
        display: flex;
        justify-content: space-between;
        align-items: center;

        > span {
            font-size: 0.2rem;
        }

        svg {
            cursor: pointer;
        }
    }

    .event-o {
        margin: 0.02rem 0 0.3rem;
        padding: 0 0.18rem 0 0.27rem;
        display: flex;
        align-items: center;

        .event-label {
            color: $tipText;
        }

        input {
            border-radius: 0.05rem 0.05rem 0.05rem 0.05rem;
            margin-left: 0.2rem;
            padding-left: 0.15rem;
            height: 0.4rem;
            line-height: 0.4rem;
            flex: 1;
            color: #121316;
            outline: none;
            background: #f8f8f8;
            border: 0;
        }
    }

    .event-c {
        .event-label {
            color: $tipText;
            margin-bottom: 0.18rem;
            padding-left: 0.27rem;
        }
    }

    .event-tabs {
        width: 3.43rem;
        height: 0.4rem;
        margin: 0 auto;
        background: #1c1c1f;
        border-radius: 0.09rem 0.09rem 0.09rem 0.09rem;
        display: flex;

        .event-tabs-item {
            flex: 1;
            height: 0.35rem;
            line-height: 0.35rem;
            text-align: center;
            cursor: pointer;

            &.active {
                background: rgba($color: #ffffff, $alpha: 0.3);
                box-shadow: 0rem 0.03rem 0.08rem 0.01rem rgba(0, 0, 0, 0.12);
                border-radius: 0.07rem 0.07rem 0.07rem 0.07rem;
                border: 0.01rem solid rgba(0, 0, 0, 0.04);
            }
        }
    }

    .event-tabs-content {
        padding: 0 0.14rem 0.25rem;
    }
}
</style>
