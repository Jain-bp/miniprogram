// pages/group-package-detail/group-package-detail.js
const api = require('../../utils/api.js')

Page({
  data: {
    packageId: null,
    memberId: null,
    packageInfo: {},
    members: [],
    isOwner: false,
    showShareModal: false,
    showUseModal: false,
    shareUrl: '',
    usageType: 'COUNT',
    usageValue: '',
    usageDescription: ''
  },

  onLoad(options) {
    console.log('团包详情页面参数:', options);
    
    if (options.packageId) {
      this.setData({
        packageId: options.packageId
      });
    }

    // 获取当前用户ID（实际项目中从用户登录信息获取）
    const memberId = wx.getStorageSync('memberId') || 1;
    this.setData({
      memberId: memberId
    });

    this.loadPackageDetail();
  },

  onShow() {
    // 页面显示时刷新数据
    this.loadPackageDetail();
  },

  /**
   * 加载团包详情
   */
  async loadPackageDetail() {
    try {
      wx.showLoading({
        title: '加载中...',
        mask: true
      });

      const res = await api.getGroupPackageDetail(this.data.packageId, this.data.memberId);
      console.log('团包详情:', res);

      if (res.code === 200 && res.data.success) {
        const packageInfo = res.data.packageInfo;
        const members = res.data.members || [];
        
        // 检查当前用户是否为购买者
        const currentMember = members.find(member => member.memberId === this.data.memberId);
        const isOwner = currentMember ? currentMember.isOwner === 1 : false;

        this.setData({
          packageInfo: packageInfo,
          members: members,
          isOwner: isOwner,
          usageType: packageInfo.totalCount ? 'COUNT' : 'MINUTES'
        });
      } else {
        wx.showToast({
          title: res.data.message || '加载失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('加载团包详情失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 分享团包
   */
  async sharePackage() {
    try {
      wx.showLoading({
        title: '生成中...',
        mask: true
      });

      const res = await api.generateShareUrl(this.data.packageId, this.data.memberId);
      console.log('生成分享链接:', res);

      if (res.code === 200) {
        this.setData({
          shareUrl: res.data,
          showShareModal: true
        });
      } else {
        wx.showToast({
          title: res.message || '生成失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('生成分享链接失败:', error);
      wx.showToast({
        title: '生成失败',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 复制分享链接
   */
  copyShareUrl() {
    wx.setClipboardData({
      data: this.data.shareUrl,
      success: () => {
        wx.showToast({
          title: '链接已复制',
          icon: 'success'
        });
        this.hideShareModal();
      },
      fail: () => {
        wx.showToast({
          title: '复制失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 隐藏分享弹窗
   */
  hideShareModal() {
    this.setData({
      showShareModal: false
    });
  },

  /**
   * 使用团包
   */
  usePackage() {
    this.setData({
      showUseModal: true,
      usageValue: '',
      usageDescription: ''
    });
  },

  /**
   * 使用类型变化
   */
  onUsageTypeChange(e) {
    this.setData({
      usageType: e.detail.value
    });
  },

  /**
   * 使用数量变化
   */
  onUsageValueChange(e) {
    this.setData({
      usageValue: e.detail.value
    });
  },

  /**
   * 使用说明变化
   */
  onUsageDescChange(e) {
    this.setData({
      usageDescription: e.detail.value
    });
  },

  /**
   * 确认使用
   */
  async confirmUse() {
    const { packageId, memberId, usageType, usageValue, usageDescription } = this.data;
    
    if (!usageValue || usageValue <= 0) {
      wx.showToast({
        title: '请输入有效的使用数量',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({
        title: '使用中...',
        mask: true
      });

      const res = await api.useGroupPackage(
        packageId, 
        memberId, 
        usageType, 
        parseInt(usageValue), 
        usageDescription
      );
      
      console.log('使用团包结果:', res);

      if (res.code === 200) {
        wx.showToast({
          title: '使用成功',
          icon: 'success'
        });
        
        this.hideUseModal();
        // 刷新数据
        this.loadPackageDetail();
      } else {
        wx.showToast({
          title: res.message || '使用失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('使用团包失败:', error);
      wx.showToast({
        title: '使用失败',
        icon: 'none'
      });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 隐藏使用弹窗
   */
  hideUseModal() {
    this.setData({
      showUseModal: false
    });
  },

  /**
   * 格式化日期时间
   */
  formatDateTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hour}:${minute}`;
  }
}); 