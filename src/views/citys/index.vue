<template>
    <div class="app-container">
        <div class="citys-title">
            <div class="left">{{ $route.params.id == '12' ? '待审核城市列表' : '已审核城市列表'}}</div>
            <div class="right">
                <el-input placeholder="请输入搜索内容" v-model="searchVal" class="input-with-select" @keyup.native.enter="initData">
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
            <!-- <div class="list-page-operation">
                <div class="l">
                    <el-button type="success" @click="checkAgin">重新审核区域</el-button>
                </div>
                <div class="r">
                    <el-button type="success" @click="handleAdd()">添加城市资源库</el-button>
                </div>
            </div> -->
            <el-table ref="multipleTable" v-loading="loading" :data="tableData" border style="width: 100%" row-key="uuid" :default-expand-all="false">
                <!-- <el-table-column prop="linkUrl" label="城市封面图" align="left" width="120">
                    <template slot-scope="{row}">
                        <el-image 
                            style="width: 100px; height: 100px"
                            :src="row.cityCoverImage" 
                            :preview-src-list="[row.cityCoverImage]">
                        </el-image>
                    </template>
                </el-table-column> -->
                <el-table-column prop="cityName" label="中文城市名称" align="left" />
                <el-table-column prop="cityNameEn" label="英文城市名称" align="left" />
                <el-table-column prop="exhibitionHallUuid" label="所属展馆" align="left">
                    <template slot-scope="{row}">
                        {{ hallList.find(x => x.value === row.exhibitionHallUuid) ? hallList.find(x => x.value === row.exhibitionHallUuid).label : '' }}
                    </template>
                </el-table-column>
                <el-table-column prop="cityContinent" label="所属国家/地区" align="left">
                    <template slot-scope="{row}">
                        {{ cityContinents.find(x => x.uuid === row.cityContinent) ? cityContinents.find(x => x.uuid === row.cityContinent).name : '' }}
                    </template>
                </el-table-column>
                <el-table-column prop="authorName" label="作者" align="left" />
                <el-table-column prop="lastUpdatedTime" label="更新时间" align="left" />
                <el-table-column prop="rejectDesc" label="备注" align="left" v-if="$route.params.id == 12" />
                <el-table-column prop="checkState" label="状态" align="left" v-if="$route.params.id == 12">
                    <template slot-scope="{row}">
                        {{ shCheckStateList.find(x => x.value === row.checkState) ? shCheckStateList.find(x => x.value === row.checkState).label : '' }}
                    </template>
                </el-table-column>
                <el-table-column prop="displaySwitch" label="展出状态" align="left" width="120" v-if="$route.params.id == 13">
                    <template slot-scope="{row}">
                        <el-switch v-model="row.displaySwitch" :active-value="0" :inactive-value="1" @change="itemChange(row)"></el-switch>
                    </template>
                </el-table-column>
                <el-table-column label="更多操作" align="center" width="140" fixed="right" v-if="this.$route.params.id == 12">
                    <template slot-scope="{row,$index}">
                        <el-link type="primary" :underline="false" @click="handleDetail(row,$index)">
                            查看详情
                        </el-link>
                        <el-link type="primary" style="margin-left: 10px" v-if="row.checkState == 1" :underline="false" @click="handleEdit(row,$index)">
                            审核
                        </el-link>
                        <span class="el-link" style="margin-left: 10px; color: rgba(0, 0, 0, .3); cursor: not-allowed" v-else>
                            审核
                        </span>
                    </template>
                </el-table-column>
                <el-table-column label="更多操作" align="center" width="160" fixed="right" v-if="this.$route.params.id == 13">
                    <template slot-scope="{row,$index}">
                        <el-link type="primary" :underline="false" @click="handleCheck(row,$index)">
                            场景预览
                        </el-link>
                        <el-link type="primary" style="margin-left: 10px" :underline="false" @click="handleDetail(row,$index)">
                            查看详情
                        </el-link>
                    </template>
                </el-table-column>
            </el-table>
            <Pagination :pagination="pagination" @refresh="initData" />
        </div>
    </div>
</template>

<script>
import api from '@/api/index';
import SearchCriteria from '@/components/SearchCriteria';
import Dialog from '@/components/Dialog';
import UploadFile from '@/components/UploadPic';
import { pageSize, pageSizes } from '@/settings';
import Pagination from '@/components/Pagination';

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
        UploadFile,
        Pagination
    },
    data () {
        return {
            pagination: { // 分页信息
                page: 1,
                size: pageSize,
                pageSizes: pageSizes,
                total: 0
            },
            showConfirmBtn: false,
            showCheckBtn: false,
            loading: false,
            filterObj: {
                exhibitionHallUuid: {
                    type: 'select',
                    label: '所属展馆',
                    value: '',
                    placeholder: '请选择所属展馆',
                    filterable: true,
                    options: []
                },
                cityContinent: {
                    type: 'select',
                    label: '所属国家/地区',
                    value: '',
                    placeholder: '请输入所属国家/地区',
                    filterable: true,
                    options: []
                },
                checkState: {
                    type: 'select',
                    label: '状态',
                    value: '',
                    placeholder: '请选择状态',
                    filterable: true,
                    options: shCheckStateList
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
            filter: {},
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
            cityContinents: []
        };
    },
    computed: {
        
    },
    async created () {
        this.filter.exhibitionHallUuid = this.filterObj.exhibitionHallUuid
        this.filter.cityContinent = this.filterObj.cityContinent
        if (this.$route.params.id == 12) {
            this.filter.checkState = this.filterObj.checkState
        }

        if (this.$route.params.id == 13) {
            this.filter.displaySwitch = this.filterObj.displaySwitch
        }

        this.initData();
        this.queryHallList()
        this.queryCountryList()
    },
    methods: {
        itemChange(row) {
            api.putHallCityList(row).then(res => {
                if (res.code === '0000') {
                    this.$message.success('操作成功')
                    this.initData();
                }
            })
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
        queryHallList() {
            const params = {
                pageNum: 1,
                pageSize: 20
            }
            api.queryHallList(params).then(res => {
                this.hallList = res.data || []
                this.filter.exhibitionHallUuid.options = this.hallList.map(x => {
                    x.value = x.uuid
                    x.label = x.exhibitionHallName
                    return x
                })
            })
        },
        initData (checkState = null) {
            this.loading = true;
            let params = {}
            if (this.selectVal && this.searchVal) {
                params[this.selectVal] = this.searchVal
            } else {
                params = this._parseFilter()
            }
            if (this.$route.params.id == 13) {
                params.checkCityType = 1
            }
            if (this.$route.params.id == 12) {
                params.checkCityType = 0
            }
            api.queryHallCityList({
                pageNum: this.pagination.page,
                pageSize: this.pagination.size,
                ...params
            }).then((res) => {
                const { data = [] } = res;
                this.pagination.total = res.total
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
        handleEdit (row, index) {
            this.dialog.title = '审核城市资源库';
            this.$router.push('/citys/add?uuid=' + row.uuid)
        },
        handleDetail (row, index) {
            this.$router.push(`/citys/add?uuid=${row.uuid}&&type=detail`)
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
</style>
