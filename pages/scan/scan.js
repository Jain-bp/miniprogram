// pages/scan/scan.js
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    // 服务列表
    services: [
      {
        id: 1,
        name: '设备使用',
        desc: '扫码使用健身设备',
        icon: '/images/equipment.png',
        type: 'equipment'
      },
      {
        id: 2,
        name: '课程预约',
        desc: '扫码预约团体课程',
        icon: '/images/course.png',
        type: 'course'
      },
      {
        id: 3,
        name: '储物柜',
        desc: '扫码开启储物柜',
        icon: '/images/locker.png',
        type: 'locker'
      },
      {
        id: 4,
        name: '门禁通行',
        desc: '扫码进入特定区域',
        icon: '/images/access.png',
        type: 'access'
      }
    ],
    
    // 扫码历史
    scanHistory: [],
    
    // 扫码结果弹窗
    showResultModal: false,
    scanResult: {}
  },

  onLoad() {
    this.loadScanHistory()
  },

  onShow() {
    this.loadScanHistory()
  },

  // 加载扫码历史
  loadScanHistory() {
    const history = util.getStorage('scanHistory') || []
    this.setData({
      scanHistory: history.slice(0, 5) // 只显示最近5条
    })
  },

  // 保存扫码历史
  saveScanHistory(item) {
    let history = util.getStorage('scanHistory') || []
    
    // 添加到历史记录
    const historyItem = {
      id: Date.now(),
      name: item.name,
      time: util.formatTime(new Date()),
      icon: item.icon,
      data: item
    }
    
    // 去重并添加到开头
    history = history.filter(h => h.name !== item.name)
    history.unshift(historyItem)
    
    // 限制历史记录数量
    if (history.length > 20) {
      history = history.slice(0, 20)
    }
    
    util.setStorage('scanHistory', history)
    this.loadScanHistory()
  },

  // 开始扫码
  onScanCode() {
    wx.scanCode({
      onlyFromCamera: true,
      scanType: ['qrCode'],
      success: (res) => {
        this.handleScanResult(res.result)
      },
      fail: (err) => {
        console.error('扫码失败:', err)
        if (err.errMsg.includes('cancel')) {
          return // 用户取消，不显示错误
        }
        util.showError('扫码失败，请重试')
      }
    })
  },

  // 从相册选择
  onChooseImage() {
    wx.chooseImage({
      count: 1,
      sourceType: ['album'],
      success: (res) => {
        // 这里需要调用图片识别API来解析二维码
        // 由于微信小程序没有直接的图片二维码识别API，这里模拟处理
        this.showScanResult({
          success: false,
          title: '识别失败',
          content: '暂不支持从相册识别二维码',
          detail: '请使用扫码功能直接扫描二维码'
        })
      },
      fail: () => {
        util.showError('选择图片失败')
      }
    })
  },

  // 处理扫码结果
  async handleScanResult(scanData) {
    try {
      util.showLoading('正在处理...')
      
      // 解析二维码数据
      let qrData
      try {
        qrData = JSON.parse(scanData)
      } catch (e) {
        // 如果不是JSON格式，尝试作为URL或其他格式处理
        qrData = { type: 'url', data: scanData }
      }

      // 根据二维码类型进行处理
      const result = await this.processScanData(qrData)
      
      util.hideLoading()
      this.showScanResult(result)

    } catch (error) {
      util.hideLoading()
      console.error('处理扫码结果失败:', error)
      this.showScanResult({
        success: false,
        title: '处理失败',
        content: '无法识别的二维码',
        detail: '请确认扫描的是健身房内的有效二维码'
      })
    }
  },

  // 处理扫码数据
  async processScanData(qrData) {
    switch (qrData.type) {
      case 'equipment':
        return await this.handleEquipmentQR(qrData)
      case 'course':
        return await this.handleCourseQR(qrData)
      case 'locker':
        return await this.handleLockerQR(qrData)
      case 'access':
        return await this.handleAccessQR(qrData)
      case 'shop':
        return await this.handleShopQR(qrData)
      default:
        return {
          success: false,
          title: '未知类型',
          content: '无法识别的二维码类型',
          detail: qrData.data || '请扫描健身房内的有效二维码'
        }
    }
  },

  // 处理设备二维码
  async handleEquipmentQR(qrData) {
    try {
      // 调用后台API获取设备信息
      const equipmentInfo = await api.shop.getShopInfo(qrData.equipmentId)
      
      this.saveScanHistory({
        name: `设备使用 - ${equipmentInfo.name}`,
        icon: '/images/equipment.png'
      })

      return {
        success: true,
        title: '设备扫码成功',
        content: `欢迎使用 ${equipmentInfo.name}`,
        detail: '设备已为您准备就绪，请开始您的训练',
        showConfirm: true,
        confirmText: '开始使用'
      }
    } catch (error) {
      return {
        success: false,
        title: '设备不可用',
        content: '该设备当前无法使用',
        detail: '设备可能正在维护或已被占用'
      }
    }
  },

  // 处理课程二维码
  async handleCourseQR(qrData) {
    this.saveScanHistory({
      name: '课程预约',
      icon: '/images/course.png'
    })

    return {
      success: true,
      title: '课程信息',
      content: '瑜伽课程 - 晚上7:00',
      detail: '还有3个名额，是否立即预约？',
      showConfirm: true,
      confirmText: '立即预约'
    }
  },

  // 处理储物柜二维码
  async handleLockerQR(qrData) {
    this.saveScanHistory({
      name: '储物柜使用',
      icon: '/images/locker.png'
    })

    return {
      success: true,
      title: '储物柜已开启',
      content: '储物柜 A-15 已为您开启',
      detail: '请妥善保管您的物品，离开时记得锁好储物柜',
      showConfirm: false
    }
  },

  // 处理门禁二维码
  async handleAccessQR(qrData) {
    this.saveScanHistory({
      name: '门禁通行',
      icon: '/images/access.png'
    })

    return {
      success: true,
      title: '通行验证成功',
      content: '欢迎进入VIP训练区',
      detail: '请遵守区域使用规则，享受您的训练时光',
      showConfirm: false
    }
  },

  // 处理店铺二维码
  async handleShopQR(qrData) {
    try {
      const shopInfo = await api.shop.getShopInfo(qrData.shopId)
      
      this.saveScanHistory({
        name: `店铺信息 - ${shopInfo.name}`,
        icon: '/images/shop.png'
      })

      return {
        success: true,
        title: '欢迎来到BlackPink健身房',
        content: shopInfo.welcome || '24小时全天候为您服务',
        detail: `地址：${shopInfo.address}\n电话：${shopInfo.phone}`,
        showConfirm: true,
        confirmText: '立即签到'
      }
    } catch (error) {
      return {
        success: false,
        title: '店铺信息获取失败',
        content: '无法获取店铺信息',
        detail: '请检查网络连接或联系工作人员'
      }
    }
  },

  // 显示扫码结果
  showScanResult(result) {
    this.setData({
      scanResult: result,
      showResultModal: true
    })
  },

  // 关闭结果弹窗
  onCloseResultModal() {
    this.setData({
      showResultModal: false
    })
  },

  // 确认结果操作
  onConfirmResult() {
    const result = this.data.scanResult
    
    // 根据不同类型执行不同操作
    if (result.confirmText === '开始使用') {
      // 设备使用确认
      util.showSuccess('设备使用已确认')
    } else if (result.confirmText === '立即预约') {
      // 课程预约
      util.showSuccess('课程预约成功')
    } else if (result.confirmText === '立即签到') {
      // 店铺签到
      this.doCheckin()
    }
    
    this.onCloseResultModal()
  },

  // 执行签到
  async doCheckin() {
    try {
      util.showLoading('正在签到...')
      await api.member.checkin()
      util.hideLoading()
      util.showSuccess('签到成功')
      
      // 跳转到首页
      setTimeout(() => {
        wx.switchTab({
          url: '/pages/index/index'
        })
      }, 1500)
    } catch (error) {
      util.hideLoading()
      util.showError('签到失败，请重试')
    }
  },

  // 服务项目点击
  onServiceTap(e) {
    const service = e.currentTarget.dataset.service
    wx.showModal({
      title: service.name,
      content: `${service.desc}\n\n请扫描对应的二维码来使用此服务`,
      showCancel: false,
      confirmText: '立即扫码',
      success: (res) => {
        if (res.confirm) {
          this.onScanCode()
        }
      }
    })
  },

  // 历史记录点击
  onHistoryTap(e) {
    const item = e.currentTarget.dataset.item
    wx.showModal({
      title: item.name,
      content: `扫码时间：${item.time}\n\n是否重新执行此操作？`,
      showCancel: true,
      cancelText: '取消',
      confirmText: '重新执行',
      success: (res) => {
        if (res.confirm) {
          // 重新处理历史记录的数据
          if (item.data) {
            this.processScanData(item.data).then(result => {
              this.showScanResult(result)
            })
          }
        }
      }
    })
  },

  // 清空历史记录
  onClearHistory() {
    wx.showModal({
      title: '清空历史',
      content: '确定要清空所有扫码历史记录吗？',
      showCancel: true,
      cancelText: '取消',
      confirmText: '确定',
      success: (res) => {
        if (res.confirm) {
          util.removeStorage('scanHistory')
          this.setData({
            scanHistory: []
          })
          util.showSuccess('历史记录已清空')
        }
      }
    })
  },

  // 分享
  onShareAppMessage() {
    return {
      title: 'BlackPink健身房扫码服务',
      desc: '扫码享受便捷健身服务',
      path: '/pages/scan/scan'
    }
  }
}) 