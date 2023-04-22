<template>
    <div
        class="sidebar-logo-container"
        :class="{'collapse':collapse}"
    >
        <transition name="sidebarLogoFade">
            <img
                v-if="logo"
                :src="logo"
                class="sidebar-logo"
            >
        </transition>
    </div>
</template>

<script>
export default {
    name: 'SidebarLogo',
    props: {
        collapse: {
            type: Boolean,
            required: true
        }
    },
    data() {
        return {
            title: '',
            logo: require('@/assets/images/logo.png')
        };
    }
};
</script>

<style lang="scss" scoped>

.sidebar-logo {
    display: block;
    width: auto;
    height: 30px;
    // width: 32px;
    // height: 32px;
    vertical-align: middle;
}

.sidebarLogoFade-enter-active {
    transition: opacity 1.5s;
}

.sidebarLogoFade-enter,
.sidebarLogoFade-leave-to {
    opacity: 0;
}

.sidebar-logo-container {
    position: relative;
    width: 100%;
    height: 60px;
    line-height: 60px;
    background: #2b2f3a;
    text-align: center;
    overflow: hidden;
    padding-left: 20px;
    display: flex;
    align-items: center;

    & .sidebar-logo-link {
        height: 100%;
        width: 100%;
        padding-left: 20px;
        display: flex !important;
        align-items: center;

        & .sidebar-logo {
            display: block;
            width: auto;
            height: 30px;
            // width: 32px;
            // height: 32px;
            vertical-align: middle;
        }

        & .sidebar-title {
            display: inline-block;
            margin: 0;
            color: #fff;
            font-weight: 600;
            line-height: 60px;
            font-size: 14px;
            font-family: Avenir, Helvetica Neue, Arial, Helvetica, sans-serif;
            vertical-align: middle;
        }
    }

    &.collapse {
        .sidebar-logo {
            margin-right: 0px;
        }
    }
}
</style>
