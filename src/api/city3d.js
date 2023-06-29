import request from '@/utils/request';
import { API_PREFIX_BUSSINESS } from '@/utils/config';

export function getCityDetail(uuid) {
    return request({
        url: `${API_PREFIX_BUSSINESS}/info/exhibition/hall/city/detail/${uuid}`,
        method: 'get'
    });
}

export function updateCityDetail(uuid, data) {
    return request({
        url: `${API_PREFIX_BUSSINESS}/info/exhibition/hall/city/update/${uuid}`,
        method: 'put',
        data
    });
}

export function authorUpdate(uuid, data) {
    return request({
        url: `${API_PREFIX_BUSSINESS}/info/exhibition/hall/city/authorUpdate/${uuid}`,
        method: 'put',
        data
    });
}

export function stagingAdd(content) {
    return request({
        url: `/info/staging/add`,
        method: 'post',
        data: {
            dataContent: content
        }
    });
}

export function getStagingDetail() {
    return request({
        url: `/info/staging/detailByDataId`,
        method: 'get'

    });
}

export function fanyi(data) {
    return request({
        url: '/him-utility/fanyi/fanyi',
        method: 'post',
        data
    });
}
