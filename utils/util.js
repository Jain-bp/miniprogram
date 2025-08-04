// utils/util.js
// 通用工具函数

// 格式化时间
const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()

  return `${[year, month, day].map(formatNumber).join('/')} ${[hour, minute, second].map(formatNumber).join(':')}`
}

// 格式化日期
const formatDate = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()

  return `${[year, month, day].map(formatNumber).join('-')}`
}

// 格式化数字
const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : `0${n}`
}

// 格式化金额
const formatMoney = (amount) => {
  if (amount === null || amount === undefined) return '0.00'
  return parseFloat(amount).toFixed(2)
}

// 获取会员状态文本
const getMemberStatusText = (status) => {
  const statusMap = {
    1: '正常',
    0: '冻结',
    2: '过期'
  }
  return statusMap[status] || '未知'
}

// 获取会员类型文本
const getMemberTypeText = (type) => {
  const typeMap = {
    'MONTHLY': '月卡',
    'QUARTERLY': '季卡',
    'YEARLY': '年卡',
    'TIMES': '次卡',
    'VIP': 'VIP'
  }
  return typeMap[type] || '普通'
}

// 获取充值类型文本
const getRechargeTypeText = (type) => {
  const typeMap = {
    'TIMES': '按次数',
    'WEEKLY': '周卡',
    'MONTHLY': '月卡',
    'QUARTERLY': '季卡',
    'YEARLY': '年卡'
  }
  return typeMap[type] || '未知'
}

// 计算剩余天数
const calculateRemainingDays = (expireTime) => {
  if (!expireTime) return 0
  const now = new Date()
  const expire = new Date(expireTime)
  const diff = expire.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

// 判断是否过期
const isExpired = (expireTime) => {
  if (!expireTime) return true
  return new Date(expireTime) < new Date()
}

// 防抖函数
const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// 节流函数
const throttle = (func, limit) => {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// 验证手机号
const validatePhone = (phone) => {
  const reg = /^1[3-9]\d{9}$/
  return reg.test(phone)
}

// 验证身份证号
const validateIdCard = (idCard) => {
  const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/
  return reg.test(idCard)
}

// 生成随机字符串
const generateRandomString = (length = 8) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// 存储数据到本地
const setStorage = (key, data) => {
  try {
    wx.setStorageSync(key, data)
    return true
  } catch (e) {
    console.error('存储数据失败:', e)
    return false
  }
}

// 从本地获取数据
const getStorage = (key) => {
  try {
    return wx.getStorageSync(key)
  } catch (e) {
    console.error('获取数据失败:', e)
    return null
  }
}

// 删除本地数据
const removeStorage = (key) => {
  try {
    wx.removeStorageSync(key)
    return true
  } catch (e) {
    console.error('删除数据失败:', e)
    return false
  }
}

// 显示加载提示
const showLoading = (title = '加载中...') => {
  wx.showLoading({
    title,
    mask: true
  })
}

// 隐藏加载提示
const hideLoading = () => {
  wx.hideLoading()
}

// 显示成功提示
const showSuccess = (title = '操作成功') => {
  wx.showToast({
    title,
    icon: 'success',
    duration: 2000
  })
}

// 显示错误提示
const showError = (title = '操作失败') => {
  wx.showToast({
    title,
    icon: 'none',
    duration: 2000
  })
}

// 显示普通提示
const showToast = (title = '提示') => {
  wx.showToast({
    title,
    icon: 'none',
    duration: 1500
  })
}

// 显示确认对话框
const showConfirm = (content, title = '提示') => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      success: (res) => {
        resolve(res.confirm)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

// 显示模态框
const showModal = (title, content, showCancel = false) => {
  return new Promise((resolve) => {
    wx.showModal({
      title,
      content,
      showCancel,
      success: (res) => {
        resolve(res.confirm)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

// 获取系统信息
const getSystemInfo = () => {
  return new Promise((resolve) => {
    wx.getSystemInfo({
      success: resolve,
      fail: () => resolve({})
    })
  })
}

// 复制到剪贴板
const copyToClipboard = (data) => {
  return new Promise((resolve, reject) => {
    wx.setClipboardData({
      data,
      success: () => {
        showSuccess('复制成功')
        resolve()
      },
      fail: reject
    })
  })
}

// 拨打电话
const makePhoneCall = (phoneNumber) => {
  wx.makePhoneCall({
    phoneNumber,
    fail: () => {
      showError('拨打失败')
    }
  })
}

// 预览图片
const previewImage = (urls, current = 0) => {
  wx.previewImage({
    urls,
    current: urls[current]
  })
}

// 模拟功能相关
// 检查是否为模拟模式
const isMockMode = () => {
  return getStorage('mockMode') !== false // 默认为true
}

// 设置模拟模式
const setMockMode = (enabled) => {
  setStorage('mockMode', enabled)
}

// 生成模拟数据
const generateMockData = (type, count = 1) => {
  const mockData = {
    member: () => ({
      id: Date.now() + Math.random(),
      memberNo: `BP${String(Math.floor(Math.random() * 999) + 1).padStart(3, '0')}`,
      name: `模拟用户${Math.floor(Math.random() * 100)}`,
      phone: `138${String(Math.floor(Math.random() * 99999999)).padStart(8, '0')}`,
      balance: Math.floor(Math.random() * 2000) + 100,
      points: Math.floor(Math.random() * 5000),
      level: ['BRONZE', 'SILVER', 'GOLD', 'VIP'][Math.floor(Math.random() * 4)],
      status: 'ACTIVE',
      expireTime: '2024-12-31',
      joinTime: '2024-01-01'
    }),
    recharge: () => ({
      id: Date.now() + Math.random(),
      amount: [100, 200, 500, 1000][Math.floor(Math.random() * 4)],
      type: ['MONTHLY', 'QUARTERLY', 'YEARLY', 'TIMES'][Math.floor(Math.random() * 4)],
      status: 'SUCCESS',
      createTime: formatTime(new Date()),
      payMethod: ['WECHAT', 'ALIPAY', 'BALANCE'][Math.floor(Math.random() * 3)]
    }),
    checkin: () => ({
      id: Date.now() + Math.random(),
      time: formatTime(new Date()),
      location: '健身房大厅',
      duration: Math.floor(Math.random() * 120) + 30,
      calories: Math.floor(Math.random() * 300) + 100
    })
  }

  if (count === 1) {
    return mockData[type] ? mockData[type]() : null
  }

  const result = []
  for (let i = 0; i < count; i++) {
    if (mockData[type]) {
      result.push(mockData[type]())
    }
  }
  return result
}

// 模拟API请求延迟
const mockDelay = (ms = 800) => {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// 模拟API响应
const mockApiResponse = (data, success = true) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (success) {
        resolve({
          code: 200,
          message: '操作成功',
          data
        })
      } else {
        reject({
          code: 400,
          message: '操作失败'
        })
      }
    }, Math.random() * 1000 + 500)
  })
}

module.exports = {
  formatTime,
  formatDate,
  formatNumber,
  formatMoney,
  getMemberStatusText,
  getMemberTypeText,
  getRechargeTypeText,
  calculateRemainingDays,
  isExpired,
  debounce,
  throttle,
  validatePhone,
  validateIdCard,
  generateRandomString,
  setStorage,
  getStorage,
  removeStorage,
  showLoading,
  hideLoading,
  showSuccess,
  showError,
  showToast,
  showConfirm,
  showModal,
  getSystemInfo,
  copyToClipboard,
  makePhoneCall,
  previewImage,
  // 模拟功能
  isMockMode,
  setMockMode,
  generateMockData,
  mockDelay,
  mockApiResponse
} 