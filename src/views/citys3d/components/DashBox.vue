<template>
    <div class="dash-box">
        <slot />
        <div class="dash-top" />
        <div class="dash-right" />
        <div class="dash-bottom" />
        <div class="dash-left" />
        <div class="dash-top-radius" />
        <div class="dash-right-radius" />
        <div class="dash-bottom-radius" />
        <div class="dash-left-radius" />
    </div>
</template>
<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.dash-box {
    width: 100%;
    height: 100%;
    /* border-radius: 0.07rem 0.07rem 0.07rem 0.07rem; */
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;

    .dash-left {
        width: 1px;
        position: absolute;
        left: 0;
        top: 7px;
        bottom: 7px;
        background-image: linear-gradient(
            to top,
            $tipText 0%,
            $tipText 50%,
            transparent 50%
        );
        background-size: 1px 8px;
    }
    .dash-right {
        width: 1px;
        position: absolute;
        right: 0;
        top: 7px;
        bottom: 7px;
        background-image: linear-gradient(
            to bottom,
            $tipText 0%,
            $tipText 50%,
            transparent 50%
        );
        background-size: 1px 8px;
    }
    .dash-top {
        height: 1px;
        position: absolute;
        left: 7px;
        right: 7px;
        top: 0;
        background-image: linear-gradient(
            to right,
            $tipText 0%,
            $tipText 50%,
            transparent 50%
        );
        background-size: 8px 1px;
    }
    .dash-bottom {
        height: 1px;
        position: absolute;
        left: 7px;
        right: 7px;
        bottom: 0;
        background-image: linear-gradient(
            to left,
            $tipText 0%,
            $tipText 50%,
            transparent 50%
        );
        background-size: 8px 1px;
    }
    .dash-top-radius {
        position: absolute;
        left: 0;
        top: 0;
        width: 4px;
        height: 4px;
        border-top: 1px solid $tipText;
        border-left: 1px solid $tipText;
        border-top-left-radius: 100%;
    }
    .dash-right-radius {
        position: absolute;
        right: 0;
        top: 0;
        width: 4px;
        height: 4px;
        border-top: 1px solid $tipText;
        border-right: 1px solid $tipText;
        border-top-right-radius: 100%;
    }
    .dash-bottom-radius {
        position: absolute;
        bottom: 0;
        right: 0;
        width: 4px;
        height: 4px;
        border-bottom: 1px solid $tipText;
        border-right: 1px solid $tipText;
        border-bottom-right-radius: 100%;
    }
    .dash-left-radius {
        position: absolute;
        left: 0;
        bottom: 0;
        width: 4px;
        height: 4px;
        border-bottom: 1px solid $tipText;
        border-left: 1px solid $tipText;
        border-bottom-left-radius: 100%;
    }
}
</style>
