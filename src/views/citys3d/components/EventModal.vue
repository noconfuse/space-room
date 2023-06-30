<template>
    <div v-if="modalShow" class="mask">
        <div class="event-modal">
            <div class="modal-title">
                <input
                    type="text"
                    class="input-title"
                    :placeholder="$t('eventModal.tipText3')"
                    :value="currentModalData.title"
                    @input="handleTitleInput"
                >
            </div>
            <div class="modal-content">
                <span v-if="!currentModalData.text" class="edit-placehold">{{ $t('eventModal.tipText1') }}</span>
                <div ref="modal-content-edit" class="modal-content-edit" :contenteditable="true" @input="hanldeInput" @blur="handleBlur" v-html="currentModalData.text" />
            </div>
            <!-- <div class="upload-mask" v-if="showFileMak">
                <span class="text">拖拽图片、视频、音频到此处上传</span>
            </div>
            <div class="add-file" v-if="showPlus">
                <img @click="showFileSelector = true" src="@/assets/images/plus.png" alt="">
                <ul v-if="showFileSelector">
                    <li @click="selectFileType('.jpg,.jpeg,.png')">插入图片</li>
                    <li @click="selectFileType('.mp4')">插入视频</li>
                    <li @click="selectFileType('.mp3')">插入音频</li>
                </ul>
            </div> -->

            <div class="modal-footer">
                <PanelButton @click="triggerChooseMedia">
                    <!-- <i class="el-icon-plus" /> -->
                    <span>{{ $t('btn.addMedia') }}</span>
                    <input id="uploadMediaInput" type="file" accept=".jpg,.jpeg,.png,.mp4,.mp3" :limit="1" :multiple="false" @change="fileChange">
                    <!-- <UploadFile ref="cityCoverImage" :multiple="false" :limit="1" :file-list.sync="cityCoverImage" accept=".jpg,.jpeg,.png,.mp4,.mp3" style="position: absolute; left: 0; top: 0; opacity: 0; width: 100%; height: 100%" @update:fileList="updateFileList" /> -->
                </PanelButton>
                <div class="info">{{ $t('eventModal.tipText2') }}</div>
                <div class="tips">
                    <img src="@/assets/images/tips-icon.png" alt="">
                    <div class="tips-modal">
                        <p>
                            <span>{{ $t('eventModalEdit.tipText4') }}</span>
                            <span>{{ $t('eventModalEdit.tipText5') }}</span>
                            <span>{{ $t('eventModalEdit.tipText6') }}</span>
                        </p>
                        <p>
                            <span>{{ $t('eventModalEdit.tipText7') }}</span>
                            <span>{{ $t('eventModalEdit.tipText8') }}</span>
                            <span>{{ $t('eventModalEdit.tipText9') }}</span>
                        </p>
                        <p>
                            <span>{{ $t('eventModalEdit.tipText10') }}</span>
                            <span>{{ $t('eventModalEdit.tipText11') }}  {{ $t('eventModalEdit.tipText12') }}</span>
                            <span>{{ $t('eventModalEdit.tipText13') }}</span>
                        </p>
                    </div>
                </div>
                <div class="space" />
                <PanelButton :has-icon="false
                " @click="handleClickFinish">{{ $t('btn.finish') }}</PanelButton>
                <!-- <div class="uploadBtn" @click="handleClickFinish">
                    <svg-icon icon-class="upload" />
                    <span>上传</span>
                </div> -->
            </div>
        </div>
    </div>
</template>
<script>
import store from '@/store';
import PanelButton from './PanelButton.vue';
import { uploadPic } from '@/api/upload';

