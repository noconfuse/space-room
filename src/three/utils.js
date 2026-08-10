/**
 * 工具函数集合
 */

// 判断是否为移动端
export const isMobile = () => {
  if (typeof navigator === 'undefined') return false;
  const userAgentInfo = navigator.userAgent;
  const Agents = ['Android', 'iPhone', 'SymbianOS', 'Windows Phone', 'iPad', 'iPod'];
  return Agents.some((i) => userAgentInfo.includes(i));
};

// 防抖
export const debounce = (fn, wait = 100) => {
  let timer = null;
  return function (...args) {
    const context = this;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(context, args), wait);
  };
};

// 延时
export const delay = (duration) =>
  new Promise((resolve) => setTimeout(resolve, duration));