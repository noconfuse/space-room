<template>
    <div v-if="eventModalPosition" ref="domRef" class="menu-panel event-bind" :style="{ top: domPosition.y + 'px',left:domPosition.x+'px' }">
        <div class="panel-title">
            <span> 添加事件 </span>
            <svg-icon icon-class="close" class="icon-close" @click="handleClickClose" />
        </div>
        <div class="event-o">
            <span class="event-label">名称</span>
            <input type="text" placeholder="输入事件名称" :value="currentEvent.name" @input="handleInput">
        </div>
        <div class="event-c">
            <div class="event-label">选择事件类型</div>
            <div class="event-tabs">
                <div v-for="option in tabOptions" :class="[
                    'event-tabs-item',
                    option.type == currentEvent.type ? 'active' : '',
                ]" @click="handleSwitchTab(option)">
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
            tabOptions: [
                {
                    type: 1,
                    name: '弹窗'
                },
                {
                    type: 2,
                    name: '跳转'
                },
                {
                    type: 3,
                    name: '高级'
                }
            ],
            domPosition: { x: 0, y: 0 }
        };
    },

    computed: {
        eventModalPosition() {
            return store.getters.eventModalPosition;
        },
        currentEvent() {
            return store.getters.currentEvent;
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
        }

    },
    watch: {
        eventModalPosition(position) {
            if (!position) return;
            const domPosition = { ...position };
            this.$nextTick(() => {
                const selfHeight = this.$refs['domRef'].offsetHeight;
                // 限制自己不超过窗口
                if (position.y + selfHeight >= window.innerHeight) {
                    domPosition.y = window.innerHeight - selfHeight;
                }
                this.domPosition = domPosition;
            });
        }
    },

    methods: {
        handleClickClose() {
            store.dispatch('citys/setNodeInEdit', '');
            store.dispatch('citys/setEventModalPosition', '');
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

        >span {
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

}</style>
