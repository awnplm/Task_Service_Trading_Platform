<template>
  <div class="page-container">
    <div class="chat-container">
      <!-- 左侧联系人列表 -->
      <div class="contact-list-container">
        <div class="search-bar">
          <el-input placeholder="搜索联系人" prefix-icon="el-icon-search" v-model="searchText" clearable></el-input>
        </div>
        
        <div class="contact-tabs">
          <el-tabs v-model="contactTab">
            <el-tab-pane label="消息" name="messages">
              <div v-if="isLoading" class="loading-state">
                <el-skeleton :rows="3" animated />
              </div>
              <div v-else-if="contactList.length === 0" class="empty-state">
                <el-empty description="暂无消息" />
              </div>
              <div v-else class="contacts">
                <div 
                  v-for="contact in filteredContacts" 
                  :key="contact.id" 
                  class="contact-item"
                  :class="{ 'active': currentContact && currentContact.id === contact.id }"
                  @click="selectContact(contact)"
                >
                  <div class="avatar">
                    <el-avatar :size="50">{{ contact.username && contact.username.substring(0, 1) || '用' }}</el-avatar>
                    <div v-if="getUnreadCount(contact.id) > 0" class="badge">{{ getUnreadCount(contact.id) }}</div>
                  </div>
                  <div class="contact-info">
                    <div class="contact-name">{{ contact.username || '未知用户' }}</div>
                    <div class="last-message">{{ getLastMessage(contact.id) }}</div>
                  </div>
                  <div class="contact-time">{{ formatContactTime(getLastMessageTime(contact.id)) }}</div>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      
      <!-- 右侧聊天区域 -->
      <div class="chat-area">
        <template v-if="currentContact">
          <!-- 聊天头部 -->
          <div class="chat-header">
            <div class="chat-title">{{ currentContact ? currentContact.username || '未知用户' : '未知用户' }}</div>
            <div class="chat-actions">
              <el-button type="primary" size="small" @click="openNicknameDialog">备注</el-button>
              <el-popconfirm
                title="确定要关闭当前聊天框吗？"
                confirm-button-text="确定"
                cancel-button-text="取消"
                @confirm="handleDeleteConversation"
              >
                <template #reference>
                  <el-button type="info" size="small">关闭聊天框</el-button>
                </template>
              </el-popconfirm>
            </div>
          </div>
          
          <!-- 聊天消息区域 -->
          <div class="message-area" ref="messageArea">
            <div v-if="isLoadingMessages" class="loading-state">
              <el-skeleton :rows="5" animated />
            </div>
            <div v-else-if="currentMessages.length === 0" class="empty-state">
              <el-empty description="暂无消息记录" />
            </div>
            <div v-else class="messages">
              <div 
                v-for="msg in currentMessages" 
                :key="msg.id" 
                class="message-item"
                :class="{ 'self': msg.senderId === currentUserId, 'system': msg.senderId === 0 }"
                :data-type="msg.senderId === 0 ? 'system' : 'normal'"
              >
                <div class="message-avatar" v-if="msg.senderId !== 0">
                  <el-avatar :size="36">
                    {{ msg.senderId === currentUserId ? 
                      '我' : (msg.senderName && msg.senderName.substring(0, 1) || '对') }}
                  </el-avatar>
                </div>
                <div class="message-content">
                  <div class="message-sender" v-if="msg.senderId !== currentUserId && msg.senderId !== 0">
                    {{ msg.senderName || '对方' }}
                  </div>
                  <div class="message-bubble">
                    {{ msg.content }}
                  </div>
                  <div class="message-time">
                    {{ formatTime(msg.createTime) }}
                  </div>
                  <!-- 系统消息下方添加联系按钮 -->
                  <div v-if="msg.senderId === 0 && shouldShowContactButton(msg.content)" class="message-actions">
                    <el-button 
                      type="primary" 
                      size="small" 
                      @click="handleStartChatWithUserFromMessage(msg.content)"
                    >
                      联系{{ extractUsername(msg.content) }}
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- 聊天输入区域 -->
          <div class="input-area">
            <div class="toolbar">
              <el-button @click="showEmojiDialog = true" type="primary" size="small">
                <el-icon class="button-icon"><Smile /></el-icon>
                <span>表情</span>
              </el-button>
            </div>
            <div class="message-input">
          <el-input
                v-model="newMessage"
            type="textarea"
                :rows="3"
                placeholder="请输入消息..."
                resize="none"
                @keyup.enter.native.ctrl="handleSendMessage"
                @keydown.native="handleKeyDown"
              ></el-input>
            </div>
            <div class="send-actions">
              <span class="send-tip">按 Ctrl+Enter 发送</span>
              <el-button type="primary" @click="handleSendMessage" :disabled="!newMessage.trim()">发送</el-button>
            </div>
          </div>
        </template>
        
        <div v-else class="no-chat-selected">
          <el-empty description="请选择一个联系人开始聊天" :image-size="200">
            <template #description>
              <p>请从左侧选择一个联系人开始聊天</p>
            </template>
          </el-empty>
        </div>
      </div>
    </div>
    
    <!-- 设置昵称对话框 -->
    <el-dialog title="备注" v-model="nicknameDialogVisible" width="35%" class="nickname-dialog">
      <el-form :model="nicknameForm" label-width="80px">
        <el-form-item label="备注">
          <el-input v-model="nicknameForm.nickname" placeholder="请输入备注" size="large"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="nicknameDialogVisible = false" size="large">取消</el-button>
          <el-button type="primary" @click="handleUpdateNickname" size="large">确定</el-button>
        </span>
      </template>
    </el-dialog>
    
    <!-- 表情选择对话框 -->
    <el-dialog
      v-model="showEmojiDialog"
      title="选择表情"
      width="400px"
      :show-close="true"
      :close-on-click-modal="true"
      :close-on-press-escape="true"
      custom-class="emoji-dialog"
    >
      <div class="emoji-container">
        <div class="emoji-categories">
          <div class="emoji-category active" data-category="smileys" @click="selectCategory('smileys')">😀</div>
          <div class="emoji-category" data-category="gestures" @click="selectCategory('gestures')">👋</div>
          <div class="emoji-category" data-category="people" @click="selectCategory('people')">👨</div>
          <div class="emoji-category" data-category="animals" @click="selectCategory('animals')">🐶</div>
          <div class="emoji-category" data-category="food" @click="selectCategory('food')">🍎</div>
          <div class="emoji-category" data-category="travel" @click="selectCategory('travel')">🚗</div>
          <div class="emoji-category" data-category="activities" @click="selectCategory('activities')">⚽</div>
          <div class="emoji-category" data-category="objects" @click="selectCategory('objects')">💡</div>
          <div class="emoji-category" data-category="symbols" @click="selectCategory('symbols')">❤️</div>
        </div>
        <div class="emoji-list">
          <template v-if="currentCategory === 'smileys'">
            <div v-for="emoji in smileys" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'gestures'">
            <div v-for="emoji in gestures" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'people'">
            <div v-for="emoji in people" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'animals'">
            <div v-for="emoji in animals" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'food'">
            <div v-for="emoji in foods" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'travel'">
            <div v-for="emoji in travel" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'activities'">
            <div v-for="emoji in activities" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'objects'">
            <div v-for="emoji in objects" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
          <template v-else-if="currentCategory === 'symbols'">
            <div v-for="emoji in symbols" :key="emoji" class="emoji" @click="selectEmoji(emoji)">{{ emoji }}</div>
          </template>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMessageList, markMessageAsRead, markMultipleMessagesAsRead, sendMessage as apiSendMessage, deleteConversation } from '@/api/message'
