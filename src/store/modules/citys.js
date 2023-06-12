let timer = null;

const state = {
    toolbar: {
        activeType: ''
    },
    toastConfig: {
        show: false,
        text: ''
    },
    currentSceneId: '',
    sceneConfig: {
        // '1bb7ff9fd1ac422dac0e14603d9f62c1': {
        //     type: 'main',
        //     children: [],
        //     name: '上海外滩',
        //     eventList: {
        //     }
        // },
        // '6bafd69e8156456ab983b7f0d51c9ed9': {
        //     type: 'child',
        //     children: [],
        //     name: '子场景1'
        // },
        // '6bafd69e8156456ab983b7f0d51c9ed0': {
        //     type: 'child',
        //     children: [],
        //     name: '子场景2'
        // }
    },
    language: '',
    currentNodeList: [

    ],
    device: 'desktop',
    modalShow: false,
    uploadModalShow: false,
    replaceSceneId: '',
    isPreview: false,
    cityDetail: {}
};
const mutations = {
    SET_TOOLBAR_TYPE: (state, type) => {
        state.toolbar.activeType = type;
    },
    SET_CURRENT_SCENE_ID: (state, id) => {
        state.currentSceneId = id;
    },
    UPDATE_SCENE_EVENTS: (state, data) => {
        const currentSceneId = state.currentSceneId;
        const cScene = state.sceneConfig[currentSceneId];
        cScene.eventList = data;
    },
    UPDATE_CURRENT_EVENT: (state, data) => {
        const currentSceneId = state.currentSceneId;
        const cScene = state.sceneConfig[currentSceneId];
        cScene.eventList[cScene.currentNodeInEdit] = data;
    },

    UPDATE_CURRENT_SCENE: (state, data) => {
        const currentSceneId = state.currentSceneId;
        state.sceneConfig[currentSceneId] = {
            ...state.sceneConfig[currentSceneId],
            ...data
        };
    },

    SET_SCENE_CONFIG: (state, config) => {
        state.sceneConfig = config;
    },
    UPDATE_CURRENT_EVENT_JUMP: (state, data) => {
        const currentSceneId = state.currentSceneId;
        if (!currentSceneId) {
            throw new Error('缺少必要参数');
        }
        const cScene = state.sceneConfig[currentSceneId];
        cScene.eventList[cScene.currentNodeInEdit].jumpContent = data;
    },
    UPDATE_CURRENT_EVENT_MODAL: (state, data) => {
        const currentSceneId = state.currentSceneId;
        if (!currentSceneId) {
            throw new Error('缺少必要参数');
        }
        const cScene = state.sceneConfig[currentSceneId];
        cScene.eventList[cScene.currentNodeInEdit].modalContent = data;
    },
    UPDATE_CURRENT_EVENT_SENIOR: (state, data) => {
        const currentSceneId = state.currentSceneId;
        if (!currentSceneId) {
            throw new Error('缺少必要参数');
        }
        const cScene = state.sceneConfig[currentSceneId];
        cScene.eventList[cScene.currentNodeInEdit].seniorContent = data;
    },
    UPDATE_CURRENT_EVENT_TYPE: (state, type) => {
        const currentSceneId = state.currentSceneId;
        if (!currentSceneId) {
            throw new Error('缺少必要参数');
        }
        const cScene = state.sceneConfig[currentSceneId];
        cScene.eventList[cScene.currentNodeInEdit].type = type;
    },
    SET_NODE_IN_EDIT: (state, nodeId) => {
        const currentSceneId = state.currentSceneId;
        if (!currentSceneId) {
            throw new Error('缺少必要参数');
        }
        state.sceneConfig[currentSceneId].currentNodeInEdit = nodeId;
    },
    SET_MODAL_SHOW: (state, show) => {
        state.modalShow = show;
    },
    SET_UPLOAD_MODAL_SHOW: (state, { show, replaceSceneId }) => {
        state.uploadModalShow = show;
        state.replaceSceneId = replaceSceneId;
    },
    SET_HIDE_NODES: (state, hideNodes) => {
        const currentScene = state.sceneConfig[state.currentSceneId];
        currentScene.hideNodes = hideNodes;
    },

    SET_GROUND_NODE: (state, groundNode) => {
        const currentScene = state.sceneConfig[state.currentSceneId];
        currentScene.groundNode = groundNode;
    },
    SET_CURRENT_NODE_LIST: (state, currentNodeList) => {
        state.currentNodeList = currentNodeList;
    },
    UPDATE_CURRENT_HDR_PIC: (state, hdrPic) => {
        const currentScene = state.sceneConfig[state.currentSceneId];
        currentScene.hdrPic = hdrPic;
    },
    SET_CITY_DETAIL: (state, cityDetail) => {
        state.cityDetail = cityDetail;
    },

    SET_LANGUAGE: (state, language) => {
        state.language = language;
    },
    SET_CAMERA_POSITION: (state, cameraPosition) => {
        const currentScene = state.sceneConfig[state.currentSceneId];
        currentScene.cameraPosition = cameraPosition;
    },
    SET_TOAST: (state, toastText) => {
        state.toastConfig.text = toastText;
        if (toastText) {
            state.toastConfig.show = true;
        } else {
            state.toastConfig.show = false;
        }
    }
};

