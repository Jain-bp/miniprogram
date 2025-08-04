// pages/checkin/checkin.js
const api = require('../../utils/api')
const app = getApp()

Page({

    /**
     * 页面的初始数据
     */
    data: {
        userInfo: null,
        todayCheckedIn: false,
        todayStats: {
            totalCheckins: 0,
            faceCheckins: 0,
            normalCheckins: 0
        },
        recentRecords: [],
        
        // 弹窗控制
        showFaceModal: false,
        showMemberModal: false,
        
        // 状态控制
        checking: false,
        recognizing: false,
        loadingText: '签到中...',
        
        // 表单数据
        memberNo: '',
        
        // 相机上下文
        cameraContext: null
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad(options) {
        this.loadUserInfo()
        this.loadTodayStats()
        this.loadRecentRecords()
    },

    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {
        // 创建相机上下文
        this.cameraContext = wx.createCameraContext()
    },

    /**
     * 生命周期函数--监听页面显示
     */
    onShow() {
        this.loadUserInfo()
        this.loadTodayStats()
        this.loadRecentRecords()
    },

    /**
     * 生命周期函数--监听页面隐藏
     */
    onHide() {

    },

    /**
     * 生命周期函数--监听页面卸载
     */
    onUnload() {

    },

    /**
     * 页面相关事件处理函数--监听用户下拉动作
     */
    onPullDownRefresh() {
        this.loadUserInfo()
        this.loadTodayStats()
        this.loadRecentRecords()
        wx.stopPullDownRefresh()
    },

    /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom() {
        // 可以加载更多签到记录
    },

    /**
     * 用户点击右上角分享
     */
    onShareAppMessage() {
        return {
            title: 'BlackPink 24H健身房 - 刷脸签到',
            path: '/pages/checkin/checkin',
            imageUrl: '/images/share-checkin.png'
        }
    },

    /**
     * 加载用户信息
     */
    async loadUserInfo() {
        try {
            const userInfo = app.globalData.userInfo
            if (userInfo) {
                this.setData({
                    userInfo: userInfo,
                    todayCheckedIn: userInfo.todayCheckedIn || false
                })
            }
        } catch (error) {
            console.error('加载用户信息失败:', error)
        }
    },

    /**
     * 加载今日统计
     */
    async loadTodayStats() {
        try {
            const result = await api.member.getTodayStats()
            if (result.success) {
                this.setData({
                    todayStats: result.data
                })
            }
        } catch (error) {
            console.error('加载今日统计失败:', error)
        }
    },

    /**
     * 加载最近签到记录
     */
    async loadRecentRecords() {
        try {
            const result = await api.member.getCheckinRecords({ current: 1, size: 5 })
            if (result.success) {
                this.setData({
                    recentRecords: result.data.records || []
                })
            }
        } catch (error) {
            console.error('加载签到记录失败:', error)
        }
    },

    /**
     * 刷脸签到
     */
    faceCheckin() {
        if (this.data.checking) return
        
        // 检查相机权限
        wx.getSetting({
            success: (res) => {
                if (res.authSetting['scope.camera'] === false) {
                    wx.showModal({
                        title: '需要相机权限',
                        content: '刷脸签到需要使用相机权限，请在设置中开启',
                        showCancel: false,
                        confirmText: '去设置',
                        success: () => {
                            wx.openSetting()
                        }
                    })
                    return
                }
                
                // 显示刷脸弹窗
                this.setData({
                    showFaceModal: true
                })
            }
        })
    },

    /**
     * 普通签到
     */
    normalCheckin() {
        if (this.data.checking) return
        
        this.setData({
            showMemberModal: true,
            memberNo: this.data.userInfo?.memberNo || ''
        })
    },

    /**
     * 开始人脸识别
     */
    async startFaceRecognition() {
        if (this.data.recognizing) return
        
        this.setData({
            recognizing: true,
            loadingText: '正在识别人脸...'
        })

        try {
            // 拍照获取人脸图像
            const photoResult = await this.takePhoto()
            
            if (photoResult.tempImagePath) {
                // 上传图片进行人脸识别
                const recognitionResult = await this.uploadAndRecognize(photoResult.tempImagePath)
                
                if (recognitionResult.success) {
                    // 识别成功，进行签到
                    await this.doFaceCheckin(recognitionResult.data)
                } else {
                    wx.showToast({
                        title: recognitionResult.message || '人脸识别失败',
                        icon: 'error'
                    })
                }
            }
        } catch (error) {
            console.error('人脸识别失败:', error)
            wx.showToast({
                title: '识别失败，请重试',
                icon: 'error'
            })
        } finally {
            this.setData({
                recognizing: false,
                showFaceModal: false,
                loadingText: '签到中...'
            })
        }
    },

    /**
     * 拍照
     */
    takePhoto() {
        return new Promise((resolve, reject) => {
            if (!this.cameraContext) {
                reject(new Error('相机未初始化'))
                return
            }
            
            this.cameraContext.takePhoto({
                quality: 'high',
                success: resolve,
                fail: reject
            })
        })
    },

    /**
     * 上传图片并进行人脸识别
     */
    async uploadAndRecognize(imagePath) {
        return new Promise((resolve, reject) => {
            wx.uploadFile({
                url: api.baseUrl + '/member/face-recognition',
                filePath: imagePath,
                name: 'image',
                header: {
                    'Authorization': wx.getStorageSync('token')
                },
                success: (res) => {
                    try {
                        const result = JSON.parse(res.data)
                        resolve(result)
                    } catch (error) {
                        reject(error)
                    }
                },
                fail: reject
            })
        })
    },

    /**
     * 执行刷脸签到
     */
    async doFaceCheckin(faceData) {
        this.setData({
            checking: true,
            loadingText: '正在签到...'
        })

        try {
            const result = await api.member.faceCheckin({
                faceData: faceData,
                checkinTime: new Date().toISOString(),
                checkinType: 'FACE'
            })

            if (result.success) {
                wx.showToast({
                    title: '签到成功！',
                    icon: 'success'
                })
                
                // 更新页面数据
                this.setData({
                    todayCheckedIn: true
                })
                
                // 刷新统计和记录
                this.loadTodayStats()
                this.loadRecentRecords()
            } else {
                wx.showToast({
                    title: result.message || '签到失败',
                    icon: 'error'
                })
            }
        } catch (error) {
            console.error('签到失败:', error)
            wx.showToast({
                title: '签到失败，请重试',
                icon: 'error'
            })
        } finally {
            this.setData({
                checking: false
            })
        }
    },

    /**
     * 提交普通签到
     */
    async submitNormalCheckin() {
        if (!this.data.memberNo.trim()) {
            wx.showToast({
                title: '请输入会员号',
                icon: 'error'
            })
            return
        }

        this.setData({
            checking: true,
            loadingText: '正在签到...'
        })

        try {
            const result = await api.member.normalCheckin({
                memberNo: this.data.memberNo.trim(),
                checkinTime: new Date().toISOString(),
                checkinType: 'NORMAL'
            })

            if (result.success) {
                wx.showToast({
                    title: '签到成功！',
                    icon: 'success'
                })
                
                // 更新页面数据
                this.setData({
                    todayCheckedIn: true,
                    showMemberModal: false
                })
                
                // 刷新统计和记录
                this.loadTodayStats()
                this.loadRecentRecords()
            } else {
                wx.showToast({
                    title: result.message || '签到失败',
                    icon: 'error'
                })
            }
        } catch (error) {
            console.error('签到失败:', error)
            wx.showToast({
                title: '签到失败，请重试',
                icon: 'error'
            })
        } finally {
            this.setData({
                checking: false
            })
        }
    },

    /**
     * 会员号输入
     */
    onMemberNoInput(e) {
        this.setData({
            memberNo: e.detail.value
        })
    },

    /**
     * 关闭刷脸弹窗
     */
    closeFaceModal() {
        this.setData({
            showFaceModal: false,
            recognizing: false
        })
    },

    /**
     * 关闭会员号弹窗
     */
    closeMemberModal() {
        this.setData({
            showMemberModal: false,
            memberNo: ''
        })
    },

    /**
     * 相机错误处理
     */
    cameraError(e) {
        console.error('相机错误:', e)
        wx.showToast({
            title: '相机启动失败',
            icon: 'error'
        })
    },

    /**
     * 阻止触摸穿透
     */
    preventTouchMove() {
        return false
    }
})