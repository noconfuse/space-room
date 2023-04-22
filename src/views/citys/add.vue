<template>
    <div v-loading="loading" class="app-container app-edit-container">
        <el-form ref="form" class="dialog-form vertical" :model="form" :rules="rules" label-width="136px" :disabled="!!$route.query.uuid && !edit">
            <div class="page-detail-section">
                <h2 v-if="isDetail">城市详情页</h2>
                <h2 v-else>{{ $route.query.uuid ? '审核城市资源库' : '添加城市资源库' }}</h2>
                <div class="content">
                    <el-row :gutter="20" type="flex">
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="城市封面图" prop="cityCoverImage">
                                <UploadFile ref="cityCoverImage" :multiple="false" :disabled="!!$route.query.uuid && !edit" :limit="1" :file-list.sync="form.cityCoverImage" accept=".jpg,.png,.jpeg">
                                    <li>格式：png/jpg</li>
                                    <li>图片分辨率：550px*880px</li>
                                </UploadFile>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="所属展馆" prop="exhibitionHallUuid">
                                <el-select v-model="form.exhibitionHallUuid" placeholder="请选择展馆">
                                    <el-option v-for="(item, index) in hallList" :key="index" :value="item.uuid" :label="item.menuName +  '-' + item.exhibitionHallName"></el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item label="所属国家/地区" prop="cityContinent">
                                <el-select v-model="form.cityContinent" filterable placeholder="请选择所属国家/地区">
                                    <el-option v-for="(item, index) in countrys" :key="index" :value="item.uuid" :label="item.name"></el-option>
                                </el-select>
                            </el-form-item>
                            <el-form-item label="排序值" prop="sortNum">
                                <el-input-number v-model="form.sortNum" :controls="false"></el-input-number>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="中文城市名称" prop="cityName">
                                <el-input v-model="form.cityName" placeholder="请输入内容"  />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="创作者账号" prop="username">
                                <div style="display: flex;">
                                    <el-input v-model="form.username" placeholder="可手动设置账号"  /><el-button type="primary" style="margin-left: 10px" @click="randomAccount" v-if="optType != 'check'">随机生成</el-button>
                                </div>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="英文城市名称" prop="cityNameEn">
                                <el-input v-model="form.cityNameEn" placeholder="请输入内容"  />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="密码" prop="password">
                                <el-input v-model="form.password" placeholder="可手动设置密码"  />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="中文城市简介" prop="cityIntroduce">
                                <el-input type="textarea" :rows="5" maxlength="100" show-word-limit v-model="form.cityIntroduce" placeholder="请输入内容"  />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="创作者名称" prop="authorName">
                                <el-input disabled v-model="form.authorName" placeholder="创建后由创作者提交"  />
                            </el-form-item>
                            <el-form-item label="所属机构" prop="mechanismName">
                                <el-input disabled v-model="form.mechanismName" placeholder="创建后由创作者提交"  />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="英文城市简介" prop="cityIntroduceEn">
                                <el-input type="textarea" :rows="5" maxlength="500" show-word-limit v-model="form.cityIntroduceEn" placeholder="请输入内容"  />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="联系邮箱" prop="authorEmail">
                                <el-input disabled v-model="form.authorEmail" placeholder="创建后由创作者提交"  />
                            </el-form-item>
                            <el-form-item label="联系电话" prop="authorPhone">
                                <el-input disabled v-model="form.authorPhone" placeholder="创建后由创作者提交"  />
                            </el-form-item>
                        </el-col>
                        <!-- <el-col :xs="24" :sm="12">
                            <el-form-item label="审核状态" prop="checkState">
                                <el-select disabled v-model="form.checkState" placeholder="请选择审核状态">
                                    <el-option v-for="(item, index) in checkStateList" :key="index" :value="item.value" :label="item.label"></el-option>
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="驳回原因" v-if="form.checkState == 3" prop="rejectDesc">
                                <el-input disabled v-model="form.rejectDesc" placeholder="请输入驳回原因"  />
                            </el-form-item>
                        </el-col> -->
                    </el-row>
                </div>
            </div>
        </el-form>
        <div class="save-wrapper">
            <div class="save-wrapper__container" v-if="$route.query.type === 'detail'">
                <el-row type="flex" justify="center" :gutter="20" style="width:100%;">
                    <el-col :xs="24" :sm="2">
                        <el-button size="large" style="width:100%;" @click="handleCancel()">取消</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="form.checkState != 0">
                        <el-button size="large" v-if="!edit" style="width:100%;" type="primary" @click="handleCheck(form)">场景预览</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="form.checkState == 1">
                        <el-button size="large" style="width:100%;" type="primary" @click="handleConfirm(2)">审核通过</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="form.checkState == 1">
                        <el-button size="large" style="width:100%;" type="primary" @click="dialog.show = true">驳回</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="form.displaySwitch == 1 && form.checkState == 2">
                        <el-button size="large" style="width:100%;" type="primary" @click="handleConfirm(1)">重新审核</el-button>
                    </el-col>
                </el-row>
            </div>
            <div class="save-wrapper__container" v-else-if="$route.query.uuid">
                <el-row type="flex" justify="center" :gutter="20" style="width:100%;">
                    <el-col :xs="24" :sm="2">
                        <el-button size="large" style="width:100%;" @click="handleCancel()">取消</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="edit">
                        <el-button size="large" style="width:100%;" type="primary" @click="handleConfirm()">保存</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2">
                        <el-button size="large" v-if="!edit" style="width:100%;" type="primary" @click="handleCheck(form)">场景预览</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="!edit">
                        <el-button size="large" style="width:100%;" type="primary" @click="handleConfirm(2)">审核通过</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="!edit">
                        <el-button size="large" style="width:100%;" type="primary" @click="dialog.show = true">驳回</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2" v-if="!edit">
                        <el-button size="large" style="width:100%;" type="primary" @click="editInfo">修改资料</el-button>
                    </el-col>
                </el-row>
            </div>
            <div class="save-wrapper__container" v-else>
                <el-row type="flex" justify="center" :gutter="20" style="width:100%;">
                    <el-col :xs="24" :sm="2">
                        <el-button size="large" style="width:100%;" @click="handleCancel()">取消</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2">
                        <el-button size="large" style="width:100%;" type="primary" @click="handleConfirm()">立即创建</el-button>
                    </el-col>
                </el-row>
            </div>
        </div>
        <Dialog :dialog="dialog" @confirm="handleConfirm(3)">
            <el-input type="textarea" rows="5" v-model="form.rejectDesc" placeholder="请输入内容"  />
        </Dialog>
    </div>
