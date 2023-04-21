<template>
    <div id="app">
        <router-view />
    </div>
</template>

<script>
export default {
    name: 'App',
    watch: {
        $route() {
            this.addTags();
        }
    },
    methods: {
        addTags() {
            const { name } = this.$route;
            if (name) {
                this.$store.dispatch('tagsView/addView', this.$route);
            }
            return false;
        }
    }
};
</script>

<style lang="scss">
    .el-dialog__title {
        font-size: 16px !important;
    }
</style>
