<template>
    <div class="language-wrapper">
        <div class="tips-item">
            <svg-icon icon-class="language-b" />
            <span>{{ $t('setLang.tipText1') }}</span>
        </div>
        <div class="language-list">
            <div
                v-for="language in languageList"
                :key="language.uuid"
                :class="[
                    'language-item',
                    languageSelected.uuid == language.uuid ? 'selected' : '',
                ]"
                @click="handleChooseLang(language)"
            >
                {{ language.languageName }}
            </div>
        </div>
        <div class="bottom-btn">
            <PanelButton :has-icon="false" :disabled="!languageSelected.uuid" @click="handleClickNext"
                >{{ $t('btn.next') }}</PanelButton
            >
        </div>
    </div>
</template>
<script>
import { queryLanguageList } from '@/api/language';
import store from '@/store';
import PanelButton from './PanelButton.vue';
export default {
    components: { PanelButton },
    data() {
        return {
            languageList: [],
            languageSelected: {}
        };
    },
    computed: {
        lang() {
            return store.getters.language;
        }
    },
    mounted() {
        queryLanguageList(1, 100).then((res) => {
            const { data } = res;
            this.languageList = data;
            if (this.lang) {
            const langObj = this.languageList.find(l => l.languageCode == this.lang);
            this.languageSelected = langObj;
        }
        });
    },
    methods: {
        handleClickNext() {
            this.$emit('next');
            store.dispatch('citys/setLanguage', this.languageSelected.languageCode);
        },
        handleChooseLang(lang) {
            this.languageSelected = lang;
        }
    }
};
</script>
<style lang="scss" scoped>
.language-wrapper {
    .tips-item {
        width: 6.21rem;
        border-bottom: 0.01rem solid #3d3d3d;
        padding: 0.29rem 0;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        color: #707070;
        font-size: 0.2rem;
        svg {
            margin-right: 0.15rem;
        }
    }
    .language-list {
        margin-top: 0.7rem;
        font-size: 0.18rem;
        height: 3.84rem;
        color: #ffffff;
        display: flex;
        flex-direction: column;
        flex-wrap: wrap;
        align-content: flex-start;
        .language-item {
            width: 3.8rem;
            height: 0.3rem;
            cursor: pointer;
            &.selected {
                color: #4948ff;
            }
            &:hover{
                text-decoration: underline;
            }
        }
    }
    .bottom-btn {
        margin-top: 1.5rem;
    }
}
</style>
