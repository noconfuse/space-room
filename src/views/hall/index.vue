<template>
    <div class="app-container">
        <div class="title-form">
            <div class="left">
                <span>展馆名称</span>
                <el-input v-model="hallItem.exhibitionHallName" :disabled="!isEditName"></el-input>
                <el-button type="primary" @click="isEditName = true" v-if="!isEditName">编辑</el-button>
                <el-button type="primary" @click="editName" v-else>确认</el-button>
            </div>
            <div class="right">
                <span>背景音设置</span>
                <audio class="audio" v-if="hallItem.exhibitionBgsoundUrl" :src="hallItem.exhibitionBgsoundUrl" controls="controls"></audio>
                <el-button @click="deleteAudio" v-if="hallItem.exhibitionBgsoundUrl" type="danger" class="upload-btn">
                    删除
                </el-button>
                <el-button v-else type="primary" class="upload-btn">
                    上传
                    <UploadFile ref="imageUrl" :multiple="false" :limit="1" :file-list.sync="audioUrl" accept=".mp3" @update:fileList="uploadAudio"></UploadFile>
                </el-button>
            </div>
        </div>
        <div class="citys-title">
            <div class="left">城市列表</div>
            <div class="right">
                <el-input placeholder="请输入搜索内容" v-model="searchVal" class="input-with-select">
                    <el-select class="search-input" v-model="selectVal" slot="prepend" placeholder="搜索项">
                        <el-option label="中文城市名称" value="cityName"></el-option>
                        <el-option label="英文城市名称" value="cityNameEn"></el-option>
                        <el-option label="作者" value="authorName"></el-option>
                    </el-select>
                    <i slot="suffix" class="el-input__icon el-icon-search"></i>
                </el-input>
            </div>
        </div>
        <SearchCriteria :filter="filter" @search="initData" />
        <div class="table-list">
            <el-table ref="multipleTable" v-loading="loading" :data="tableData" border style="width: 100%" row-key="uuid" :default-expand-all="false">
                <el-table-column prop="cityName" label="中文城市名称" align="left" />
                <el-table-column prop="cityNameEn" label="英文城市名称" align="left" />
                <el-table-column prop="cityContinent" label="所属国家/地区" align="left">
                    <template slot-scope="{row}">
                        {{ cityContinents.find(x => x.uuid === row.cityContinent) ? cityContinents.find(x => x.uuid === row.cityContinent).name : '' }}
                    </template>
                </el-table-column>
                <el-table-column prop="authorName" label="作者" align="left" />
                <el-table-column prop="lastUpdatedTime" label="更新时间" align="left" />
                <el-table-column prop="sortNum" label="排序值" align="left" />
                <el-table-column prop="displaySwitch" label="展出状态" align="left" width="120">
                    <template slot-scope="{row}">
                        <el-switch v-model="row.displaySwitch" :active-value="0" :inactive-value="1" @change="itemChange(row)"></el-switch>
                    </template>
                </el-table-column>
                <el-table-column label="操作" align="center" width="140" fixed="right">
                    <template slot-scope="{row,$index}">
                        <el-link type="primary" :underline="false" @click="handleDetail(row,$index)">
                            查看详情
                        </el-link>
                    </template>
                </el-table-column>
            </el-table>
        </div>
    </div>
</template>

<script>
import api from '@/api/index';
import SearchCriteria from '@/components/SearchCriteria';
import Dialog from '@/components/Dialog';
import UploadFile from '@/components/UploadPic';

