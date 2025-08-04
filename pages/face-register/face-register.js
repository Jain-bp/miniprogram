// pages/face-register/face-register.js
const api = require('../../utils/api.js')

Page({
  data: {
    photoPath: '',
    uploading: false
  },

  onLoad() {
    // 检查摄像头权限
    this.checkCameraAuth()
  },

  /**
   * 检查摄像头权限
   */
  checkCameraAuth() {
    wx.getSetting({
      success: (res) => {
        if (!res.authSetting['scope.camera']) {
          wx.authorize({
            scope: 'scope.camera',
            success: () => {
              console.log('摄像头权限获取成功')
            },
            fail: () => {
              wx.showModal({
                title: '权限申请',
                content: '需要使用摄像头进行人脸录入，请允许摄像头权限',
                confirmText: '去设置',
                success: (res) => {
                  if (res.confirm) {
                    wx.openSetting()
                  } else {
                    wx.navigateBack()
                  }
                }
              })
            }
          })
        }
      }
    })
  },

  /**
   * 拍照
   */
  takePhoto() {
    const ctx = wx.createCameraContext()
    ctx.takePhoto({
      quality: 'high',
      success: (res) => {
        this.setData({
          photoPath: res.tempImagePath
        })
      },
      fail: (error) => {
        console.error('拍照失败:', error)
        wx.showToast({
          title: '拍照失败，请重试',
          icon: 'none'
        })
      }
    })
  },

  /**
   * 重新拍照
   */
  retakePhoto() {
    this.setData({
      photoPath: ''
    })
  },

  /**
   * 上传照片
   */
  async uploadPhoto() {
    if (!this.data.photoPath) {
      wx.showToast({
        title: '请先拍照',
        icon: 'none'
      })
      return
    }

    this.setData({
      uploading: true
    })

    try {
      wx.showLoading({
        title: '上传中...'
      })

      // 上传图片到服务器
      const uploadResult = await this.uploadImageToServer(this.data.photoPath)
      
      // 调用人脸录入API
      await this.registerFace(uploadResult.url)

      wx.hideLoading()
      wx.showToast({
        title: '人脸录入成功',
        icon: 'success',
        duration: 2000
      })

      // 延迟返回上一页
      setTimeout(() => {
        wx.navigateBack()
      }, 2000)

    } catch (error) {
      console.error('上传失败:', error)
      wx.hideLoading()
      wx.showToast({
        title: '上传失败，请重试',
        icon: 'none'
      })
    } finally {
      this.setData({
        uploading: false
      })
    }
  },

  /**
   * 上传图片到服务器
   */
  uploadImageToServer(filePath) {
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: 'https://your-api-domain.com/api/upload/face', // 替换为实际的上传接口
        filePath: filePath,
        name: 'face',
        header: {
          'Authorization': wx.getStorageSync('token') || ''
        },
        success: (res) => {
          try {
            const data = JSON.parse(res.data)
            if (data.code === 200) {
              resolve(data.data)
            } else {
              reject(new Error(data.message || '上传失败'))
            }
          } catch (e) {
            reject(new Error('服务器响应格式错误'))
          }
        },
        fail: (error) => {
          reject(error)
        }
      })
    })
  },

  /**
   * 调用人脸录入API
   */
  async registerFace(imageUrl) {
    try {
      // 这里应该调用实际的人脸录入API
      // const result = await api.face.registerFace(imageUrl)
      
      // 模拟API调用
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({ success: true })
        }, 1500)
      })
    } catch (error) {
      throw new Error('人脸录入失败')
    }
  },

  /**
   * 摄像头停止回调
   */
  onCameraStop(e) {
    console.log('摄像头停止:', e)
  },

  /**
   * 摄像头错误回调
   */
  onCameraError(e) {
    console.error('摄像头错误:', e)
    wx.showToast({
      title: '摄像头启动失败',
      icon: 'none'
    })
  }
}) 