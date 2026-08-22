/**
 * 模型文件上传：
 * 文件上传到后端持久化存储（server/uploads），返回可长期访问的服务端路径，
 * 保存到云端配置后刷新 / 发布部署依然有效。
 * 支持 .glb / .gltf 单文件，以及包含上述格式的 .zip 压缩包。
 */

export const MODEL_FORMATS = ['glb', 'gltf'];
export const SUPPORT_TIP =
  '支持 .glb / .gltf / .zip（zip 内包含模型文件即可）';
export const ACCEPT = '.glb,.gltf,.zip';

const MAX_MB = 200;

export const HDR_MAX_MB = 50;
export const AUDIO_MAX_MB = 30;

/**
 * 校验文件格式与大小
 * @returns {string} 错误信息，空字符串表示通过
 */
export const validateModelFile = (file) => {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext !== 'zip' && !MODEL_FORMATS.includes(ext)) {
    return '不支持的文件格式：请上传 .glb / .gltf 或 .zip';
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    return `文件过大，单文件不能超过 ${MAX_MB}MB`;
  }
  return '';
};

/**
 * 带进度上传底层实现：
 * fetch 不支持上传进度，改用 XMLHttpRequest 的 upload.onprogress。
 * @param {string} url 上传接口
 * @param {File} file 文件
 * @param {(p: { loaded: number, total: number, percent: number }) => void} [onProgress]
 * @param {string} loginErrMsg 401 时的提示语
 */
const uploadWithProgress = (url, file, onProgress, loginErrMsg) =>
  new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append('file', file);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    const token = localStorage.getItem('spaceroam_token') || '';
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (e) => {
      if (onProgress && e.lengthComputable && e.total > 0) {
        onProgress({
          loaded: e.loaded,
          total: e.total,
          percent: Math.min(100, Math.round((e.loaded / e.total) * 100))
        });
      }
    };

    xhr.onerror = () => reject(new Error('网络错误，上传失败，请重试'));
    xhr.onabort = () => reject(new Error('上传已取消'));
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText || '{}');
      } catch {
        /* 响应非 JSON（如网关/代理返回的 HTML 错误页），走统一错误提示 */
      }
      if (xhr.status === 401) reject(new Error(loginErrMsg));
      else if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else if (xhr.status === 413) {
        reject(
          new Error(
            '文件过大，超出服务器/网关的上传限制（413）。若部署在 Nginx 等反向代理后，需调大其 client_max_body_size。'
          )
        );
      } else {
        reject(new Error(data.message || `上传失败（HTTP ${xhr.status}）`));
      }
    };

    xhr.send(fd);
  });

/**
 * 上传模型文件到服务器，返回持久化元信息 { url, ext, name }
 * @param {File} file 模型文件
 * @param {(p: { loaded: number, total: number, percent: number }) => void} [onProgress] 上传进度回调
 */
export const uploadModelFile = async (file, onProgress) => {
  const err = validateModelFile(file);
  if (err) throw new Error(err);
  return uploadWithProgress('/api/upload/model', file, onProgress, '上传模型需要登录，请先登录');
};

/**
 * 上传 HDR 环境贴图到服务器，返回持久化元信息 { url, name }
 * @param {File} file HDR 文件
 * @param {(p: { loaded: number, total: number, percent: number }) => void} [onProgress] 上传进度回调
 */
export const uploadHdrFile = async (file, onProgress) => {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext !== 'hdr') throw new Error('仅支持 .hdr 格式的环境贴图');
  if (file.size > HDR_MAX_MB * 1024 * 1024) {
    throw new Error(`文件过大，HDR 文件不能超过 ${HDR_MAX_MB}MB`);
  }
  return uploadWithProgress('/api/upload/hdr', file, onProgress, '上传 HDR 需要登录，请先登录');
};

export const AUDIO_FORMATS = ['mp3', 'wav', 'ogg'];
export const AUDIO_SUPPORT_TIP = '支持 .mp3 / .wav / .ogg，建议 30MB 以内';
export const AUDIO_ACCEPT = '.mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg';

/**
 * 校验音频文件格式与大小
 */
export const validateAudioFile = (file) => {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (!AUDIO_FORMATS.includes(ext)) {
    return '音频仅支持 .mp3 / .wav / .ogg 格式';
  }
  if (file.size > AUDIO_MAX_MB * 1024 * 1024) {
    return `音频文件过大，不能超过 ${AUDIO_MAX_MB}MB`;
  }
  return '';
};

/**
 * 上传音频到服务器，返回持久化元信息 { url, ext, name }
 * @param {File} file 音频文件
 * @param {(p: { loaded: number, total: number, percent: number }) => void} [onProgress] 上传进度回调
 */
export const uploadAudioFile = async (file, onProgress) => {
  const err = validateAudioFile(file);
  if (err) throw new Error(err);
  return uploadWithProgress('/api/upload/audio', file, onProgress, '上传音频需要登录，请先登录');
};