const actions = {
    setToolbarType({ commit }, type) {
        commit('SET_TOOLBAR_TYPE', type);
    },

    setCurrentSceneId({ commit }, id) {
        commit('SET_CURRENT_SCENE_ID', id);
    },
    updateCurrentScene({ commit }, data) {
        commit('UPDATE_CURRENT_SCENE', data);
    },

    updateCurrentEvent({ commit }, data) {
        commit('UPDATE_CURRENT_EVENT', data);
    },
    updateCurrentEventJump({ commit }, data) {
        commit('UPDATE_CURRENT_EVENT_JUMP', data);
    },
    updateCurrentEventModal({ commit }, data) {
        commit('UPDATE_CURRENT_EVENT_MODAL', data);
    },
    updateCurrentEventSenior({ commit }, data) {
        commit('UPDATE_CURRENT_EVENT_SENIOR', data);
    },
    updateCurrentEventType({ commit }, type) {
        commit('UPDATE_CURRENT_EVENT_TYPE', type);
    },
    setNodeInEdit({ commit, state }, nodeId) {
        const currentScene = state.sceneConfig[state.currentSceneId];
        if (currentScene.groundNode && nodeId == currentScene.groundNode) return; // 地板节点不可编辑
        const currentNodeInEdit = currentScene.currentNodeInEdit;
        if (nodeId == currentNodeInEdit) return;
        const currentEventList = {
            ...currentScene.eventList
        };
        if (currentNodeInEdit) {
            const currentEvent =
                currentScene.eventList[currentScene.currentNodeInEdit];
                const isNoUseful = !currentEvent.jumpContent.toSceneId && !currentEvent.modalContent.text && !currentEvent.seniorContent.audioUrl && !currentEvent.seniorContent.questionList.length;
            if (isNoUseful) {
                // 如果没有name,无效事件，需要删除
                delete currentEventList[currentNodeInEdit];
            }
        }

        const orders = Object.values(currentScene.eventList).map(
            (event) => event.order
        );
        const maxOrder = Math.max.apply(null, [0, ...orders]) + 1;

        if (nodeId && !currentScene.eventList[nodeId]) {
            // 新的事件，先初始化event
            currentEventList[nodeId] = {
                type: 1,
                name: '',
                order: maxOrder + 1,
                modalContent: {
                    title: '',
                    text: ''
                },
                jumpContent: {
                    toSceneId: ''
                },
                seniorContent: {
                    type: 0,
                    questionList: [],
                    audioUrl: ''
                }
            };
        }
        commit('UPDATE_SCENE_EVENTS', currentEventList);
        commit('SET_NODE_IN_EDIT', nodeId);
    },
    updateSceneEvents({ commit }, events) {
        commit('UPDATE_SCENE_EVENTS', events);
    },
    setModalShow({ commit }, show) {
        commit('SET_MODAL_SHOW', show);
    },
    setUploadModalShow({ commit }, { replaceSceneId, show }) {
        commit('SET_UPLOAD_MODAL_SHOW', { replaceSceneId, show });
    },
    setSceneConfig({ commit }, config) {
        commit('SET_SCENE_CONFIG', config);
    },

    addSceneConfig({ commit, state }, { sceneId, config }) {
        const newSceneConfig = {
            ...state.sceneConfig
        };
        newSceneConfig[sceneId] = config;
        commit('SET_SCENE_CONFIG', newSceneConfig);
    },
    deleteSceneConfig({ commit, state }, sceneId) {
        const newSceneConfig = {
            ...state.sceneConfig
        };
        // 如果删除场景是当前场景，设置当前场景为主场景
        if (sceneId === state.currentSceneId) {
            const mainScene = Object.values(newSceneConfig).find(scene => scene.type === 'main');
            commit('SET_CURRENT_SCENE_ID', mainScene.id);
        }
        delete newSceneConfig[sceneId];
        commit('SET_SCENE_CONFIG', newSceneConfig);
    },
    addHideNode({ commit, state }, nodeName) {
        const { currentSceneId, sceneConfig } = state;
        const hideNodes = sceneConfig[currentSceneId].hideNodes;
        if (!hideNodes.includes(nodeName)) {
            const newHideNodes = [...hideNodes];
            newHideNodes.push(nodeName);
            commit('SET_HIDE_NODES', newHideNodes);
        }
    },
    removeHideNode({ commit, state }, nodeName) {
        const { currentSceneId, sceneConfig } = state;
        const hideNodes = [...sceneConfig[currentSceneId].hideNodes];
        const index = hideNodes.indexOf(nodeName);
        hideNodes.splice(index, 1);
        commit('SET_HIDE_NODES', hideNodes);
    },
    setGroundNode({ commit, state }, nodeName) {
        commit('SET_GROUND_NODE', nodeName);
    },

    setCurrentNodeList({ commit, state }, nodes) {
        const { currentSceneId, sceneConfig } = state;
        const currentScene = sceneConfig[currentSceneId];
        if (currentScene.groundNode) {
            const hasGround = nodes.some(node => node.name === currentScene.groundNode);
            if (!hasGround) {
                commit('SET_GROUND_NODE', '');
            }
        }

        commit('SET_CURRENT_NODE_LIST', nodes);
    },
    updateCurrentHdrPic({ commit }, hdrPic) {
        commit('UPDATE_CURRENT_HDR_PIC', hdrPic);
    },
    setCityDetail({ commit }, detail) {
        commit('SET_CITY_DETAIL', detail);
    },

    setLanguage({ commit }, lang) {
        commit('SET_LANGUAGE', lang);
    },
    setCameraPosition({ commit }, position) {
        commit('SET_CAMERA_POSITION', position);
    },
    setToast({ commit }, text) {
        commit('SET_TOAST', text);
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
        timer = setTimeout(() => {
            commit('SET_TOAST', '');
        }, 3000);
    }
};

export default {
    namespaced: true,
    state,
    mutations,
    actions
};