</template>
<script>
import UploadFile from '@/components/UploadPic';
import api from '@/api/index'
import Dialog from '@/components/Dialog';

export default {
    name: 'citysEdit',
    components: {
        UploadFile,
        Dialog
    },
    data () {
        return {
            dialog: {
                title: '输入驳回原因',
                show: false,
                width: '500px'
            },
            optType: 'add',
            type: '',
            uuid: '',
            loading: false,
            form: {},
            rules: {
                cityCoverImage: [
                    {
                        required: true,
                        message: '请选择城市封面图',
                        trigger: 'blur'
                    }
                ],
                exhibitionHallUuid: [
                    {
                        required: true,
                        message: '请选择所属展馆',
                        trigger: 'blur'
                    }
                ],
                cityName: [
                    {
                        required: true,
                        message: '请输入中文城市名称',
                        trigger: 'blur'
                    }
                ],
                username: [
                    {
                        required: true,
                        message: '请输入创作者账号',
                        trigger: 'blur'
                    }
                ],
                cityNameEn: [
                    {
                        required: true,
                        message: '请输入英文城市名称',
                        trigger: 'blur'
                    }
                ],
                password: [
                    {
                        required: true,
                        message: '请输入密码',
                        trigger: 'blur'
                    }
                ],
                cityContinent: [
                    {
                        required: true,
                        message: '请选择所属国家/地区',
                        trigger: 'blur'
                    }
                ],
            },
            commonBoolean: [],
            hallList: [],
            countrys: [],
            edit: false,
            isDetail: false
        };
    },
    created() {
        this.queryCountryList()
        this.queryHallList()
        if (this.$route.query.uuid) {
            this.initData()
        }
        if (this.$route.query.type === 'detail') {
            this.isDetail = true
        }
    },
    methods: {
        initData () {
            api.hallCityDetail(this.$route.query.uuid).then(res => {
                this.form = res.data
                this.form.cityCoverImage = [{ url: this.form.cityCoverImage }]
            })
        },
        editInfo() {
            this.edit = true
        },
        async handleCheck (row) {
            this.$router.push('/citys3d?uuid=' + row.uuid)
        },
        queryCountryList() {
            api.queryCountryList(-1).then(res => {
                this.countrys = res.data || []
            })
        },
        enterCity() {
            this.$router.push({
                name: 'citys3d',
                query: {
                    uuid: this.form.uuid
                }
            })
        },
        async logout() {
            await this.$store.dispatch('user/logout');
            // this.$router.push(`/login?redirect=${this.$route.fullPath}`)
            // this.$router.push(`/login`)
            window.location.href = '/';
        },
        queryHallList() {
            const params = {
                pageNum: 1,
                pageSize: 99
            }
            api.queryHallList(params).then(res => {
                this.hallList = res.data
            })
        },
        handleCancel () {
            this.$router.go(-1);
        },
        randomAccount() {
            api.addExhibitHallCityUser().then(res => {
                res.data = res.data || {}
                this.$set(this.form, 'username', res.data.username)
                this.$set(this.form, 'password', res.data.password)
            })
        },
        async handleConfirm (checkState) {
            this.$refs.form.validate(valid => {
                if (valid) {
                    const form = JSON.parse(JSON.stringify(this.form))
                    if (checkState) {
                        form.checkState = checkState
                    }
                    
                    form.cityCoverImage = form.cityCoverImage && form.cityCoverImage[0] ? form.cityCoverImage[0].url : ''
                    
                    if (this.$route.query.uuid) {
                        api.putHallCityList(form).then(res => {
                            if (res.code === '0000') {
                                this.$message.success('操作成功')
                                if (form.checkState == 2) {
                                    this.$router.push('/citys/index/13')
                                } else {
                                    this.$router.push('/citys/index/12')
                                }
                            }
                        })
                        return
                    }

                    api.addHallCityInfo(form).then(res => {
                        if (res.code === '0000') {
                            this.$message.success('城市信息已提交')
                            this.$router.push('/citys/index/12')
                        }
                    })
                }
            })
        }
    }
};
</script>

