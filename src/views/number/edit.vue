<template>
    <div v-loading="loading" class="app-container app-edit-container">
        <el-form ref="form" class="dialog-form vertical" label-position="top" :model="form" :rules="rules" label-width="160px">
            <div class="page-detail-section">
                <h2>入口{{ pageName }}设置</h2>
                <div class="content">
                    <el-row :gutter="20" type="flex">
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="中文展示名称" prop="exhibitionHallName">
                                <el-input v-model="form.exhibitionHallName" placeholder="请输入中文展示名称"  />
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="所属展馆" prop="exhibitionHallUuid">
                                <el-select v-model="form.exhibitionHallUuid" placeholder=" ">
                                    <el-option v-for="(item, index) in hallList" :key="index" :value="item.uuid" :label="item.exhibitionHallName"></el-option>
                                </el-select>
                            </el-form-item>
                        </el-col>
                        <el-col :xs="24" :sm="12">
                            <el-form-item label="英文展示名称" prop="exhibitionHallNameEn">
                                <el-input v-model="form.exhibitionHallNameEn" placeholder="请输入英文展示名称"  />
                            </el-form-item>
                        </el-col>
                    </el-row>
                </div>
            </div>
        </el-form>
        <div class="save-wrapper">
            <div class="save-wrapper__container">
                <el-row type="flex" justify="center" :gutter="20" style="width:100%;">
                    <el-col :xs="24" :sm="2">
                        <el-button size="large" style="width:100%;" plain @click="handleCancel()">取消</el-button>
                    </el-col>
                    <el-col :xs="24" :sm="2">
                        <el-button size="large" style="width:100%;" type="primary" @click="handleConfirm()">保存</el-button>
                    </el-col>
                </el-row>
            </div>
        </div>
    </div>
</template>
<script>
import UploadFile from '@/components/UploadPic';
import api from '@/api/index'

export default {
    name: 'citysEdit',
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
                ],
            },
            commonBoolean: [],
            hallList: []
        };
    },
    created() {
        this.queryHallList()
    },
    computed: {
        pageName() {
            return this.$route.query.name
        }
    },
    methods: {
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
        async initData () {
            api.queryDetailByUser().then(res => {
                this.form = res.data
            })
        },
        handleCancel () {
            this.$router.go(-1);
        },
        async handleConfirm () {
            api.putHallCityList(this.form).then(res => {
                if (res.code === '0000') {
                    this.$message.success('城市信息已提交')
                    this.initData()
                }
            })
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
</style>
