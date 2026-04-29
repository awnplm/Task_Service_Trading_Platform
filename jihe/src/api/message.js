import request from '@/utils/request'

// 发送消息
export function sendMessage(data) {
  return request({
    url: '/api/message/send',
    method: 'post',
    data
  })
}

// 获取消息列表
export function getMessageList(type) {
  return request({
    url: '/api/message/list',
    method: 'get',
    params: { type }
  })
}

// 获取未读消息数量
export function getUnreadCount() {
  return request({
    url: '/api/message/unread/count',
    method: 'get'
  })
}

// 标记消息已读
export function markMessageAsRead(messageId) {
  return request({
    url: `/api/message/read/${messageId}`,
    method: 'put'
  })
}

// 批量标记消息已读
export function markMultipleMessagesAsRead(messageIds) {
  return request({
    url: '/api/message/read/batch',
    method: 'put',
    data: messageIds
  })
}

// 删除与特定用户的所有聊天记录
export function deleteConversation(contactId) {
  return request({
    url: `/api/message/conversation/${contactId}`,
    method: 'delete'
  })
} 