<style lang="scss" scoped>

    .app-city-container {
        background: #121316;
        height: 100vh;
        padding: 77px 0 0 128px;

        .logo {
            width: 176px;
            display: block;
            margin-bottom: 80px;
        }

        .title {
            font-size: 20px;
            font-family: Microsoft YaHei-Regular, Microsoft YaHei;
            font-weight: 400;
            color: #707070;
            padding-bottom: 20px;
            width: 621px;
            border-bottom: 1px solid #3D3D3D;
            margin-bottom: 61px;
        }

        .dialog-form {
            width: 1056px;
        }

        ::v-deep .el-form {
            .el-form-item__label {
                text-align: left;
                width: 74px;
                font-size: 18px;
                font-family: Microsoft YaHei-Regular, Microsoft YaHei;
                font-weight: 400;
                color: #707070;
                line-height: 40px;
            }

            .el-input .el-input__inner {
                border: none;
                outline: none;
                height: 40px;
                font-size: 18px;
                font-family: Microsoft YaHei-Regular, Microsoft YaHei;
            }

            .el-input.is-disabled .el-input__inner {
                background-color: #707070 !important;
                color: #121316;
                width: 286px;
            }

            .el-form-item {
                margin-bottom: 30px;
            }

            .el-select .el-input .el-select__caret {
                display: none;
            }
        }
    }

    .next {
        position: absolute;
        left: 128px;
        bottom: 132px;
        width: 107px;
        height: 44px;
        background: #C4C4C4;
        border-radius: 4px 4px 4px 4px;
        opacity: 1;
        font-size: 18px;
        font-family: Microsoft YaHei-Regular, Microsoft YaHei;
        font-weight: 400;
        color: #FFFFFF;
        line-height: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        &:hover {
            opacity: 0.8;
        }
    }
    
    .exit {
        position: absolute;
        right: 128px;
        bottom: 141px;
        cursor: pointer;
        font-size: 20px;
        font-family: Microsoft YaHei-Regular, Microsoft YaHei;
        font-weight: 400;
        color: #707070;

        &:hover {
            opacity: 0.8;
        }
    }
</style>
