<template>
    <div class="app-container">
        <h2>游览入口设置</h2>
        <div class="hall-wrapper">
            <ul class="hall-list">
                <li @click="link('A')">A</li>
                <li @click="link('B')">B</li>
                <li @click="link('C')">C</li>
            </ul>
            <ul class="hall-list">
                <li style="opacity: 0"></li>
                <li @click="link('D')">D</li>
                <li style="opacity: 0"></li>
            </ul>
            <ul class="hall-list">
                <li @click="link('E')">E</li>
                <li @click="link('F')">F</li>
                <li @click="link('G')">G</li>
            </ul>
            <ul class="hall-list">
                <li style="opacity: 0"></li>
                <li style="opacity: 0"></li>
                <li style="opacity: 0"></li>
            </ul>
            <ul class="hall-list">
                <li @click="link('H')">H</li>
                <li @click="link('I')">I</li>
                <li @click="link('J')">J</li>
            </ul>
        </div>
    </div>
</template>

<script>
import api from '@/api/index';
import SearchCriteria from '@/components/SearchCriteria';
import Dialog from '@/components/Dialog';
import UploadFile from '@/components/UploadPic';

const baseForm = {
};
export default {
    name: 'Menu',
    components: {
        SearchCriteria,
        Dialog,
        UploadFile
    },
    data () {
        return {
            loading: true,
            filter: {
                exhibitionHallCode: {
                    type: 'input',
                    label: '展馆Code',
                    value: '',
                    placeholder: '请选择展馆Code',
                    filterable: true,
                },
                exhibitionHallName: {
                    type: 'input',
                    label: '展馆名称',
                    value: '',
                    placeholder: '请选择展馆名称',
                    filterable: true,
                },
            },
            tableData: [],
            parentMenuList: [],
            optType: '',
            dialog: {
                title: '',
                show: false,
                ref: 'form',
                form: {},
                btnLoading: false,
                rules: {
                    exhibitionHallName: [
                        {
                            required: true,
                            message: '请输入展馆名称',
                            trigger: 'blur'
                        }
                    ],
                    exhibitionHallNameEn: [
                        {
                            required: true,
                            message: '请输入展馆名称英文',
                            trigger: 'blur'
                        }
                    ],
                }
            },
        };
    },
    computed: {
        
    },
    async created () {
        this.initData();
    },
    methods: {
        link(v) {
            console.log(v, 9999)
            this.$router.push({
                name: 'numberEdit',
                query: {
                    name: v
                }
            })
        },
        initData () {
            this.loading = true;
            const params = this._parseFilter()
            api.queryHallList({
                pageSize: 10,
                pageNum: 1,
                ...params
            }).then((res) => {
                const { data = [] } = res;
                if (data && data.length) {
                    this.tableData = data
                } else {
                    this.tableData = [];
                }
                this.loading = false;
            }).catch(() => {
                this.loading = false;
            });
        },
        /**
         * 搜索
         */
        handleSearch () {
            this.initData();
        },
        async handleAdd (row) {
            const form = JSON.parse(JSON.stringify(baseForm));
            if (row && row.menuType) {
                this.optType = 'add_sub';
                form.parentUuid = row.uuid;
            } else {
                this.optType = 'add';
            }
            this.dialog.title = '添加展馆';
            this.dialog.show = true;
            this.$nextTick(() => {
                this.dialog.form = form;
            });
        },
        async handleEdit (row, index) {
            this.optType = 'edit';
            this.dialog.title = '编辑展馆';
            this.dialog.show = true;
            this.$nextTick(() => {
                const data = JSON.parse(JSON.stringify(row));
                if (data.exhibitionBgsoundUrl) {
                    data.exhibitionBgsoundUrl = [{ url: data.exhibitionBgsoundUrl }]
                }
                this.dialog.form = data;
            });
        },
        handleDel (row, index) {
            this.$syncConfirm({
                message: this.$tipsText.del,
                confirmFn: async () => {
                    return api.deleteHallList(row.uuid);
                },
                confirmSuccessCallback: this.initData
            });
        },
        handleCloseForm () {
            this.dialog.show = false;
            this.dialog.btnLoading = false;
        },
        handleConfirm () {
            this.$refs[this.dialog.ref].validate(valid => {
                if (valid) {
                    const form = JSON.parse(JSON.stringify(this.dialog.form));
                    form.exhibitionBgsoundUrl = form.exhibitionBgsoundUrl && form.exhibitionBgsoundUrl[0] ? form.exhibitionBgsoundUrl[0].url : ''
                    if (form.uuid) {
                        api.putHallList(form).then(res => {
                            if (res.code === '0000') {
                                this.$message.success('修改成功')
                                this.initData()
                            }
                            this.handleCloseForm();
                        })
                    } else {
                        api.addHallInfo(form).then(res => {
                            if (res.code === '0000') {
                                this.$message.success('新增成功')
                                this.initData()
                            }
                            this.handleCloseForm();
                        })
                    }
                }
            })
        },
        /**
         * 清空验证
         */
        handleClearValidate () {
            try {
                this.$refs[this.dialog.ref].clearValidate();
            } catch (error) {
                console.log(error);
            }
        },
        /**
         * 展馆类型变化
         */
        handleMenuTypeChange () {
            this.dialog.form.component = '';
            this.handleClearValidate();
        },
        /**
         * 删除接口权限
         */
        handleDelApiUrls (row, index) {
            this.dialog.form.apiUrls.splice(index, 1);
        },
        /**
         * 新增接口权限
         */
        handleAddApiUrls () {
            this.dialog.form.apiUrls.push({
                url: ''
            });
        },
        getTreeData (data) {
            for (var i = 0; i < data.length; i++) {
                if (data[i].children && data[i].children.length) {
                    data[i].children.forEach((elem, index) => {
                        if (elem.menuType == '3') {
                            data[i].children.splice(index, 1);
                        }
                    });
                }
                if (data[i].children.length < 1) {
                    // children若为空数组，则将children设为undefined
                    data[i].children = undefined;
                } else {
                    // children若不为空数组，则继续递归调⽤本⽅法
                    this.getTreeData(data[i].children);
                }
            }
            return data;
        }
    }
};
</script>

<style lang="scss" scoped>
.app-container {
    h2 {
        font-size: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #999;
    }
}

.hall-wrapper {
    display: flex;
}

.hall-list {
    padding-left: 0;

    li {
        margin: 0 20px 40px;
        width: 80px;
        height: 80px;
        border: 1px solid #999;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #000;
        cursor: pointer;
        background: #fff;
        border-radius: 4px;

        &:hover {
            background: rgb(64, 158, 255);
            border-color: rgb(64, 158, 255);
            color: #fff;
        }
    }
}
</style>