const baseForm = {
    sortNum: 1,
    sts: 0
};
const shCheckStateList = [
    {
        value: 0,
        label: '未提交场景'
    },
    {
        value: 1,
        label: '待审核'
    },
    {
        value: 3,
        label: '已驳回'
    },
]
export default {
    name: 'Menu',
    components: {
        SearchCriteria,
        Dialog,
        UploadFile
    },
    data () {
        return {
            showConfirmBtn: false,
            showCheckBtn: false,
            loading: true,
            filter: {
                cityContinent: {
                    type: 'select',
                    label: '所属国家/地区',
                    value: '',
                    placeholder: '请输入所属国家/地区',
                    filterable: true,
                    options: []
                },
                displaySwitch: {
                    type: 'select',
                    label: '展出状态',
                    value: '',
                    placeholder: '请选择展出状态',
                    filterable: true,
                    options: [
                        {
                            value: 0,
                            label: '展出'
                        },
                        {
                            value: 1,
                            label: '隐藏'
                        },
                    ]
                },
            },
            tableData: [],
            parentMenuList: [],
            optType: '',
            dialog: {
                title: '',
                show: false,
                ref: 'form',
                form: {
                },
                btnLoading: false,
                rules: {
                    exhibitionHallUuid: [
                        {
                            required: true,
                            message: '请选择展馆',
                            trigger: 'blur'
                        }
                    ],
                    cityName: [
                        {
                            required: true,
                            message: '请输入城市名称',
                            trigger: 'blur'
                        }
                    ],
                    cityNameEn: [
                        {
                            required: true,
                            message: '请输入城市名称英文',
                            trigger: 'blur'
                        }
                    ],
                    username: [
                        {
                            required: true,
                            message: '请输入账号',
                            trigger: 'change'
                        }
                    ],
                    password: [
                        {
                            required: true,
                            message: '请输入密码',
                            trigger: 'change'
                        }
                    ],
                }
            },
            hallList: [],
            searchVal: '',
            selectVal: '',
            shCheckStateList,
            hallItem: {},
            audioUrl: [],
            isEditName: false,
            cityContinents: []
        };
    },
    computed: {
        
    },
    async created () {
        this.queryHallList()
        this.queryCountryList()
    },
    methods: {
        handleDetail (row, index) {
            this.$router.push(`/citys/add?uuid=${row.uuid}&&type=detail`)
        },
        queryCountryList() {
            api.queryCountryList(-1).then(res=> {
                if (res.data && res.data.length) {
                    this.filter.cityContinent.options = res.data.map(x => {
                        x.value = x.uuid
                        x.label = x.name
                        return x
                    })
                    this.cityContinents = this.filter.cityContinent.options
                }
            })
        },
        itemChange(row) {
            api.putHallCityList(row).then(res => {
                if (res.code === '0000') {
                    this.$message.success('操作成功')
                    this.initData();
                }
            })
        },
        deleteAudio(v) {
            this.$syncConfirm({
                message: '是否删除背景音乐?',
                confirmFn: async () => {
                    this.hallItem.exhibitionBgsoundUrl = ''
                    api.putHallList(this.hallItem)
                },
            });
        },
        uploadAudio(v) {
            if (v && v[0]) {
                this.hallItem.exhibitionBgsoundUrl = v[0].url
                api.putHallList(this.hallItem).then(res => {
                    if (res.code === '0000') {
                        this.$message.success('操作成功')
                    }
                })
            }
        },
        editName() {
            api.putHallList(this.hallItem).then(res => {
                if (res.code === '0000') {
                    this.$message.success('操作成功')
                    this.isEditName = false
                }
            })
        },
        queryHallList() {
            const params = {
                pageNum: 1,
                pageSize: 20
            }
            api.queryHallList(params).then(res => {
                this.hallList = res.data || []
                this.hallItem = this.hallList.find(x => x.menuName === `展馆${this.$route.params.id}`)
                this.initData();
            })
        },
        initData (checkState = null) {
            this.loading = true;
            const params = this._parseFilter()
            params.exhibitionHallUuid = this.hallItem.uuid
            params.checkState = 2
            api.queryHallCityList({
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
        randomAccount() {
            api.addExhibitHallCityUser().then(res => {
                res.data = res.data || {}
                // this.dialog.form.username = res.data.username
                // this.dialog.form.password = res.data.password
                this.$set(this.dialog.form, 'username', res.data.username)
                this.$set(this.dialog.form, 'password', res.data.password)
            })
        },
        checkAgin() {
            this.initData(6)
        },
        async handleAdd (row) {
            const form = JSON.parse(JSON.stringify(baseForm));
            if (row && row.uuid) {
                this.optType = 'add_sub';
            } else {
                this.optType = 'add';
            }
            this.dialog.title = '添加城市资源库';
            this.showConfirmBtn = true;
            this.showCheckBtn = false;
            this.dialog.show = true;
            this.$nextTick(() => {
                this.dialog.form = form;
            });
        },
        async handleCheck (row, index) {
            window.open('http://47.114.166.220:11211/citys3d?uuid=' + row.uuid, '_blank')
        },
        async handleEdit (row, index) {
            this.optType = 'edit';
            this.dialog.title = '编辑城市资源库';
            this.showConfirmBtn = true;
            this.showCheckBtn = false;
            this.dialog.show = true;
            this.$nextTick(() => {
                const data = JSON.parse(JSON.stringify(row));
                if (data.cityCoverImage) {
                    data.cityCoverImage = [{ url: data.cityCoverImage }]
                }
                this.dialog.form = data;
            });
        },
        handleDel (row, index) {
            this.$syncConfirm({
                message: this.$tipsText.del,
                confirmFn: async () => {
                    return api.deleteHallCityList(row.uuid);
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
                    form.cityCoverImage = form.cityCoverImage && form.cityCoverImage[0] ? form.cityCoverImage[0].url : ''
                    if (form.uuid && this.optType == 'check') {
                        api.checkInfoExhibitionHallCity(form).then(res => {
                            if (res.code === '0000') {
                                this.$message.success('审核成功')
                                this.initData()
                            }
                            this.handleCloseForm();
                        }).catch(err => {
                            this.dialog.btnLoading = false
                        })
                        return
                    }
                    if (form.uuid) {
                        api.putHallCityList(form).then(res => {
                            if (res.code === '0000') {
                                this.$message.success('修改成功')
                                this.initData()
                            }
                            this.handleCloseForm();
                        }).catch(err => {
                            this.dialog.btnLoading = false
                        })
                    } else {
                        api.addHallCityInfo(form).then(res => {
                            if (res.code === '0000') {
                                this.$message.success('新增成功')
                                this.initData()
                            }
                            this.handleCloseForm();
                        }).catch(err => {
                            this.dialog.btnLoading = false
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
         * 城市资源库类型变化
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
.link-list {
    justify-content: flex-end;
}

.citys-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .right {
        width: 400px;
    }
}

.search-input {
    width: 120px;

    ::v-deep .el-input__inner {
        background-color: #fafafa
    }
}

.title-form {
    display: flex;
    justify-content: space-between;
    width: 100%;
    margin-bottom: 20px;

    .left {
        display: flex;
        align-items: center;
        flex: 1;

        ::v-deep .el-input {
            width: 200px;
            margin: 0 20px;
        }
    }

    .right {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: flex-end;
        
        span {
            margin-right: 20px;
        }
    }

    .audio {
        width: 250px;
        height: 28px;
        margin-right: 20px;
        border-radius: 0;
    }

    .upload-btn {
        position: relative;
        overflow: hidden;
        cursor: pointer;
    }

    ::v-deep .upload-pic {
        width: 100%;
        height: 100%;
        position: absolute;
        left: 0;
        top: 0;
        opacity: 0;
    }
}
</style>
