
import request from '@/utils/request';
import { API_PREFIX_BUSSINESS } from '@/utils/config';

/**
 * 语言列表
 */
export function queryLanguageList (pageNum, pageSize) {
    return request({
        url: `${API_PREFIX_BUSSINESS}/info/language/list`,
        method: 'post',
        data: {
            pageNum,
            pageSize
        }
    });
}

/**
 * 地址列表
 * @param {*} type
 * @returns
 */
export function queryAreaList (type = -1) {
    return request({
        url: `${API_PREFIX_BUSSINESS}/area/queryList/` + type,
        method: 'get'
    });
}

