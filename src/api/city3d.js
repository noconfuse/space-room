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
