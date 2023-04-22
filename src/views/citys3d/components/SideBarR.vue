<template>
    <div class="sideBar-right">
        <SceneAttr />
        <SceneEventList />
    </div>

</template>
<script>
import SceneAttr from './SceneAttr.vue';
import SceneEventList from './SceneEventList.vue';
export default {
    components: {
        SceneAttr,
        SceneEventList
    },
    data() {
        return {};
    }
};
</script>
<style lang="scss">
.sideBar-right{
    height: 100vh;
    padding: 0.2rem 0.2rem 0.2rem 0;
    position: fixed;
    display: flex;
    flex-direction: column;
    right: 0;
    top: 0;
}
</style>
