import { reactive } from 'vue';

/**
 * 全局弹窗状态单例（由 GlobalDialog.vue 渲染）
 * 通过函数式 API 调用，替代浏览器原生 alert / confirm / prompt
 */
export const dialogState = reactive({
  visible: false,
  type: 'alert', // 'alert' | 'confirm' | 'prompt'
  title: '',
  message: '',
  value: '',
  placeholder: '',
  okText: '确定',
  cancelText: '取消',
  danger: false,
  _resolve: null
});

function open(options) {
  // 若已有弹窗未关闭，先自动取消旧的，避免叠加
  if (dialogState.visible) {
    dialogState._resolve?.(null);
  }
  dialogState.type = options.type;
  dialogState.title = options.title || '';
  dialogState.message = options.message || '';
  dialogState.value = options.value || '';
  dialogState.placeholder = options.placeholder || '';
  dialogState.okText = options.okText || '确定';
  dialogState.cancelText = options.cancelText || '取消';
  dialogState.danger = !!options.danger;
  dialogState.visible = true;

  return new Promise((resolve) => {
    dialogState._resolve = resolve;
  });
}

export function closeDialog(result) {
  dialogState.visible = false;
  const resolve = dialogState._resolve;
  dialogState._resolve = null;
  resolve?.(result);
}

export const dialog = {
  /**
   * 普通提示（替代 alert）
   * @returns {Promise<void>}
   */
  alert(message, { title = '', okText = '确定' } = {}) {
    return open({ type: 'alert', message, title, okText });
  },

  /**
   * 确认框（替代 confirm）
   * @returns {Promise<boolean>} 用户点击确定返回 true，取消返回 false
   */
  confirm(message, { title = '', okText = '确定', cancelText = '取消', danger = false } = {}) {
    return open({ type: 'confirm', message, title, okText, cancelText, danger }).then(
      (r) => r === true
    );
  },

  /**
   * 输入框（替代 prompt）
   * @returns {Promise<string|null>} 输入内容，取消返回 null
   */
  prompt(message, { title = '', value = '', placeholder = '', okText = '确定', cancelText = '取消' } = {}) {
    return open({
      type: 'prompt',
      message,
      title,
      value,
      placeholder,
      okText,
      cancelText
    }).then((r) => (typeof r === 'string' ? r : null));
  }
};
