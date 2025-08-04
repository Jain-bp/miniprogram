// pages/profile/profile.js
const api = require('../../utils/api.js')

Page({
  data: {
    userInfo: null,
    memberInfo: {},
    todayStats: {},
    recentRecords: [],
    groupPackages: [], // 团包列表
    achievements: [
      { icon: '🏆', name: '健身达人', desc: '连续签到7天', achieved: true },
      { icon: '💪', name: '力量之王', desc: '举重达到100kg', achieved: false },
      { icon: '🏃', name: '跑步健将', desc: '单次跑步10公里', achieved: true },
      { icon: '🎯', name: '目标达成', desc: '完成月度训练计划', achieved: false }
    ]
  },

  onLoad() {
    this.loadUserInfo();
    this.loadMemberInfo();
    this.loadTodayStats();
    this.loadRecentRecords();
    this.loadGroupPackages(); // 加载团包数据
  },

  onShow() {
    // 页面显示时刷新数据
    this.loadMemberInfo();
    this.loadTodayStats();
    this.loadRecentRecords();
    this.loadGroupPackages(); // 刷新团包数据
  },

  /**
   * 加载用户信息
   */
  async loadUserInfo() {
    try {
      // 这里应该调用实际的API获取用户信息
      // const userInfo = await api.member.getMemberInfo()
      
      // 模拟用户数据
      const mockUserInfo = {
        name: '张三',
        memberNo: 'M001',
        memberType: 'timing', // 或 'limited'
        balance: 156.80,
        validUntil: '2024-12-31',
        avatar: '/images/default-avatar.png',
        hasFaceRegistered: false,
        totalSpent: 1280.50
      }
      
      this.setData({
        userInfo: mockUserInfo
      })
    } catch (error) {
      console.error('加载用户信息失败:', error)
      wx.showToast({
        title: '加载用户信息失败',
        icon: 'none'
      })
    }
  },

  /**
   * 加载用户团包数据
   */
  async loadGroupPackages() {
    try {
      const memberId = this.data.memberInfo.id;
      if (!memberId) return;

      const res = await api.getMemberGroupPackages(memberId);
      console.log('团包数据:', res);

      if (res.code === 200) {
        this.setData({
          groupPackages: res.data || []
        });
      }
    } catch (error) {
      console.error('加载团包数据失败:', error);
    }
  },

  /**
   * 跳转到团包详情页面
   */
  navigateToGroupPackageDetail(e) {
    const packageInfo = e.currentTarget.dataset.package;
    wx.navigateTo({
      url: `/pages/group-package-detail/group-package-detail?packageId=${packageInfo.id}`
    });
  },

  /**
   * 格式化日期
   */
  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  /**
   * 跳转到充值页面
   */
  goToRecharge() {
    wx.navigateTo({
      url: '/pages/recharge/recharge'
    })
  },

  /**
   * 跳转到训练记录页面
   */
  goToTrainingRecords() {
    wx.navigateTo({
      url: '/pages/training-records/training-records'
    })
  },

  /**
   * 跳转到充值记录页面
   */
  goToRechargeHistory() {
    wx.navigateTo({
      url: '/pages/recharge-history/recharge-history'
    })
  },

  /**
   * 跳转到人脸管理页面
   */
  goToFaceManage() {
    wx.navigateTo({
      url: '/pages/face-register/face-register'
    })
  },

  /**
   * 显示联系客服弹窗
   */
  showContactInfo() {
    this.setData({
      showContactModal: true
    })
  },

  /**
   * 隐藏联系客服弹窗
   */
  hideContactModal() {
    this.setData({
      showContactModal: false
    })
  },

  /**
   * 拨打客服电话
   */
  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: '18910477653',
      success: () => {
        console.log('拨打电话成功')
      },
      fail: (error) => {
        console.error('拨打电话失败:', error)
        wx.showToast({
          title: '拨打电话失败',
          icon: 'none'
        })
      }
    })
  },

  /**
   * 显示关于我们弹窗
   */
  showAbout() {
    this.setData({
      showAboutModal: true
    })
  },

  /**
   * 隐藏关于我们弹窗
   */
  hideAboutModal() {
    this.setData({
      showAboutModal: false
    })
  },

  /**
   * 退出登录
   */
  logout() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出登录吗？',
      confirmText: '退出',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.performLogout()
        }
      }
    })
  },

  /**
   * 执行退出登录
   */
  async performLogout() {
    try {
      wx.showLoading({
        title: '退出中...'
      })

      // 清除本地存储的用户信息和token
      wx.removeStorageSync('token')
      wx.removeStorageSync('userInfo')
      
      // 这里可以调用退出登录的API
      // await api.auth.logout()

      wx.hideLoading()
      wx.showToast({
        title: '退出成功',
        icon: 'success'
      })

      // 延迟跳转到登录页面
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/login/login'
        })
      }, 1500)

    } catch (error) {
      wx.hideLoading()
      console.error('退出登录失败:', error)
      wx.showToast({
        title: '退出失败，请重试',
        icon: 'none'
      })
    }
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    return {
      title: 'BlackPink铁馆 - 专业健身服务',
      path: '/pages/index/index',
      imageUrl: '/images/share-banner.jpg'
    }
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    return {
      title: 'BlackPink铁馆 - 24小时自助健身',
      imageUrl: '/images/share-banner.jpg'
    }
  }
})