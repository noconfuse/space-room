<template>
    <div v-loading="loading" class="app-container">
        <el-form ref="form" class="dialog-form vertical" :model="form" :rules="rules" label-width="160px">
            <div class="page-detail-section">
                <div class="title" style="text-align: center; font-weight: bold; margin-bottom: 30px">我的城市 <div class="exit" @click="logout">退出登录</div></div>
                <div class="content">
                    <el-row :gutter="20" type="flex">
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="展馆" prop="exhibitionHallUuid">
                                <el-select v-model="form.exhibitionHallUuid" disabled placeholder="请选择展馆">
                                    <el-option v-for="(item, index) in hallList" :key="index" :value="item.uuid" :label="item.exhibitionHallName" />
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="城市名称" prop="cityName">
                                <el-input v-model="form.cityName" disabled placeholder="请输入城市名称" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="城市名称英文" prop="cityNameEn">
                                <el-input v-model="form.cityNameEn" disabled placeholder="请输入城市名称英文" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="城市简介" prop="cityIntroduce">
                                <el-input v-model="form.cityIntroduce" disabled placeholder="请输入城市简介" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="城市简介英文" prop="cityIntroduceEn">
                                <el-input v-model="form.cityIntroduceEn" disabled placeholder="请输入城市简介英文" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="城市code" prop="cityCode">
                                <el-input v-model="form.cityCode" disabled placeholder="请输入城市code" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="作者名称" prop="authorName">
                                <el-input v-model="form.authorName" placeholder="请输入作者名称" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="作者手机" prop="authorPhone">
                                <el-input v-model="form.authorPhone" placeholder="请输入作者手机" />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="作者邮箱" prop="authorEmail">
                                <el-input v-model="form.authorEmail" placeholder="请输入作者邮箱" />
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
                            <el-form-item v-if="form.checkState == 3" label="驳回原因" prop="rejectDesc">
                                <el-input v-model="form.rejectDesc" disabled placeholder="请输入驳回原因" />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </div>
            </div>
        </el-form>
        <div class="save-wrapper">
            <div class="save-wrapper__container">
                <el-row type="flex" justify="center" :gutter="20" style="width:100%;">
                    <el-col :xs="24" :sm="3">
                        <el-button size="small" style="width:100%;" type="primary" @click="handleConfirm()">保存</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="3">
                        <el-button size="small" style="width:100%;" type="primary" @click="enterCity">进入城市</el-button>
                    </el-col>
                </el-row>
            </div>
        </div>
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
            hallList: []
        };
    },
    created() {
        this.queryHallList();
        this.initData();
    },
    methods: {
        enterCity() {
            this.$router.push({
                name: 'citysPrepare',
                query: {
                    uuid: this.form.uuid
                }
            });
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
            api.putHallCityList(this.form).then(res => {
                if (res.code === '0000') {
                    this.$message.success('城市信息已提交');
                    this.initData();
                }
            });
        }
    }
};
</script>

<style scoped>
    .exit {
        position: absolute;
        right: 20px;
        top: 20px;
        color: #409EFF;
        cursor: pointer;
    }
</style>
