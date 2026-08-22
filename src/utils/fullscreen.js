/**
 * 浏览器全屏工具：进入全屏会隐藏移动端浏览器的地址栏 / 底部导航，横屏漫游时腾出可视空间。
 * 兼容各浏览器前缀（含 iOS Safari / Android Chrome）。
 */

export const isFullscreen = () =>
  !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.webkitIsFullScreen
  );

export const requestFullscreen = () => {
  const el = document.documentElement;
  const req =
    el.requestFullscreen?.() ||
    el.webkitRequestFullscreen?.() ||
    el.msRequestFullscreen?.();
  if (req && req.catch) req.catch(() => {});
  return req;
};

export const exitFullscreen = () => {
  const doc = document;
  const res =
    doc.exitFullscreen?.() ||
    doc.webkitExitFullscreen?.() ||
    doc.msExitFullscreen?.();
  if (res && res.catch) res.catch(() => {});
  return res;
};

export const toggleFullscreen = () => {
  if (isFullscreen()) exitFullscreen();
  else requestFullscreen();
};

export const onFullscreenChange = (cb) => {
  const handler = () => cb(isFullscreen());
  document.addEventListener('fullscreenchange', handler);
  document.addEventListener('webkitfullscreenchange', handler);
  return () => {
    document.removeEventListener('fullscreenchange', handler);
    document.removeEventListener('webkitfullscreenchange', handler);
  };
};
