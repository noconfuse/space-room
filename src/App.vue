<template>
    <div id="app">
        <router-view />
    </div>
</template>

<script>
import store from '@/store';
import { fanyi } from '@/api/city3d';
export default {
    name: 'App',
    computed: {
        lang() {
            return store.getters.language;
        }
    },
    watch: {
        $route() {
            this.addTags();
        },
        lang(code) {
            if (!code) return;
            if (code == 'zh') {
                this.$i18n.locale = code;
                return;
            }
            const message = this.$i18n.messages['zh'];
            const messageArr = [];
            this.recusiveMessage(message, messageArr);
            fanyi({ content: messageArr.join('\n'), forum: 'zh', to: code }).then(res => {
                const result = res.data;
                const newMessage = JSON.parse(JSON.stringify(message));
                this.replaceMessageVal(newMessage, result.map(r => r.dst));
                this.$i18n.setLocaleMessage(code, newMessage);
                this.$i18n.locale = code;
            });
        }
    },
    methods: {
        recusiveMessage(message, store = []) {
            for (const key in message) {
                if (message.hasOwnProperty(key)) {
                    const value = message[key];
                    if (typeof value !== 'string') {
                        this.recusiveMessage(value, store);
                    } else {
                        store.push(value);
                    }
                }
            }
        },
        replaceMessageVal(message, result) {
            for (const key in message) {
                if (message.hasOwnProperty(key)) {
                    const value = message[key];
                    if (typeof value !== 'string') {
                        this.replaceMessageVal(value, result);
                    } else {
                        const currentValue = result.shift();
                        message[key] = currentValue;
                    }
                }
            }
        },
        addTags() {
            const { name } = this.$route;
            if (name) {
                this.$store.dispatch('tagsView/addView', this.$route);
            }
            return false;
        }
    }
};
</script>

<style lang="scss">
    .el-dialog__title {
        font-size: 16px !important;
    }
</style>
