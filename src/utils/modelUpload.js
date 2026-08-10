/**
 * 模型文件上传：
 * 文件上传到后端持久化存储（server/uploads），返回可长期访问的服务端路径，
 * 保存到云端配置后刷新 / 发布部署依然有效。
 * 支持 .glb / .gltf / .fbx / .obj 单文件，以及包含上述格式的 .zip 压缩包。
 */

export const MODEL_FORMATS = ['glb', 'gltf', 'fbx', 'obj'];
export const SUPPORT_TIP =
  '支持 .glb / .gltf / .fbx / .obj / .zip（zip 内包含模型文件即可）';
export const ACCEPT = '.glb,.gltf,.fbx,.obj,.zip';

const MAX_MB = 300;

/**
 * 校验文件格式与大小
 * @returns {string} 错误信息，空字符串表示通过
 */
export const validateModelFile = (file) => {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext !== 'zip' && !MODEL_FORMATS.includes(ext)) {
    return '不支持的文件格式：请上传 .glb / .gltf / .fbx / .obj 或 .zip';
  }
  if (file.size > MAX_MB * 1024 * 1024) {
    return `文件过大，单文件不能超过 ${MAX_MB}MB`;
  }
  return '';
};

/**
 * 上传模型文件到服务器，返回持久化元信息 { url, ext, name }
 */
export const uploadModelFile = async (file) => {
  const err = validateModelFile(file);
  if (err) throw new Error(err);

  const fd = new FormData();
  fd.append('file', file);
  let res;
  try {
    res = await fetch('/api/upload/model', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('spaceroam_token') || ''}`
      },
      body: fd
    });
  } catch {
    throw new Error('网络错误，上传失败，请重试');
  }
  if (res.status === 401) throw new Error('上传模型需要登录，请先登录');
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || '上传失败');
  return data;
};

/**
 * 上传 HDR 环境贴图到服务器，返回持久化元信息 { url, name }
 */
export const uploadHdrFile = async (file) => {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (ext !== 'hdr') throw new Error('仅支持 .hdr 格式的环境贴图');
  if (file.size > 100 * 1024 * 1024) {
    throw new Error('文件过大，HDR 文件不能超过 100MB');
  }

  const fd = new FormData();
  fd.append('file', file);
  let res;
  try {
    res = await fetch('/api/upload/hdr', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('spaceroam_token') || ''}`
      },
      body: fd
    });
  } catch {
    throw new Error('网络错误，上传失败，请重试');
  }
  if (res.status === 401) throw new Error('上传 HDR 需要登录，请先登录');
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || '上传失败');
  return data;
};

export const AUDIO_FORMATS = ['mp3', 'wav', 'ogg'];
export const AUDIO_SUPPORT_TIP = '支持 .mp3 / .wav / .ogg，建议 30MB 以内';
export const AUDIO_ACCEPT = '.mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg';
export const AUDIO_MAX_MB = 30;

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
 */
export const uploadAudioFile = async (file) => {
  const err = validateAudioFile(file);
  if (err) throw new Error(err);

  const fd = new FormData();
  fd.append('file', file);
  let res;
  try {
    res = await fetch('/api/upload/audio', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${localStorage.getItem('spaceroam_token') || ''}`
      },
      body: fd
    });
  } catch {
    throw new Error('网络错误，上传失败，请重试');
  }
  if (res.status === 401) throw new Error('上传音频需要登录，请先登录');
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || '上传失败');
  return data;
};
