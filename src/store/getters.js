const getters = {
    sidebar: state => state.app.sidebar,
    cachedViews: state => state.tagsView.cachedViews,
    device: state => state.app.device,
    token: state => state.user.token,
    userInfo: state => state.user.userInfo,

    // 字典
    dictMap: state => state.dict.dictMap,
    checkSts: state => state.dict.checkSts,

    // 权限
    accessedRoutes: state => state.permission.accessedRoutes,
    permission_routes: state => state.permission.routes,
    btnPermission: state => state.permission.btnPermission,
    toolbar: state => state.citys.toolbar,
    sceneConfig: state => state.citys.sceneConfig,
    currentSceneId: state => state.citys.currentSceneId,
    currentNodeInEdit: state => {
        const currentScene = state.citys.sceneConfig[state.citys.currentSceneId];
        if (!currentScene) return '';
        return currentScene.currentNodeInEdit;
    },
    currentEvent: state => {
        const currentScene = state.citys.sceneConfig[state.citys.currentSceneId];
        if (!currentScene) return {};
        return currentScene.eventList[currentScene.currentNodeInEdit];
    },
    modalShow: state => state.citys.modalShow,
    uploadModalShow: state => state.citys.uploadModalShow,
    replaceSceneId: state => state.citys.replaceSceneId,
    currentScene: state => state.citys.sceneConfig[state.citys.currentSceneId],
    currentNodeList: state => state.citys.currentNodeList,
    isPreview: state => state.citys.isPreview,
    cityDetail: state => state.citys.cityDetail,
    eventModalPosition: state => state.citys.eventModalPosition,
    language: state => state.citys.language
};

export default getters;
