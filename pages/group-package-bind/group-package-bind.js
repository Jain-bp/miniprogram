// pages/group-package-bind/group-package-bind.js
const api = require('../../utils/api.js')

Page({
  data: {
    shareToken: '',
    memberId: null,
    packageInfo: {},
    loading: true,
    errorMessage: '',
    bindSuccess: false
  },

  onLoad(options) {
    console.log('团包绑定页面参数:', options);
    
    if (options.token) {
      this.setData({
        shareToken: options.token
      });
    } else {
      this.setData({
        loading: false,
        errorMessage: '分享链接无效，请检查链接是否正确'
      });
      return;
    }

    // 获取当前用户ID（实际项目中从用户登录信息获取）
    const memberId = wx.getStorageSync('memberId') || 1;
    this.setData({
      memberId: memberId
    });

    this.loadPackageInfo();
  },

  /**
   * 加载团包信息
   */
  async loadPackageInfo() {
    try {
      this.setData({ loading: true });

      // 通过分享令牌获取团包信息
      // 这里需要一个新的API接口来根据token获取团包信息而不直接绑定
      const res = await this.getPackageInfoByToken(this.data.shareToken);
      console.log('团包信息:', res);

      if (res.code === 200) {
        this.setData({
          packageInfo: res.data,
          loading: false,
          errorMessage: ''
        });
      } else {
        this.setData({
          loading: false,
          errorMessage: res.message || '获取团包信息失败'
        });
      }
    } catch (error) {
      console.error('加载团包信息失败:', error);
      this.setData({
        loading: false,
        errorMessage: '网络错误，请稍后重试'
      });
    }
  },

  /**
   * 根据token获取团包信息（模拟API）
   */
  async getPackageInfoByToken(token) {
    // 这里应该调用真实的API，暂时模拟数据
    return new Promise((resolve) => {
      setTimeout(() => {
        if (token && token.length > 10) {
          resolve({
            code: 200,
            data: {
              id: 1,
              packageName: '家庭健身团包',
              packageType: 'TEAM_PACKAGE',
              totalAmount: 1999.00,
              totalCount: 100,
              totalMinutes: null,
              maxMembers: 6,
              currentMembers: 2,
              expireDate: '2024-12-31T23:59:59',
              status: 1
            }
          });
        } else {
          resolve({
            code: 400,
            message: '分享链接已失效或无效'
          });
        }
      }, 1000);
    });
  },

  /**
   * 绑定团包
   */
  async bindPackage() {
    try {
      wx.showLoading({
        title: '加入中...',
        mask: true
      });

      const res = await api.bindGroupPackageByShare(this.data.shareToken, this.data.memberId);
      console.log('绑定结果:', res);

      if (res.code === 200 && res.data.success) {
        this.setData({
          bindSuccess: true
        });
        
        wx.showToast({
          title: '加入成功！',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: res.data.message || res.message || '加入失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('绑定团包失败:', error);
      wx.showToast({
        title: '加入失败，请重试',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 重试加载
   */
  retryLoad() {
    this.loadPackageInfo();
  },

  /**
   * 跳转到团包详情
   */
  goToPackageDetail() {
    wx.redirectTo({
      url: `/pages/group-package-detail/group-package-detail?packageId=${this.data.packageInfo.id}`
    });
  },

  /**
   * 返回我的页面
   */
  goToProfile() {
    wx.switchTab({
      url: '/pages/profile/profile'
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
  }
}); 