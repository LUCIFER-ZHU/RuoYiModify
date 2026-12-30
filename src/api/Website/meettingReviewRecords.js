import request from '@/utils/request'

/**
 * 分页查询会议复盘记录列表
 * @param {Object} query - 查询参数
 * @param {number} [query.current] - 当前页码
 * @param {number} [query.size] - 每页条数
 * @param {string} [query.title] - 标题
 * @param {string} [query.userName] - 编写人
 * @returns {Promise<Object>} 分页结果
 */
export function listMeettingReviewRecords(query) {
  return request({
    url: '/business/meettingReviewRecords/list',
    method: 'get',
    params: query
  })
}

/**
 * 查询会议复盘记录详情
 * @param {number|string} id - 记录主键
 * @returns {Promise<Object>} 详情数据
 */
export function getMeettingReviewRecords(id) {
  return request({
    url: '/business/meettingReviewRecords/detail/' + id,
    method: 'get'
  })
}

/**
 * 新增会议复盘记录
 * @param {Object} data - 会议复盘记录数据
 * @returns {Promise<Object>} 新增结果
 */
export function addMeettingReviewRecords(data) {
  return request({
    url: '/business/meettingReviewRecords',
    method: 'post',
    data
  })
}

/**
 * 编辑会议复盘记录
 * @param {Object} data - 会议复盘记录数据
 * @returns {Promise<Object>} 编辑结果
 */
export function updateMeettingReviewRecords(data) {
  return request({
    url: '/business/meettingReviewRecords',
    method: 'put',
    data
  })
}

/**
 * 删除会议复盘记录
 * @param {number|string} id - 记录主键
 * @returns {Promise<Object>} 删除结果
 */
export function delMeettingReviewRecords(id) {
  return request({
    url: '/business/meettingReviewRecords/' + id,
    method: 'delete'
  })
}
