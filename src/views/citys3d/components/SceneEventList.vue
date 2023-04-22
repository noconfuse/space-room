<template>
    <div class="menu-panel sceneEvents">
        <div class="panel-title">
            场景事件
        </div>
        <div class="panel-content">
            <div class="event-title">
                <span>事件名称</span>
                <span>类型</span>
            </div>
            <div v-for="event in currentEventList" :class="['event-item',currentNodeInEdit==event.nodeName?'active':'' ]" @click="handleChooseEvent(event)">
                <span>{{ event.name }}</span>
                <span>{{ getEventType(event) }}</span>
            </div>
        </div>
    </div>
</template>
<script>
import store from '@/store';

export default {
    data() {
        return {};
    },
    computed: {
        currentEventList() {
            const currentScene = store.getters.currentScene;
            if (!currentScene) return [];
            const events = Object.keys(currentScene.eventList).map(key => {
                const event = currentScene.eventList[key];
                event.nodeName = key;
                return event;
            });
            return events.sort((a, b) => a.order - b.order);
        },
        currentNodeInEdit() {
            return store.getters.currentNodeInEdit;
        }
    },
    methods: {
        getEventType(event) {
            if (event.type === 1) {
                return '弹窗';
            } else if (event.type === 2) {
                return '跳转';
            } else {
                if (event.seniorContent.type == 1) {
                    return '智能问答';
                } else {
                    return '空间音频';
                }
            }
        },
        handleChooseEvent(item) {
            store.dispatch('citys/setNodeInEdit', item.nodeName);
        }
    }
};
</script>
<style lang="scss">
.sceneEvents{
    margin-top: 0.15rem;
    flex: 1;
    .panel-title{
        font-size: 0.22rem;
        padding: 0.14rem 0 ;
        position: relative;
        text-align: center;
        &:after{
            content: '';
            position: absolute;
            bottom: 0;
            left: 50%;
            transform: translateX(-50%);
            width: 3rem;
            height: 0;
            border: 0.01rem solid #3D3D3D;
        }
    }
    .panel-content{
        padding: 0 0.04rem;
        .event-title{
            font-size: 0.2rem;
            padding: 0.13rem 0.16rem 0.08rem 0.26rem;
            span:last-child{
                text-align: center;
                width: 0.72rem;
            }
            display: flex;
            justify-content: space-between;
        }
        .event-item{
            height: 0.4rem;
            font-size: 0.18rem;
            border-radius: 0.05rem;
            padding: 0.08rem 0.16rem 0.08rem 0.26rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
            span:last-child{
                text-align: center;
                width: 0.72rem;
            }
            &:hover{
                background: rgba(255,255,255,0.23);
            }
            &.active{
                background: #4948FF;
            }
        }

    }
}
</style>
