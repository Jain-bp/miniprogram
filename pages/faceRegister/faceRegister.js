// pages/faceRegister/faceRegister.js
const api = require('../../utils/api.js')
const app = getApp()

Page({
  data: {
    // 用户信息
    userInfo: null,
    
    // 页面状态
    hasCamera: false,
    cameraReady: false,
    
    // 人脸录入状态
    faceUploading: false,
    faceImageUrl: '',
    faceImageFile: null,
    
    // 设备同步状态
    deviceSyncing: false,
    deviceSyncResult: null,
    
    // 相机配置
    cameraDirection: 'front',
    cameraFlash: 'off',
    
    // 录入步骤
    currentStep: 1, // 1-拍照, 2-确认, 3-同步
    
    // 提示信息
    tipMessage: '请正对相机，保持光线充足'
  },

  onLoad() {
    this.loadUserInfo()
    this.checkCameraPermission()
  },

  onReady() {
    this.cameraContext = wx.createCameraContext()
    this.setData({
      cameraReady: true
    })
  },

  onUnload() {
    // 清理资源
    if (this.data.faceImageFile) {
      wx.removeSavedFile({
        filePath: this.data.faceImageFile
      })
    }
  },

  // 加载用户信息
  async loadUserInfo() {
    try {
      const userInfo = wx.getStorageSync('userInfo')
      if (userInfo) {
        // 获取会员信息
        const memberInfo = await api.member.getInfo()
        if (memberInfo.success && memberInfo.data) {
          this.setData({
            userInfo: {
              ...userInfo,
              memberId: memberInfo.data.id,
              memberNo: memberInfo.data.memberNumber,
              name: memberInfo.data.name
            }
          })
        } else {
          this.setData({
            userInfo: userInfo
          })
        }
      } else {
        // 未登录，跳转到登录页
        wx.redirectTo({
          url: '/pages/login/login'
        })
      }
    } catch (error) {
      console.error('加载用户信息失败:', error)
      wx.showToast({
        title: '加载用户信息失败',
        icon: 'error'
      })
    }
  },

  // 检查相机权限
  checkCameraPermission() {
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.camera']) {
          this.setData({
            hasCamera: true
          })
        } else {
          this.requestCameraPermission()
        }
      }
    })
  },

  // 请求相机权限
  requestCameraPermission() {
    wx.authorize({
      scope: 'scope.camera',
      success: () => {
        this.setData({
          hasCamera: true
        })
      },
      fail: () => {
        wx.showModal({
          title: '需要相机权限',
          content: '人脸录入需要使用相机权限，请在设置中开启',
          showCancel: false,
          confirmText: '去设置',
          success: () => {
            wx.openSetting()
          }
        })
      }
    })
  },

  // 拍照
  takePhoto() {
    if (!this.cameraContext) {
      wx.showToast({
        title: '相机未准备好',
        icon: 'error'
      })
      return
    }

    this.setData({
      tipMessage: '正在拍照...'
    })

    this.cameraContext.takePhoto({
      quality: 'high',
      success: (res) => {
        console.log('拍照成功:', res)
        this.setData({
          faceImageUrl: res.tempImagePath,
          faceImageFile: res.tempImagePath,
          currentStep: 2,
          tipMessage: '请确认照片是否清晰'
        })
      },
      fail: (err) => {
        console.error('拍照失败:', err)
        wx.showToast({
          title: '拍照失败，请重试',
          icon: 'error'
        })
        this.setData({
          tipMessage: '拍照失败，请重试'
        })
      }
    })
  },

  // 重新拍照
  retakePhoto() {
    this.setData({
      faceImageUrl: '',
      faceImageFile: null,
      currentStep: 1,
      tipMessage: '请正对相机，保持光线充足'
    })
  },

  // 确认人脸照片
  confirmFace() {
    if (!this.data.faceImageFile) {
      wx.showToast({
        title: '请先拍摄人脸照片',
        icon: 'error'
      })
      return
    }

    this.setData({
      currentStep: 3,
      tipMessage: '正在上传人脸信息...'
    })

    this.uploadFaceImage()
  },

  // 上传人脸图片
  async uploadFaceImage() {
    if (this.data.faceUploading) return

    this.setData({
      faceUploading: true
    })

    try {
      const userInfo = this.data.userInfo
      if (!userInfo || !userInfo.memberId) {
        throw new Error('用户信息不完整')
      }

      // 上传人脸图片
      const uploadResult = await this.uploadFaceToServer()
      
      if (uploadResult.success) {
        wx.showToast({
          title: '人脸录入成功！',
          icon: 'success'
        })
        
        this.setData({
          tipMessage: '人脸录入成功！正在同步到设备...'
        })

        // 同步到设备
        await this.syncToDevices()
      } else {
        throw new Error(uploadResult.message || '人脸录入失败')
      }

    } catch (error) {
      console.error('人脸录入失败:', error)
      
      let errorMessage = '录入失败，请重试'
      
      // 根据错误类型显示不同的错误信息
      if (error.message) {
        if (error.message.includes('网络')) {
          errorMessage = '网络连接失败，请检查网络后重试'
        } else if (error.message.includes('权限')) {
          errorMessage = '权限不足，请重新登录'
        } else if (error.message.includes('格式')) {
          errorMessage = '图片格式错误，请重新拍照'
        } else {
          errorMessage = error.message
        }
      }
      
      wx.showModal({
        title: '录入失败',
        content: errorMessage,
        showCancel: true,
        cancelText: '返回',
        confirmText: '重试',
        success: (res) => {
          if (res.confirm) {
            // 重试录入
            this.uploadFaceImage()
          } else {
            // 返回拍照阶段
            this.retakePhoto()
          }
        }
      })
      
      this.setData({
        tipMessage: errorMessage
      })
    } finally {
      this.setData({
        faceUploading: false
      })
    }
  },

  // 上传人脸到服务器
  async uploadFaceToServer() {
    const userInfo = this.data.userInfo
    
    try {
      // 检查用户是否已绑定人脸
      const hasFaceResult = await api.member.hasFaceInfo(userInfo.memberId)
      let uploadResult
      
      if (hasFaceResult.success && hasFaceResult.data === true) {
        // 已绑定，使用更新接口
        uploadResult = await api.member.updateFace(userInfo.memberId, this.data.faceImageFile)
      } else {
        // 未绑定，使用绑定接口
        uploadResult = await api.member.bindFace(userInfo.memberId, this.data.faceImageFile)
      }
      
      return uploadResult
    } catch (error) {
      console.error('上传人脸失败:', error)
      throw error
    }
  },

  // 同步到设备
  async syncToDevices() {
    this.setData({
      deviceSyncing: true,
      tipMessage: '正在同步到设备...'
    })

    try {
      const userInfo = this.data.userInfo
      const result = await api.member.syncFaceToDevices(userInfo.memberId)
      
      if (result.success) {
        this.setData({
          deviceSyncResult: '同步成功',
          tipMessage: '人脸录入并同步完成！'
        })
        
        wx.showToast({
          title: '同步成功！',
          icon: 'success'
        })
        
        // 延迟返回上一页
        setTimeout(() => {
          wx.navigateBack()
        }, 2000)
      } else {
        throw new Error(result.message || '同步失败')
      }

    } catch (error) {
      console.error('设备同步失败:', error)
      this.setData({
        deviceSyncResult: '同步失败',
        tipMessage: '人脸录入成功，但设备同步失败'
      })
      
      wx.showModal({
        title: '同步失败',
        content: '人脸录入成功，但同步到设备失败。您可以稍后在设置中重新同步。',
        showCancel: true,
        cancelText: '稍后同步',
        confirmText: '重试同步',
        success: (res) => {
          if (res.confirm) {
            // 重试同步
            this.syncToDevices()
          } else {
            // 延迟返回上一页
            setTimeout(() => {
              wx.navigateBack()
            }, 1000)
          }
        }
      })
    } finally {
      this.setData({
        deviceSyncing: false
      })
    }
  },

  // 相机错误处理
  onCameraError(e) {
    console.error('相机错误:', e)
    
    let errorMessage = '相机初始化失败'
    
    // 根据错误类型显示不同的错误信息
    if (e.detail && e.detail.errCode) {
      switch (e.detail.errCode) {
        case 10001:
          errorMessage = '用户拒绝了相机权限'
          break
        case 10002:
          errorMessage = '相机设备被占用'
          break
        case 10003:
          errorMessage = '相机设备不存在'
          break
        default:
          errorMessage = `相机错误(${e.detail.errCode})`
      }
    }
    
    wx.showModal({
      title: '相机错误',
      content: errorMessage + '，请检查相机权限或重启小程序',
      showCancel: false,
      confirmText: '重新授权',
      success: () => {
        this.checkCameraPermission()
      }
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  }
}) 