export default {
    components: {
        PanelButton
    },
    props: {
        data: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            cityCoverImage: [],
            accept: '',
            showPlus: true,
            showFileSelector: false,
            showFileMak: false,
            lastEditRange: null // 最后光标
        };
    },
    computed: {
        modalShow() {
            return store.getters.modalShow;
        },
        currentModalData() {
            return store.getters.currentEvent.modalContent;
        }
//         modalShow() {
//             return true;
//         },
//         currentModalData() {
//             return { title: '', text: `<div>
//   <p>
//     回顾万国建筑群的交织纵横（关于这个事件的标题）
//   </p>
//   <video controls src="http://him-project.oss-cn-shanghai.aliyuncs.com/other/2023-03-29/Shanghai_Bund.mp4"></video>
//   <p>
//     回顾万国建筑群的交织纵横（关于这个事件的标题）
//   </p>
// </div>` };
//         }
    },
    methods: {
        triggerChooseMedia() {
            document.getElementById('uploadMediaInput').click();
        },
        async fileChange(event) {
            const file = event.target.files[0];
            if (!file) return;
            const loading = this.$loading({
                lock: true,
                text: 'Loading',
                spinner: 'el-icon-loading',
                background: 'rgba(0, 0, 0, 0.7)'
            });
            const res = await uploadPic(file);
            document.getElementById('uploadMediaInput').value = null;
            loading.close();
            const { data } = res;
            this.updateFileList(data);
        },
        updateFileList(url) {
            let newConten = '';
            // <p> </p>必须要跟  不然添加媒体之后光标移不下去
            if (url.includes('.jpg') || url.includes('.jpeg') || url.includes('.png')) {
                newConten = `<img src="${url}"/>`;
            } else if (url.includes('.mp4')) {
                newConten = `<video controls src="${url}"></video><p> </p>`;
            } else if (url.includes('.mp3')) {
                newConten = `<audio controls src="${url}"></audio><p> </p>`;
            }

            this.$refs['modal-content-edit'].focus();
            // 获取选定对象
            const selection = getSelection();
            // 判断是否有最后光标对象存在
            if (this.lastEditRange) {
                // 存在最后光标对象，选定对象清除所有光标并添加最后光标还原之前的状态
                selection.removeAllRanges();
                selection.addRange(this.lastEditRange);
            }

            const range = selection.getRangeAt(0);
            // 获取光标对象的范围界定对象，一般就是textNode对象
            const textNode = range.startContainer;
            // 获取光标位置
            const rangeStartOffset = range.startOffset;
            if (textNode.nodeType == 3) {
                // 文本节点在光标位置处插入媒体文件
                textNode.insertData(rangeStartOffset, newConten);
                // 光标移动到到原来的位置加上新内容的长度
                // range.setStart(textNode, rangeStartOffset + newConten.length);
                this.currentModalData.text = this.$refs['modal-content-edit'].innerHTML.replace(/\&lt\;/g, '<').replace(/\&gt\;/g, '>');

                // 插入新的光标对象
                this.$nextTick(() => {
                    range.setStart(textNode, rangeStartOffset + newConten.length);
                });
            } else {
                const newDom = range.createContextualFragment(newConten);
                textNode.appendChild(newDom);
                this.currentModalData.text = this.$refs['modal-content-edit'].innerHTML;
                this.$nextTick(() => {
                    // range.setStartAfter(newDom.childNodes[0]);
                });
                // const afterNode = textNode.childNodes[rangeStartOffset]
                // textNode.insertBefore()
            }

            // // 光标开始和光标结束重叠
            // range.collapse(true);
            // // 清除选定对象的所有光标对象
            // selection.removeAllRanges();
        },
        selectFileType(v) {
            this.showPlus = false;
            this.showFileSelector = false;
            this.showFileMak = true;
            this.accept = v;
        },
        hanldeInput(event) {
            // const targetValue = event.target.innerText;
            // console.log(targetValue);
            // store.dispatch('citys/updateCurrentEventModal', {
            //     title: this.currentModalData.title,
            //     text: targetValue
            // });
        },
        handleBlur(event) {
            const targetValue = event.target.innerHTML;
             store.dispatch('citys/updateCurrentEventModal', {
                title: this.currentModalData.title,
                text: targetValue
            });
            this.lastEditRange = window.getSelection().getRangeAt(0);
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
#uploadMediaInput{
    visibility: hidden;
    height: 0;
    width:0
}

.event-modal {
    top: 50%;
    left: 50%;

    width: 10rem;
    height: 6.33rem;
    padding: 0.4rem 0.5rem 0;
    border-radius: 0.25rem 0.25rem 0.25rem 0.25rem;
    position: fixed;
    background: #ffffff;
    transform: translate(-1.39rem, -50%);
    z-index: 100;
    display: flex;
    flex-direction: column;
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
        flex: 1;
        padding: 0.2rem 0;
        font-size: 0.24rem;
        overflow: auto;
        position: relative;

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

            p {
                line-height: .36rem;
                min-height: .36rem;
            }
        }

        &::-webkit-scrollbar {
            width: 2px;
            background: #f5f5f5;
        }

        &::-webkit-scrollbar-thumb {
            background: #999;
        }

        img, video, audio {
            width: 100%;
            margin: .4rem 0;
        }
    }
    .modal-footer{
        height: .75rem;
        border-top: 1px solid #D3D3D3;
        display: flex;
        align-items: center;
        margin-top: .03rem;
        // position: absolute;
        // bottom: -0.75rem;
        // left: 50%;
        // transform: translateX(-50%);
        // .uploadBtn{
        //     width: 1.25rem;
        //     height: 0.5rem;
        //     border-radius: 0.25rem;
        //     box-shadow: 0rem 0.03rem 0.03rem 0.01rem rgba(0,0,0,0.25);
        //     cursor: pointer;
        //     background: #ffffff;
        //     display: flex;
        //     justify-content: center;
        //     align-items: center;
        //     svg{
        //         margin-right: 0.08rem;
        //     }
        // }
        .el-button {
            height: .44rem;
            padding: 0 .3rem;
            background: RGBA(73, 72, 255, 1);
            color: #fff;
            font-size: .14rem;
            position: relative;
        }

        .info {
            margin: 0 .1rem 0 .25rem;
            font-size: .18rem;
            font-family: Microsoft YaHei-Regular, Microsoft YaHei;
            font-weight: 400;
            color: #707070;
            line-height: .24rem;
        }

        .tips {
            width: .26rem;
            height: .16rem;
            position: relative;
            cursor: pointer;

            img {
                display: block;
                width: .16rem;
                height: .16rem;
            }

            .tips-modal {
                position: absolute;
                left: .26rem;
                transition: .3s;
                bottom: 0;
                padding: .15rem;
                background: #3D3D3D;
                border-radius: 5px 5px 5px 5px;
                opacity: 0;
                z-index: -1;

                p {
                    margin-bottom: .2rem;

                    &:last-child {
                        margin-bottom: 0;
                    }
                }

                span {
                    white-space: nowrap;
                    font-size: .16rem;
                    font-family: Microsoft YaHei-Regular, Microsoft YaHei;
                    font-weight: 400;
                    color: #C4C4C4;
                    line-height: .24rem;
                }
            }

            &:hover {
                .tips-modal {
                    opacity: 1;
                    z-index: 0;
                }
            }
        }

        .space {
            flex: 1;
        }
    }
}
</style>