import { getUserInfo, updateNickname } from '@/api/user'

export default {
  name: 'MessageView',
  setup() {
    // 基础数据
    const messages = ref([])
    const currentUserId = ref(null)
    const currentContact = ref(null)
    const newMessage = ref('')
    const messageArea = ref(null)
    const searchText = ref('')
    const contactTab = ref('messages')
    
    // 加载状态
    const isLoading = ref(false)
    const isLoadingMessages = ref(false)
    
    // 联系人列表（从消息中提取）
    const contactList = computed(() => {
      const contacts = new Map()
      
      messages.value.forEach(msg => {
        // 对方ID（如果我是发送者，则为接收者；如果我是接收者，则为发送者）
        const otherId = msg.senderId === currentUserId.value ? msg.receiverId : msg.senderId
        
        if (!contacts.has(otherId)) {
          contacts.set(otherId, {
            id: otherId,
            username: msg.senderId === currentUserId.value ? msg.receiverName : msg.senderName,
            lastMessage: msg,
            unreadCount: msg.senderId !== currentUserId.value && msg.status === 0 ? 1 : 0
          })
        } else {
          const contact = contacts.get(otherId)
          // 更新最后一条消息（如果更新）
          if (new Date(msg.createTime) > new Date(contact.lastMessage.createTime)) {
            contact.lastMessage = msg
          }
          // 更新未读消息计数
          if (msg.senderId !== currentUserId.value && msg.status === 0) {
            contact.unreadCount++
          }
        }
      })
      
      return Array.from(contacts.values()).sort((a, b) => {
        return new Date(b.lastMessage.createTime) - new Date(a.lastMessage.createTime)
      })
    })
    
    // 根据搜索过滤联系人
    const filteredContacts = computed(() => {
      if (!searchText.value) return contactList.value
      return contactList.value.filter(contact => 
        contact.username && contact.username.toLowerCase().includes(searchText.value.toLowerCase())
      )
    })
    
    // 当前聊天的消息
    const currentMessages = computed(() => {
      if (!currentContact.value) return []
      
      return messages.value.filter(msg => 
        (msg.senderId === currentUserId.value && msg.receiverId === currentContact.value.id) ||
        (msg.receiverId === currentUserId.value && msg.senderId === currentContact.value.id)
      ).sort((a, b) => new Date(a.createTime) - new Date(b.createTime))
    })
    
    // 获取用户信息
    const fetchCurrentUser = async () => {
      try {
        const res = await getUserInfo()
        if (res.code === 200 && res.data) {
          currentUserId.value = res.data.id
          console.log('当前用户ID:', currentUserId.value)
        }
      } catch (error) {
        console.error('获取当前用户信息失败:', error)
      }
    }

    // 获取消息列表
    const fetchMessages = async () => {
      isLoading.value = true
      
      try {
        const res = await getMessageList()
        
        if (res.code === 200) {
          messages.value = res.data || []
          console.log('获取到消息列表:', messages.value)
        } else {
          ElMessage.error(res.message || '获取消息失败')
        }
      } catch (error) {
        console.error('获取消息列表失败:', error)
        ElMessage.error('获取消息失败，请检查网络连接')
      } finally {
        isLoading.value = false
      }
    }
    
    // 选择联系人
    const selectContact = (contact) => {
      currentContact.value = contact
      
      // 标记该联系人的所有未读消息为已读
      markContactMessagesAsRead(contact.id)
      
      // 滚动到底部
      scrollToBottom()
    }
    
    // 标记联系人的所有未读消息为已读
    const markContactMessagesAsRead = async (contactId) => {
      // 获取所有来自该联系人的未读消息ID
      const unreadIds = messages.value
        .filter(msg => msg.senderId === contactId && msg.receiverId === currentUserId.value && msg.status === 0)
        .map(msg => msg.id)
      
      if (unreadIds.length === 0) return
      
      try {
        const res = await markMultipleMessagesAsRead(unreadIds)
        
        if (res.code === 200) {
          // 更新本地消息状态
          unreadIds.forEach(id => {
            const msgIndex = messages.value.findIndex(m => m.id === id)
            if (msgIndex !== -1) {
              messages.value[msgIndex].status = 1
            }
          })
        }
      } catch (error) {
        console.error('标记消息已读失败:', error)
      }
    }
    
    // 获取联系人的未读消息数量
    const getUnreadCount = (contactId) => {
      return messages.value.filter(
        msg => msg.senderId === contactId && 
        msg.receiverId === currentUserId.value && 
        msg.status === 0
      ).length
    }
    
    // 获取联系人的最后一条消息内容
    const getLastMessage = (contactId) => {
      const contact = contactList.value.find(c => c.id === contactId)
      if (contact && contact.lastMessage) {
        return contact.lastMessage.content || ''
      }
      return ''
    }
    
    // 获取联系人的最后一条消息时间
    const getLastMessageTime = (contactId) => {
      const contact = contactList.value.find(c => c.id === contactId)
      if (contact && contact.lastMessage) {
        return contact.lastMessage.createTime || null
      }
      return null
    }
    
    // 滚动到底部
    const scrollToBottom = () => {
      nextTick(() => {
        if (messageArea.value) {
          messageArea.value.scrollTop = messageArea.value.scrollHeight
        }
      })
    }
    
    // 格式化联系人列表中的时间显示
    const formatContactTime = (timestamp) => {
      if (!timestamp) return ''
      
      const date = new Date(timestamp)
      const now = new Date()
      const diff = Math.floor((now - date) / 1000)
      
      // 今天内显示时间
      if (diff < 86400 && date.getDate() === now.getDate()) {
        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
      }
      
      // 昨天
      if (diff < 86400 * 2 && date.getDate() === now.getDate() - 1) {
        return '昨天'
      }
      
      // 一周内显示星期几
      if (diff < 86400 * 7) {
        const days = ['日', '一', '二', '三', '四', '五', '六']
        return `周${days[date.getDay()]}`
      }
      
      // 更早显示日期
      return `${date.getMonth() + 1}/${date.getDate()}`
    }
    
    // 格式化消息时间显示
    const formatTime = (timestamp) => {
      if (!timestamp) return ''
      
      const date = new Date(timestamp)
      const now = new Date()
      
      // 显示时间
      const timeStr = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
      
      // 如果是今天
      if (date.getDate() === now.getDate() && 
          date.getMonth() === now.getMonth() && 
          date.getFullYear() === now.getFullYear()) {
        return timeStr
      }
      
      // 如果是昨天
      const yesterday = new Date(now)
      yesterday.setDate(now.getDate() - 1)
      if (date.getDate() === yesterday.getDate() && 
          date.getMonth() === yesterday.getMonth() && 
          date.getFullYear() === yesterday.getFullYear()) {
        return `昨天 ${timeStr}`
      }
      
      // 其他日期
      return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${timeStr}`
    }
    
    // 监听消息列表变化，自动滚动到底部
    watch(currentMessages, () => {
      scrollToBottom()
    }, { deep: true })
    
    // 监听输入框按键事件，防止回车键直接发送（需要Ctrl+Enter）
    const handleKeyDown = (e) => {
      // 如果按下Enter但没有按Ctrl，则阻止默认行为
      if (e.key === 'Enter' && !e.ctrlKey) {
        e.preventDefault()
      }
    }
    
    // 初始化新联系人聊天
    const handleInitializeChat = (target) => {
      // 获取当前用户信息
      getUserInfo().then(res => {
        if (res.code === 200 && res.data) {
          const senderName = res.data.username || '我'
          
          // 创建一个系统提示消息
          const systemMessage = {
            id: Date.now(), // 临时ID
            senderId: 0, // 0表示系统消息
            senderName: '系统',
            receiverId: currentUserId.value,
            receiverName: senderName,
            content: `您已开始与 ${target.username} 的聊天`,
            createTime: new Date().toISOString(),
            status: 1, // 已读
            messageType: 2 // 系统消息类型
          }
          
          // 添加到消息列表中
          messages.value.push(systemMessage)
          
          // 滚动到底部
          scrollToBottom()
        }
      }).catch(error => {
        console.error('获取当前用户信息失败:', error)
      })
    }

    // 发送消息
    const handleSendMessage = async () => {
      if (!newMessage.value.trim() || !currentContact.value) return
      
      // 保存当前消息内容，然后立即清空输入框，避免重复发送
      const messageContent = newMessage.value.trim()
      newMessage.value = ''
      
      try {
        // 显示发送中状态
        isLoadingMessages.value = true
        
        const messageData = {
          receiverId: currentContact.value.id,
          content: messageContent,
          messageType: 0
        }
        
        const res = await apiSendMessage(messageData)
        
            if (res.code === 200) {
          // 手动添加消息到列表，避免重新获取整个列表导致的性能问题
          if (res.data) {
            // 如果后端返回了完整的消息对象，直接添加
            messages.value.push(res.data)
          } else {
            // 获取当前用户信息，确保有正确的发送者名称
            let senderName = '我'
            const currentUserInfo = await getUserInfo()
            if (currentUserInfo.code === 200 && currentUserInfo.data && currentUserInfo.data.username) {
              senderName = currentUserInfo.data.username
            }
            
            // 否则构造一个临时消息对象
            const tempMessage = {
              id: Date.now(), // 临时ID
              senderId: currentUserId.value,
              senderName: senderName,
              receiverId: currentContact.value.id,
              receiverName: currentContact.value.username || '对方',
              content: messageContent,
              createTime: new Date().toISOString(),
              status: 1, // 已读
              messageType: 0
            }
            messages.value.push(tempMessage)
          }
          
          // 滚动到底部
          scrollToBottom()
        } else {
          ElMessage.error(res.message || '发送失败')
          // 发送失败，恢复消息内容
          newMessage.value = messageContent
        }
      } catch (error) {
        console.error('发送消息失败:', error)
        ElMessage.error('发送失败，请检查网络连接')
        // 发送失败，恢复消息内容
        newMessage.value = messageContent
      } finally {
        isLoadingMessages.value = false
      }
    }
    
    // 从系统消息内容中提取用户名
    const extractUsername = (content) => {
      if (!content) return '';
      
      // 匹配模式: "用户名 已(做了某事)"
      const userPattern = /([^\s]+)\s+(预约了|接受了|已确认|放弃了|取消了|已取消)/;
      const match = content.match(userPattern);
      
      if (match && match[1]) {
        return match[1];
      }
      
      return '';
    };
    
    // 判断是否应该显示联系按钮
    const shouldShowContactButton = (content) => {
      return extractUsername(content) !== '';
    };
    
    // 从消息内容中启动与用户的聊天
    const handleStartChatWithUserFromMessage = (content) => {
      const username = extractUsername(content);
      if (!username) return;
      
      // 尝试通过用户名查找用户
      const matchingContact = contactList.value.find(c => 
        c.username === username || 
        c.username.includes(username) || 
        username.includes(c.username)
      );
      
      if (matchingContact) {
        selectContact(matchingContact);
      } else {
        ElMessage.warning(`未找到用户"${username}"的联系方式`);
      }
    };
    
    // 删除聊天窗口
    const handleDeleteConversation = async () => {
      try {
        // 不再调用后端API删除消息
        // 只在前端从联系人列表中移除当前联系人
        const contactId = currentContact.value.id
        
        // 将该联系人的消息标记为已删除（在前端）
        messages.value = messages.value.filter(msg => 
          !((msg.senderId === contactId && msg.receiverId === currentUserId.value) || 
            (msg.senderId === currentUserId.value && msg.receiverId === contactId))
        )
        
        // 显示成功消息
        ElMessage.success('聊天窗口已关闭')
        
        // 清除当前联系人
        currentContact.value = null
        
        scrollToBottom()
      } catch (error) {
        console.error('关闭聊天窗口失败:', error)
        ElMessage.error('关闭失败，请重试')
      }
    }
    
    // 组件挂载时获取数据
    onMounted(async () => {
      await fetchCurrentUser()
      await fetchMessages()
      
      // 检查是否有从任务/服务详情页面跳转过来的消息目标
      const messageTarget = localStorage.getItem('messageTarget')
      console.log('检测到消息目标:', messageTarget)
      
      if (messageTarget) {
        try {
          const target = JSON.parse(messageTarget)
          console.log('解析消息目标:', target)
          
          // 延迟一下确保消息列表已加载完成
          setTimeout(() => {
            // 检查是否已经有这个联系人的聊天
            const existingContact = contactList.value.find(c => c.id === target.id)
            console.log('现有联系人:', existingContact)
          
            if (existingContact) {
              console.log('选择现有联系人')
              selectContact(existingContact)
            } else {
              console.log('创建新的聊天')
              // 创建新的聊天
              currentContact.value = {
                id: target.id,
                username: target.username
              }
              
              // 如果是新联系人，直接创建一个初始化消息
              console.log('初始化新联系人聊天')
              handleInitializeChat(target)
            }
          
            // 切换到消息标签
            contactTab.value = 'messages'
          
            // 清除localStorage中的消息目标
            localStorage.removeItem('messageTarget')
          }, 500)
        } catch (error) {
          console.error('处理消息目标失败:', error)
        }
      }
    })
    
    // 设置昵称对话框
    const nicknameDialogVisible = ref(false)
    const nicknameForm = ref({ nickname: '' })
    
    // 打开昵称设置对话框
    const openNicknameDialog = () => {
      if (currentContact.value) {
        nicknameForm.value.nickname = currentContact.value.username || ''
      } else {
        nicknameForm.value.nickname = ''
      }
      nicknameDialogVisible.value = true
    }
    
    // 处理设置昵称
    const handleUpdateNickname = async () => {
      try {
        const res = await updateNickname(nicknameForm.value.nickname)
        if (res.code === 200) {
          ElMessage.success('备注设置成功')
          
          // 更新当前联系人的昵称
          if (currentContact.value) {
            currentContact.value.username = nicknameForm.value.nickname
          }
          
          // 关闭对话框
          nicknameDialogVisible.value = false
          
          // 刷新消息列表
          await fetchMessages()
        } else {
          ElMessage.error(res.message || '备注设置失败')
        }
      } catch (error) {
        console.error('设置备注失败:', error)
        ElMessage.error('设置备注失败，请检查网络连接')
      }
    }
    
    // 表情相关
    const currentCategory = ref('smileys')
    const showEmojiDialog = ref(false)
    
    // 表情列表
    const smileys = ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚']
    const gestures = ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '👍', '👎']
    const people = ['👨', '👩', '🧑', '👧', '👦', '🧒', '👶', '👵', '👴', '🧓', '👱‍♀️', '👱', '👸', '🤴', '👰', '🤵', '👼', '🤶', '🎅', '🧙‍♀️']
    const animals = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆']
    const foods = ['🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬']
    const travel = ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🛻', '🚚', '🚛', '🚜', '🛵', '🏍️', '🛺', '🚲', '🛴', '🚨']
    const activities = ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳']
    const objects = ['💡', '🔦', '🕯️', '🪔', '🧯', '🛢️', '💸', '💵', '💴', '💶', '💷', '💰', '💳', '💎', '⚖️', '🪜', '🧰', '🔧', '🔨', '⚒️']
    const symbols = ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟', '☮️']
    
    // 选择表情分类
    const selectCategory = (category) => {
      currentCategory.value = category
      
      // 更新活动分类的样式
      nextTick(() => {
        const categories = document.querySelectorAll('.emoji-category')
        categories.forEach(cat => {
          if (cat.getAttribute('data-category') === category) {
            cat.classList.add('active')
          } else {
            cat.classList.remove('active')
          }
        })
      })
    }
    
    // 选择表情
    const selectEmoji = (emoji) => {
      console.log('选择表情:', emoji)
      newMessage.value += emoji
      showEmojiDialog.value = false
    }

    return {
      messages,
      currentUserId,
      currentContact,
      currentMessages,
      contactList,
      filteredContacts,
      newMessage,
      messageArea,
      searchText,
      contactTab,
      isLoading,
      isLoadingMessages,
      selectContact,
      handleSendMessage,
      handleKeyDown,
      getUnreadCount,
      getLastMessage,
      getLastMessageTime,
      formatContactTime,
      formatTime,
      scrollToBottom,
      handleInitializeChat,
      extractUsername,
      shouldShowContactButton,
      handleStartChatWithUserFromMessage,
      handleDeleteConversation,
      nicknameDialogVisible,
      nicknameForm,
      openNicknameDialog,
      handleUpdateNickname,
      showEmojiDialog,
      currentCategory,
      smileys,
      gestures,
      people,
      animals,
      foods,
      travel,
      activities,
      objects,
      symbols,
      selectCategory,
      selectEmoji
    }
  }
}
</script>

<style scoped>
.page-container {
  max-width: 100%;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  animation: fadeIn 0.8s ease-out;
  overflow: hidden;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.chat-container {
  display: flex;
  flex: 1;
  background-color: #fff;
  border-radius: 0;
  overflow: hidden;
  box-shadow: none;
  border: none;
  min-height: 100vh;
  position: relative;
}

.contact-list-container {
  width: 380px;
  border-right: 1px solid #eaeaea;
  display: flex;
  flex-direction: column;
  background-color: #f9fafc;
  height: 100vh;
  position: sticky;
  top: 0;
  left: 0;
  overflow: hidden;
  flex-shrink: 0;
}

.search-bar {
  padding: 20px;
  border-bottom: 1px solid #eaeaea;
  background-color: #fff;
}

.contact-tabs {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: calc(100vh - 80px);
}

.contact-tabs :deep(.el-tabs__header) {
  margin: 0;
  background-color: #fff;
  border-bottom: 1px solid #eaeaea;
}

.contact-tabs :deep(.el-tabs__nav) {
  width: 100%;
}

.contact-tabs :deep(.el-tabs__item) {
  flex: 1;
  text-align: center;
  height: 55px;
  line-height: 55px;
  font-size: 18px;
  color: #606266;
  transition: all 0.3s;
}

.contact-tabs :deep(.el-tabs__item.is-active) {
  color: #1c92d2;
  font-weight: 600;
}

.contact-tabs :deep(.el-tabs__active-bar) {
  background-color: #1c92d2;
  height: 3px;
}

.contact-tabs :deep(.el-tabs__content) {
  flex: 1;
  overflow: hidden;
}

.contact-tabs :deep(.el-tab-pane) {
  height: 100%;
}

.contacts {
  height: 100%;
  overflow-y: auto;
  padding: 0;
}

.chat-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #f9fafc;
  position: relative;
  overflow: hidden;
  height: 100vh;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 25px;
  background-color: #fff;
  border-bottom: 1px solid #eaeaea;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  z-index: 10;
  position: sticky;
  top: 0;
  flex-shrink: 0;
}

.chat-title {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}

.chat-actions {
  display: flex;
  gap: 10px;
}

.chat-actions .el-button {
  border-radius: 8px;
  transition: all 0.3s;
  font-size: 16px;
  padding: 12px 20px;
  height: auto;
}

.chat-actions .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.message-area {
  flex: 1;
  overflow-y: auto;
  padding: 30px;
  background-color: #f9fafc;
  background-image: url('data:image/svg+xml;charset=utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"%3E%3Cpath fill="%23f0f0f0" d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z"%3E%3C/path%3E%3C/svg%3E');
  background-size: 300px;
  min-height: calc(100vh - 160px);
}

.messages {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.message-item {
  display: flex;
  align-items: flex-start;
  width: 100%;
}

.message-item.self {
  flex-direction: row-reverse;
}

.message-avatar {
  margin: 0 10px;
  flex-shrink: 0;
}

.message-avatar .el-avatar {
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  border: 2px solid #fff;
  transition: all 0.3s;
  width: 45px !important;
  height: 45px !important;
  font-size: 18px;
}

.message-content {
  max-width: 70%;
  display: flex;
  flex-direction: column;
}

.message-sender {
  font-size: 15px;
  color: #666666;
  margin-bottom: 5px;
  font-weight: 500;
}

.message-bubble {
  background-color: #fff;
  padding: 18px 25px;
  border-radius: 20px;
  position: relative;
  word-break: break-word;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.08);
  color: #333333;
  font-size: 17px;
  line-height: 1.6;
  max-width: 100%;
  display: inline-block;
  transition: all 0.3s;
  border: none;
}

.message-bubble:hover {
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.12);
}

.message-item.self .message-bubble {
  background: linear-gradient(135deg, #b2e5ff, #7cbfff);
  color: #333333;
  box-shadow: 0 3px 12px rgba(0, 120, 255, 0.15);
}

.message-item[data-type="system"] .message-bubble {
  background-color: #f2f7ff;
  color: #666;
  font-size: 13px;
  padding: 10px 20px;
  border-radius: 16px;
  border: 1px dashed #cfe7ff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.message-item.self .message-content {
  align-items: flex-end;
}

.message-time {
  font-size: 14px;
  color: #909399;
  margin-top: 6px;
  text-align: right;
  align-self: flex-end;
}

.input-area {
  background-color: #fff;
  border-top: 1px solid #e0e0e0;
  padding: 15px 25px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  border-radius: 0;
  z-index: 10;
  position: sticky;
  bottom: 0;
  flex-shrink: 0;
}

.toolbar {
  padding: 8px;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
}

.toolbar .el-button {
  border-radius: 8px;
  transition: all 0.3s;
  font-size: 14px;
  padding: 8px 15px;
  height: auto;
}

.button-icon {
  margin-right: 4px;
  font-size: 16px;
}

.message-input :deep(.el-textarea__inner) {
  border-radius: 20px;
  box-shadow: 0 0 0 1px #e0e0e0 inset;
  transition: all 0.3s;
  padding: 12px 20px;
  resize: none;
  font-size: 16px;
  line-height: 1.5;
  min-height: 80px !important;
}

.send-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 10px;
  margin-top: 12px;
}

.send-tip {
  font-size: 13px;
  color: #909399;
  font-style: italic;
}

.send-actions .el-button {
  border-radius: 8px;
  padding: 10px 20px;
  font-weight: 600;
  background: linear-gradient(135deg, #1c92d2, #3a7bd5);
  border: none;
  transition: all 0.3s;
  font-size: 15px;
}

.send-actions .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 15px rgba(28, 146, 210, 0.2);
  background: linear-gradient(135deg, #1a82c2, #2a6bc5);
}

.send-actions .el-button[disabled] {
  background: #c0c4cc;
  opacity: 0.7;
}

.no-chat-selected {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #f9fafc;
  background-image: url('data:image/svg+xml;charset=utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"%3E%3Cpath fill="%23f0f0f0" d="M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z"%3E%3C/path%3E%3C/svg%3E');
  background-size: 300px;
}

.no-chat-selected :deep(.el-empty__description p) {
  font-size: 18px;
  color: #909399;
  margin-top: 20px;
}

/* 加载和空状态 */
.loading-state, .empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  padding: 30px;
}

/* 自定义滚动条 */
.contacts::-webkit-scrollbar,
.message-area::-webkit-scrollbar {
  width: 6px;
}

.contacts::-webkit-scrollbar-thumb,
.message-area::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.contacts::-webkit-scrollbar-track,
.message-area::-webkit-scrollbar-track {
  background-color: rgba(0, 0, 0, 0.05);
}

.page-footer {
  margin-top: 0;
  text-align: center;
  font-size: 13px;
  color: #909399;
  padding: 15px 0;
  background-color: #f9fafc;
  border-top: 1px solid #eaeaea;
}

.message-item[data-type="system"] {
  justify-content: center;
  margin: 15px 0;
}

.message-item[data-type="system"] .message-content {
  max-width: 90%;
  text-align: center;
}

/* 修复气泡对齐问题 */
.message-item.self .message-bubble {
  margin-left: auto;
}

.message-item:not(.self) .message-bubble {
  margin-right: auto;
}

.message-actions {
  margin-top: 10px;
  display: flex;
  justify-content: center;
}

.message-item.system .message-actions {
  margin-top: 10px;
}

.message-item[data-type="system"] .message-actions {
  display: flex;
  justify-content: center;
  margin-top: 10px;
}

.message-actions .el-button {
  border-radius: 8px;
  transition: all 0.3s;
}

.message-actions .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

/* 响应式调整 */
@media (max-width: 1200px) {
  .contact-list-container {
    width: 320px;
  }
}

@media (max-width: 992px) {
  .contact-list-container {
    width: 280px;
  }
}

@media (max-width: 768px) {
  .chat-container {
    flex-direction: column;
  }
  
  .contact-list-container {
    width: 100%;
    height: 350px;
    border-right: none;
    border-bottom: 1px solid #eaeaea;
    position: relative;
    flex-shrink: 0;
  }
  
  .contact-tabs {
    height: 300px;
  }
  
  .chat-area {
    height: calc(100vh - 350px);
  }
  
  .message-area {
    min-height: 300px;
  }
}
</style>

<style>
/* 全局样式 */
.emoji-dialog {
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15) !important;
}

.emoji-dialog .el-dialog__header {
  padding: 18px 25px;
  border-bottom: 1px solid #eaeaea;
  background-color: #f9fafc;
}

.emoji-dialog .el-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.emoji-dialog .el-dialog__headerbtn {
  top: 18px;
  right: 20px;
}

.emoji-dialog .el-dialog__body {
  padding: 0;
}

.emoji-container {
  display: flex;
  flex-direction: column;
  height: 400px;
  width: 100%;
  overflow: hidden;
}

.emoji-categories {
  display: flex;
  flex-wrap: wrap;
  border-bottom: 1px solid #eaeaea;
  padding: 15px;
  background-color: #f9fafc;
  justify-content: center;
}

.emoji-category {
  padding: 10px 15px;
  cursor: pointer;
  border-radius: 10px;
  margin: 5px;
  transition: all 0.3s;
  font-size: 26px;
}

.emoji-category:hover, .emoji-category.active {
  background-color: #e6f2ff;
  transform: scale(1.1);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

.emoji-list {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-wrap: wrap;
  background-color: #fff;
  justify-content: center;
}

.emoji {
  font-size: 32px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 10px;
  transition: all 0.3s;
  margin: 6px;
}

.emoji:hover {
  background-color: #f0f7ff;
  transform: scale(1.2);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
}

/* 自定义滚动条 */
.emoji-list::-webkit-scrollbar {
  width: 6px;
}

.emoji-list::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
}

.emoji-list::-webkit-scrollbar-track {
  background-color: rgba(0, 0, 0, 0.05);
}
</style>

<style>
.nickname-dialog {
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15) !important;
}

.nickname-dialog .el-dialog__header {
  padding: 18px 25px;
  border-bottom: 1px solid #eaeaea;
  background-color: #f9fafc;
}

.nickname-dialog .el-dialog__title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.nickname-dialog .el-dialog__body {
  padding: 30px 25px;
}

.nickname-dialog .el-form-item__label {
  font-weight: 500;
  color: #606266;
  font-size: 16px;
}

.nickname-dialog .el-input__wrapper {
  border-radius: 10px;
  box-shadow: 0 0 0 1px #e0e0e0 inset;
  transition: all 0.3s;
  padding: 2px 15px;
  height: 45px;
}

.nickname-dialog .el-input__wrapper:hover {
  box-shadow: 0 0 0 1px #c0c0c0 inset;
}

.nickname-dialog .el-input__wrapper.is-focus {
  box-shadow: 0 0 0 1px #1c92d2 inset, 0 0 10px rgba(28, 146, 210, 0.1);
}

.nickname-dialog .dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

.nickname-dialog .el-dialog__footer {
  padding: 18px 25px;
  border-top: 1px solid #eaeaea;
}

.nickname-dialog .el-button {
  border-radius: 10px;
  transition: all 0.3s;
  padding: 12px 25px;
  font-size: 16px;
  height: auto;
}

.nickname-dialog .el-button--primary {
  background: linear-gradient(135deg, #1c92d2, #3a7bd5);
  border: none;
}

.nickname-dialog .el-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}
</style>

<style>
.contact-item {
  display: flex;
  align-items: center;
  padding: 18px;
  cursor: pointer;
  transition: all 0.3s;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
}

.contact-item:hover {
  background-color: #f0f7ff;
}

.contact-item.active {
  background-color: #e6f2ff;
}

.contact-item.active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: linear-gradient(to bottom, #1c92d2, #3a7bd5);
  border-radius: 0 2px 2px 0;
}

.avatar {
  position: relative;
  margin-right: 15px;
}

.avatar .el-avatar {
  background: linear-gradient(135deg, #1c92d2, #3a7bd5);
  color: #fff;
  font-weight: bold;
  box-shadow: 0 4px 10px rgba(28, 146, 210, 0.2);
  border: 2px solid #fff;
  transition: all 0.3s;
  width: 50px !important;
  height: 50px !important;
  font-size: 20px;
}

.contact-item:hover .avatar .el-avatar {
  transform: scale(1.05);
}

.badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: #f56c6c;
  color: #fff;
  font-size: 14px;
  min-width: 20px;
  height: 20px;
  line-height: 20px;
  text-align: center;
  border-radius: 10px;
  padding: 0 6px;
  box-shadow: 0 2px 5px rgba(245, 108, 108, 0.3);
  font-weight: bold;
}

.contact-info {
  flex: 1;
  overflow: hidden;
  min-width: 0;
}

.contact-name {
  font-weight: 600;
  color: #303133;
  margin-bottom: 6px;
  font-size: 18px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.last-message {
  color: #909399;
  font-size: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.contact-time {
  color: #909399;
  font-size: 14px;
  margin-left: 10px;
  white-space: nowrap;
}

.search-bar .el-input :deep(.el-input__wrapper) {
  border-radius: 20px;
  box-shadow: 0 0 0 1px #e0e0e0 inset;
  padding: 0 20px;
  transition: all 0.3s;
  height: 45px;
}
</style> 