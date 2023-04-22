<template>
    <div :class="`autosize-input ${wrapperClass}`">
        <span v-if="!selfValue" class="placeholder-text">{{ placeholder }}</span>
        <div class="div-edit" contenteditable="true" @blur="blur" @focus="focus" @input="input">

            {{ value }}
        </div>

        </div>
</template>
<script>
export default {
    props: {
        value: {
            type: String,
            default: ''
        },
        placeholder: {
            type: String,
            default: ''
        },
        wrapperClass: {
            type: String,
            default: ''
        }
    },
    data() {
        return {
            selfValue: ''
        };
    },

    created() {
        this.selfValue = this.value;
    },
    methods: {
        focus(event) {
            const value = event.target.innerText;
            this.$emit('focus', value);
        },
        blur(event) {
            const value = event.target.innerText;
            this.$emit('blur', value);
        },
        input(event) {
            const value = event.target.innerText;
            this.selfValue = value;
        }
    }
};
</script>
<style lang="scss" scoped>
.autosize-input{
    padding: 0.11rem 0.15rem 0.13rem 0.15rem;
    background: #f8f8f8;
    border-radius: 0.05rem;
    color: #121316;
    font-size: 0.18rem;
    .placeholder-text{
        position: absolute;
        color: #707070;
    }
    .div-edit{
        position: relative;
    }
}
</style>
