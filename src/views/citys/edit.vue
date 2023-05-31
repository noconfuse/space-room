<template>
    <div v-loading="loading" class="app-city-container">
        <img src="@/assets/images/logo.png" alt="" class="logo">
        <el-form ref="form" class="dialog-form vertical" :model="form" :disabled="form.checkState == 2" :rules="rules" label-width="136px">
            <div class="page-detail-section">
                <div class="title">资料完善</div>
                <div class="content">
                    <el-row :gutter="20" type="flex">
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="所属展馆" prop="exhibitionHallUuid">
                                <el-select v-model="form.exhibitionHallUuid" disabled placeholder=" ">
                                    <el-option v-for="(item, index) in hallList" :key="index" :value="item.uuid" :label="item.exhibitionHallName" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="创作者名称" prop="authorName">
                                <el-input v-model="form.authorName" placeholder=" " />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="所属国家/地区" prop="cityContinent">
                                <el-select v-model="form.cityContinent" disabled placeholder="请选择所属国家/地区">
                                    <el-option v-for="(item, index) in countrys" :key="index" :value="item.uuid" :label="item.name" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="联系邮箱" prop="authorEmail">
                                <el-input v-model="form.authorEmail" placeholder=" " />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="中文城市名称" prop="cityName">
                                <el-input v-model="form.cityName" disabled placeholder=" " />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="联系电话" prop="authorPhone">
                                <el-input v-model="form.authorPhone" placeholder=" " />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="英文城市名称" prop="cityNameEn">
                                <el-input v-model="form.cityNameEn" disabled placeholder=" " />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="所属机构" prop="mechanismName">
                                <el-input v-model="form.mechanismName" placeholder="请输入所属机构" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="审核状态" prop="checkState">
                                <el-select v-model="form.checkState" disabled placeholder="请选择审核状态">
                                    <el-option v-for="(item, index) in checkStateList" :key="index" :value="item.value" :label="item.label" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item v-if="form.checkState == 3 && form.rejectDesc" label="驳回原因" prop="rejectDesc">
                                <el-input v-model="form.rejectDesc" disabled placeholder="请输入驳回原因" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </div>
            </div>
        </el-form>
        <!-- <div v-if="form.checkState != 2" class="next tongzhi" @click="handleConfirm">保存3D（测试用）</div> -->
        <div v-if="form.checkState != 2 && disabledSave" class="next" :class="disabledSave">下一步</div>
        <div v-if="form.checkState != 2 && !disabledSave" class="next active" @click="enterCity">下一步</div>
        <div class="exit" @click="logout">退出登录</div>
    </div>
</template>
<script>
import UploadFile from '@/components/UploadPic';
import api from '@/api/index';

export default {
    name: 'CitysEdit',
    components: {
        UploadFile
    },
    data () {
        return {
            type: '',
            uuid: '',
            loading: false,
            form: {},
            rules: {
                menuName: [
                    {
                        required: true,
                        message: '请输入中文名称',
                        trigger: 'blur'
                    }
                ],
                menuNameEn: [
                    {
                        required: true,
                        message: '请输入英文名称',
                        trigger: 'blur'
                    }
                ]
            },
            commonBoolean: [],
            hallList: [],
            countrys: [],
            disabledSave: true
        };
    },
    watch: {
        form: {
            handler(v) {
                if (v.authorName && v.authorEmail && v.authorPhone && v.mechanismName) {
                    this.disabledSave = false;
                } else {
                    this.disabledSave = true;
                }
            },
            immediate: true,
            deep: true
        }
    },
    created() {
        this.queryHallList();
        this.queryCountryList();
        this.initData();
    },
    methods: {
        queryCountryList() {
            api.queryCountryList(-1).then(res => {
                this.countrys = res.data || [];
            });
        },
        enterCity() {
            this.$router.push({
                name: 'citysPrepare',
                query: {
                    uuid: this.form.uuid
                }
            });
            localStorage.setItem(`cityDetail_${this.form.uuid}`, JSON.stringify({
                authorName: this.form.authorName,
                authorEmail: this.form.authorEmail,
                authorPhone: this.form.authorPhone,
                mechanismName: this.form.mechanismName
            }));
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
            };
            api.queryHallList(params).then(res => {
                this.hallList = res.data;
            });
        },
        async initData () {
            api.queryDetailByUser().then(res => {
                this.form = res.data;
            });
        },
        handleCancel () {
            this.$router.go(-1);
        },
        async handleConfirm () {
            api.authorUpdate(this.form).then(res => {
                if (res.code === '0000') {
                    this.$message.success('操作成功');
                    this.initData();
                }
            });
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

        &.active {
            background-color: #4948FF;

            &:hover {
                opacity: 0.8;
            }
        }

        &.tongzhi {
            width: 200px;
            left: 260px;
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
