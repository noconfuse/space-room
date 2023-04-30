<template>
    <span :class="['panel-button',disabled?'disabled':'',isPressDown?'isPressed':'']" :style="buttonStyle" @click="emitClick" @mousedown="handleMouseDown" @mouseup="handleMouseUp">
        <svg-icon v-if="hasIcon" icon-class="plus" />
        <slot />
    </span>
</template>
<script>

export default {
    props: {
        hasIcon: {
            type: Boolean, default: true
        },
        disabled: {
            type: Boolean, default: false
        }

    },
    data() {
        return { isPressDown: false };
    },
    computed: {
        buttonStyle() {
            return this.hasIcon ? {
                padding: '0 0.16rem 0 0.13rem'
            } : {
                padding: '0 0.16rem',
                height: '0.31rem'
            };
        }
    },
    methods: {
        emitClick() {
            this.$emit('click');
        },
        handleMouseDown() {
            this.isPressDown = true;
        },
        handleMouseUp() {
            this.isPressDown = false;
        }
    }
};
</script>
<style lang="scss" scoped>
.panel-button {
    height: 0.36rem;
    font-size: 0.14rem;
    padding: 0 0.16rem 0 0.13rem;
    border-radius: 0.04rem 0.04rem 0.04rem 0.04rem;
    width: fit-content;
    cursor: pointer;
    background-color: #4948ff;
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #fff;
    position: relative;
    &:hover{
        background-color: #6D6DFF;
    }
    &.isPressed{
        background-color: #0E0DDC;
    }
    svg {
        margin-right: 0.1rem;
    }
    &.disabled{
        background: #C4C4C4;
        pointer-events: none;
    }
}
</style>
