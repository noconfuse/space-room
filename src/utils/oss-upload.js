import OSS from 'ali-oss';
import { getUpdateAccess } from '@/api/upload';
import { parseTime } from '.';

const storeBase = 'other/';

let OSSClient;
let abortCheckpoint;
export const initOSS = async () => {
    const { data } = await getUpdateAccess();
    OSSClient = new OSS({
        accessKeyId: data.accessKey,
        accessKeySecret: data.accessSecret,
        stsToken: data.securityToken,
        // region表示您申请OSS服务所在的地域，例如oss-cn-hangzhou。
        region: 'oss-cn-shanghai',
        bucket: 'him-project'
    });
};

export const multipartUpload = async (file, onProgress) => {
    if (!OSSClient) {
        await initOSS();
    }
    const storePath = `${storeBase}${parseTime(new Date(), '{y}-{m}-{d}')}/${
        file.name
    }`;
    const res = await OSSClient.multipartUpload(storePath, file, {
        parallel: 4,
        partSize: 1024 * 1024,
        progress: (p, cpt) => {
            onProgress(p);
            abortCheckpoint = cpt;
        }
    });
    return res;
};

export const abortUpload = () => {
    OSSClient && OSSClient.abortMultipartUpload(abortCheckpoint.name, abortCheckpoint.uploadId);
};
