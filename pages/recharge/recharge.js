// pages/recharge/recharge.js
import { api } from '../../utils/api.js';

Page({
  data: {
    activeTab: 'balance', // 当前选中的标签页
    selectedPackage: null, // 选中的套餐
    showPaymentModal: false, // 显示支付弹窗
    agreedToTerms: false, // 是否同意协议
    loading: false,

    // 余额充值套餐
    balancePackages: [
      {
        id: 'balance_100',
        amount: 100,
        description: '新人专享，限首次进店使用'
      },
      {
        id: 'balance_399',
        amount: 399,
        bonus: 71,
        discount: '8.5',
        description: '充399送71，相当于8.5折'
      },
      {
        id: 'balance_999',
        amount: 999,
        bonus: 451,
        discount: '6.8',
        description: '充999送451，相当于6.8折'
      },
      {
        id: 'balance_1999',
        amount: 1999,
        bonus: 1401,
        discount: '5.8',
        description: '充1999送1401，相当于5.8折'
      },
      {
        id: 'balance_3999',
        amount: 3999,
        bonus: 3456,
        discount: '5.3',
        description: '充3999送3456，相当于5.3折'
      }
    ],

    // 健身卡套餐
    memberCardPackages: [
      {
        id: 'card_trial',
        name: '单次体验卡',
        price: 18,
        description: '新人专享，限首次进店使用',
        features: []
      },
      {
        id: 'card_times',
        name: '次卡',
        price: 24,
        description: '单次不限量，随买随用，120min',
        features: []
      },
      {
        id: 'card_weekly',
        name: '双周卡',
        price: 240,
        description: '限时优惠，原价499',
        features: []
      },
      {
        id: 'card_monthly',
        name: '月卡',
        price: 380,
        description: '限时优惠，原价999',
        features: []
      },
      {
        id: 'card_yearly',
        name: '年卡',
        price: 3800,
        description: '限时优惠，原价12000',
        features: []
      }
    ],

    // 私教卡套餐
    trainerPackages: [
      {
        id: 'trainer_trial',
        name: '私教体验课',
        price: 80,
        description: '增肌减脂，爆发力训练，30min'
      },
      {
        id: 'trainer_single',
        name: '单节私教课',
        price: 280,
        description: '单次不限量，随买随用，60min'
      },
      {
        id: 'trainer_10',
        name: '10节私教课',
        price: 2400,
        description: ''
      },
      {
        id: 'trainer_20',
        name: '20节私教课',
        price: 4000,
        description: ''
      },
      {
        id: 'trainer_50',
        name: '50节私教课',
        price: 8000,
        description: '承包你全年的快乐',
        note: ''
      }
    ]
  },

  onLoad(options) {
    console.log('充值页面参数:', options);
    
    // 根据传入的type参数设置默认标签页
    if (options.type) {
      const typeMap = {
        'balance': 'balance',
        'membercard': 'membercard',
        'trainer': 'trainer'
      };
      
      const activeTab = typeMap[options.type] || 'balance';
      this.setData({ activeTab });
    }
    
    // 如果有指定的套餐ID，可以用于后续的预选择
    if (options.packageId) {
      this.setData({ preSelectedPackageId: options.packageId });
    }
  },

  /**
   * 切换标签页
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab,
      selectedPackage: null // 切换标签时清除选中的套餐
    });
  },

  /**
   * 选择套餐
   */
  selectPackage(e) {
    const packageData = e.currentTarget.dataset.package;
    this.setData({
      selectedPackage: packageData
    });
  },

  /**
   * 切换协议同意状态
   */
  toggleAgreement() {
    this.setData({
      agreedToTerms: !this.data.agreedToTerms
    });
  },

  /**
   * 显示协议内容
   */
  showAgreement() {
    wx.showModal({
      title: '用户协议',
      content: '这里是用户协议的详细内容...',
      showCancel: false,
      confirmText: '我知道了'
    });
  },

  /**
   * 确认支付
   */
  confirmPayment() {
    if (!this.data.selectedPackage) {
      wx.showToast({
        title: '请选择套餐',
        icon: 'none'
      });
      return;
    }

    if (!this.data.agreedToTerms) {
      wx.showToast({
        title: '请先同意用户协议',
        icon: 'none'
      });
      return;
    }

    // 显示支付方式选择弹窗
    this.setData({
      showPaymentModal: true
    });
  },

  /**
   * 隐藏支付弹窗
   */
  hidePaymentModal() {
    this.setData({
      showPaymentModal: false
    });
  },

  /**
   * 选择支付方式
   */
  selectPaymentMethod(e) {
    const method = e.currentTarget.dataset.method;
    console.log('选择支付方式:', method);
    // 这里可以处理不同支付方式的逻辑
  },

  /**
   * 处理支付
   */
  async processPayment() {
    const { selectedPackage, activeTab } = this.data;
    
    if (!selectedPackage) {
      wx.showToast({
        title: '请选择套餐',
        icon: 'none'
      });
      return;
    }

    this.setData({ loading: true });

    try {
      // 根据不同类型调用不同的充值接口
      let result;
      const amount = selectedPackage.price || selectedPackage.amount;

      switch (activeTab) {
        case 'balance':
          result = await this.rechargeBalance(selectedPackage);
          break;
        case 'membercard':
          result = await this.purchaseMemberCard(selectedPackage);
          break;
        case 'trainer':
          result = await this.purchaseTrainerPackage(selectedPackage);
          break;
        default:
          throw new Error('未知的充值类型');
      }

      if (result.success) {
        wx.showToast({
          title: '支付成功',
          icon: 'success'
        });

        // 延迟跳转，让用户看到成功提示
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      } else {
        throw new Error(result.message || '支付失败');
      }

    } catch (error) {
      console.error('支付失败:', error);
      wx.showToast({
        title: error.message || '支付失败',
        icon: 'none'
      });
    } finally {
      this.setData({ 
        loading: false,
        showPaymentModal: false 
      });
    }
  },

  /**
   * 余额充值
   */
  async rechargeBalance(packageData) {
    try {
      const result = await api.rechargeBalance({
        amount: packageData.amount,
        packageId: packageData.id
      });
      return result;
    } catch (error) {
      console.error('余额充值失败:', error);
      throw error;
    }
  },

  /**
   * 购买会员卡
   */
  async purchaseMemberCard(packageData) {
    try {
      const result = await api.purchaseMemberCard({
        cardId: packageData.id,
        cardName: packageData.name,
        price: packageData.price
      });
      return result;
    } catch (error) {
      console.error('购买会员卡失败:', error);
      throw error;
    }
  },

  /**
   * 购买私教套餐
   */
  async purchaseTrainerPackage(packageData) {
    try {
      const result = await api.purchaseTrainerPackage({
        packageId: packageData.id,
        packageName: packageData.name,
        price: packageData.price
      });
      return result;
    } catch (error) {
      console.error('购买私教套餐失败:', error);
      throw error;
    }
  },

  /**
   * 页面分享
   */
  onShareAppMessage() {
    return {
      title: 'BlackPink健身房 - 充值优惠',
      path: '/pages/recharge/recharge'
    };
  }
}); 