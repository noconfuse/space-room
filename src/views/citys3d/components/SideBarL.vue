<template>
    <div class="sideBar-left">
        <scene-list />
        <node-list />
    </div>

</template>
<script>
import NodeList from './SceneNodeList.vue';
import SceneList from './SceneList.vue';
export default {
    components: {
        SceneList,
        NodeList
    },
    data() {
        return {};
    }
};
</script>
<style lang="scss">
.sideBar-left{
    height: 100vh;
    padding: 0.2rem 0 0.2rem 0.2rem;
    position: fixed;
    display: flex;
    flex-direction: column;
}
</style>
