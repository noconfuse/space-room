<template>
    <div class="menu-panel sceneEvents">
        <div class="panel-title">{{ $t('sceneEvents.title') }}</div>
        <div class="panel-content">
            <div class="event-title">
                <span>{{ $t('sceneEvents.column1') }}</span>
                <span>{{ $t('sceneEvents.column2') }}</span>
            </div>
            <draggable
                v-model="currentEventList"
                :sort="true"
                group="eventList"
                force-fallback="true"
                animation="500"
            >
                <transition-group>
                    <div
                        v-for="(event, index) in currentEventList"
                        :key="`eventList_${index}`"
                        :class="[
                            'event-item',
                            currentNodeInEdit == event.nodeName||currentMissTypeNode==event.nodeName ? 'active' : '',
                        ]"
                        @click="handleChooseEvent(event)"
                    >
                        <span class="prefix">
                            <svg-icon v-if="event.missTypes.length" icon-class="alert" class="icon-alert" />
                            <svg-icon v-else icon-class="li" />
                        </span>
                        <span>{{ event.name }}</span>
                        <span>{{ getEventType(event) }}</span>
                        <div v-if="event.missTypes.length&&currentMissTypeNode == event.nodeName" class="panel-rebind">
                            <div class="title">{{ $t('sceneEvents.tipText1') }}</div>
                            <el-select v-if="event.missTypes.includes(2)" :placeholder="$t('sceneEvents.placeHoldText1')" class="p-select" :value="''" @change="handleToSceneSelect">
                                <el-option v-for="item in allScene" :key="`scene_${item.id}`" :value="item.id" :label="item.name" />
                            </el-select>
                            <el-select v-if="event.missTypes.includes(1)" :placeholder="$t('sceneEvents.placeHoldText2')" class="p-select" :value="event.nodeName" @change="handleBindNodeSelect">
                                <el-option v-for="node in allFlatNodeList" :key="`node_${node.name}`" :label="node.name" :value="node.name" />
                            </el-select>

                        </div>
                    </div>
                </transition-group>
            </draggable>
        </div>
    </div>
</template>
<script>
import store from '@/store';
import draggable from 'vuedraggable';

export default {
    components: {
        draggable
    },
    data() {
        return {
            currentMissTypeNode: ''
        };
    },
    computed: {
        currentScene() {
            return store.getters.currentScene;
        },
        currentEventList: {
            get() {
                const currentScene = store.getters.currentScene;
                if (!currentScene) return [];

                const events = Object.keys(currentScene.eventList).map(
                    (key) => {
                        const event = currentScene.eventList[key];
                        const missTypes = []; // 0 不丢失 1 丢失节点 2 丢失跳转场景;
                        if (!key.startsWith('point')) {
                            const include = this.allFlatNodeList.some(node => node.name == key);
                            if (!include) {
                                missTypes.push(1);
                            }
                            if (event.jumpContent.toSceneId) {
                                const include = this.allScene.some(scene => scene.id == event.jumpContent.toSceneId);
                                if (!include) {
                                    missTypes.push(2);
                                }
                            }
                        }
                        event.missTypes = missTypes;
                        event.nodeName = key;
                        return event;
                    }
                );
                return events.sort((a, b) => a.order - b.order);
            },
            set(eventList) {
                console.log(eventList);
                const events = {};
                eventList.forEach((event, index) => {
                    events[event.nodeName] = {
                        ...event,
                        order: index + 1
                    };
                });
                store.dispatch('citys/updateSceneEvents', events);
            }
        },
        currentNodeInEdit() {
            return store.getters.currentNodeInEdit;
        },
        currentNodeList() {
            return store.getters.currentNodeList;
        },
        allFlatNodeList() { // 扁平化之后nodeList
            const nodeList = [];
            // TODO: 去掉已经绑定事件的node
            this.currentNodeList.forEach(node => {
                nodeList.push(node);
                node.children.forEach(childNode => {
                    nodeList.push(childNode);
                });
            });
            return nodeList;
        },
        allScene() {
            const scenes = Object.values(store.getters.sceneConfig);
            return scenes;
        }
    },
    methods: {
        getEventType(event) {
            if (event.type === 1) {
                return this.$t('sceneEvents.eventType[0]');
            } else if (event.type === 2) {
                return this.$t('sceneEvents.eventType[1]');
            } else {
                if (event.seniorContent.type == 1) {
                    return this.$t('sceneEvents.eventType[2]');
                } else {
                    return this.$t('sceneEvents.eventType[3]');
                }
            }
        },
        handleBindNodeSelect(nodeId) {
            const missEvent = { ...this.currentScene.eventList[this.currentMissTypeNode] };
            const eventList = { ...this.currentScene.eventList };
            delete eventList[this.currentMissTypeNode];
            eventList[nodeId] = missEvent;
            store.dispatch('citys/updateSceneEvents', eventList);
        },
        handleToSceneSelect(toSceneId) {
            const eventList = { ...this.currentScene.eventList };
            eventList[this.currentNodeInEdit].jumpContent.toSceneId = toSceneId;
            store.dispatch('citys/updateSceneEvents', eventList);
        },
        handleChooseEvent(item) {
            if (item.missTypes.length) {
                this.currentMissTypeNode = item.nodeName;
                store.dispatch('citys/setNodeInEdit', '');
            } else {
                this.currentMissTypeNode = '';
                store.dispatch('citys/setNodeInEdit', item.nodeName);
            }
        }
    }
};
</script>
<style lang="scss">
.sceneEvents {
    margin-top: 0.15rem;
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
        padding: 0 0.04rem 0.2rem;
        .event-title {
            font-size: 0.2rem;
            padding: 0.13rem 0.16rem 0.08rem 0.26rem;
            span:last-child {
                text-align: center;
                width: 0.72rem;
            }
            display: flex;
            justify-content: space-between;
        }
        .event-item {
            height: 0.4rem;
            font-size: 0.18rem;
            border-radius: 0.05rem;
            padding: 0.08rem 0.16rem 0.08rem 0.26rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
            position: relative;
            span:first-child{
                width: 0.2rem;
                position: absolute;
                left: 0.04rem;
                top: 50%;
                transform: translateY(-50%);
                .icon-alert{
                    font-size: 0.2rem;
                }
            }

            span:last-child {
                text-align: center;
                width: 0.72rem;
            }
            &:hover {
                background: rgba(255, 255, 255, 0.23);
            }
            &.active {
                background: #4948ff;
            }
            .panel-rebind{
                position: absolute;
                top: 0;
                right: calc(100% + 0.04rem);
                width: 2.49rem;
                padding: 0.15rem;
                background: #121316;
                border-radius: 0.15rem;
                .title{
                    color: #C4C4C4;
                    text-align:center
                }
                .p-select{
                    width: 100%;
                    margin-top: 0.15rem;
                    input{
                        height: 0.48rem;
                        font-size: 0.18rem;
                        color: #121316;
                        &::placeholder{
                            color: #121316;
                        }
                    }
                    .el-select__caret{
                        font-size: 0.18rem;
                        color: #121316;
                    }
                }
            }
        }
    }
}
</style>