<style lang="scss" scoped>
.mask{
    position: fixed;
    width: 100vw;
    height: 100vw;
    z-index: 10;
}
    ::v-deep .ql-toolbar {
        // display: none;
    }

    .add-file {
        position: absolute;
        left: .15rem;
        top: 1.4rem;

        img {
            display: block;
            width: .34rem;
            height: .34rem;
        }

        ul {
            display: none;
            width: 112px;
            height: 1.50rem;
            background: #FFFFFF;
            border-radius: 5px 5px 5px 5px;
            opacity: 1;
            border: 1px solid #EBEBEB;
            overflow: hidden;

            li {
                font-size: .18rem;
                font-family: Microsoft YaHei-Regular, Microsoft YaHei;
                font-weight: 400;
                color: #121316;
                line-height: .48rem;
                padding: 0 .19rem;
                text-align: center;
                cursor: pointer;

                &:hover {
                    background: #4948FF;
                    color: #fff;
                }
            }
        }

        &:hover ul {
            display: inline-block;
        }
    }

    .upload-mask {
        position: absolute;
        left: .5rem;
        right: .5rem;
        top: 1.2rem;
        bottom: .4rem;
        background: rgba(112,112,112,0.85);
        z-index: 10;
        border-radius: .07rem;
        padding: .2rem;

        .text {
            position: absolute;
            left: 0;
            top: 50%;
            transform: translateY(-50%);
            width: 100%;
            font-size: .24rem;
            font-family: Microsoft YaHei-Regular, Microsoft YaHei;
            font-weight: 400;
            color: #FFFFFF;
            line-height: .45rem;
            padding: 0 .2rem;
            text-align: center;
        }

        ::v-deep .el-upload-dragger {
            width: 9rem;
            height: 4.6rem;
        }
    }
</style>
