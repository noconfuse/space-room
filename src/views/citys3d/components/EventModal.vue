<template>
    <div v-if="modalShow" class="event-modal">
        <div class="modal-title">
            <input
                type="text"
                class="input-title"
                placeholder="输入该内容介绍的标题"
                :value="currentModalData.title"
                @input="handleTitleInput"
            >
        </div>
        <div class="modal-content">
            <span v-if="!currentModalData.text" class="edit-placehold">输入正文内容或拖拽图片、视频、音频上传</span>
            <div class="modal-content-edit" :contenteditable="true" @input="hanldeInput" />

        </div>

        <div class="modal-footer">
            <div class="uploadBtn" @click="handleClickFinish">
                <svg-icon icon-class="upload" />
                <span>上传</span>
            </div>
        </div>
    </div>
</template>
<script>
import store from '@/store';

export default {
    props: {
        data: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {};
    },
    computed: {
        modalShow() {
            return store.getters.modalShow;
        },
        currentModalData() {
            return store.getters.currentEvent.modalContent;
        }
    },
    methods: {
        hanldeInput(event) {
            const targetValue = event.target.innerText;
            store.dispatch('citys/updateCurrentEventModal', {
                title: this.currentModalData.title,
                text: targetValue
            });
        },
        handleTitleInput(event) {
            const targetValue = event.target.value;
            store.dispatch('citys/updateCurrentEventModal', {
                title: targetValue,
                text: this.currentModalData.text
            });
        },
        handleClickFinish() {
            store.dispatch('citys/setModalShow', false);
        }
    }
};
</script>
<style lang="scss">
.event-modal {
    top: 50%;
    left: 50%;

    width: 10rem;
    height: 6.33rem;
    padding: 0.4rem 0.5rem;
    border-radius: 0.25rem 0.25rem 0.25rem 0.25rem;
    position: fixed;
    background: #ffffff;
    transform: translate(-1.39rem, -50%);
    z-index: 100;
    .modal-title {
        border-bottom: 0.01rem solid #d3d3d3;
        input {
            width: 100%;
            border: 0;
            font-size: 0.36rem;
            padding: 0.2rem 0;
            color: #121316;
            outline: none;
            &::placeholder {
                color: #707070;
            }
        }
    }
    .modal-content {
        padding: 0.2rem 0;
        font-size: 0.24rem;
        &::placeholder {
            color: #c4c4c4;
        }
        .edit-placehold{
            color: #C4C4C4;
            font-size: 0.24rem;
            position: absolute;
        }
        .modal-content-edit{
            border: 0;
            width: 100%;
            position: relative;
        }
    }
    .modal-footer{
        position: absolute;
        bottom: -0.75rem;
        left: 50%;
        transform: translateX(-50%);
        .uploadBtn{
            width: 1.25rem;
            height: 0.5rem;
            border-radius: 0.25rem;
            box-shadow: 0rem 0.03rem 0.03rem 0.01rem rgba(0,0,0,0.25);
            cursor: pointer;
            background: #ffffff;
            display: flex;
            justify-content: center;
            align-items: center;
            svg{
                margin-right: 0.08rem;
            }
        }
    }
}
</style>
