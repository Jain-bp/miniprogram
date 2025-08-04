// pages/index/index.js
const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    // 当前选中的门店
    currentStore: {
      id: null,
      storeName: '',
      address: '',
      phone: '',
      businessHours: ''
    },
    
    // 门店列表
    storeList: [],
    
    // 门店选择弹窗
    showStoreModal: false,
    
    // 场馆状态信息
    gymStatus: {
      currentCount: 0,
      maxCapacity: 50,
      level: 'free', // free, busy, full
      text: '空闲',
      saturationThreshold: {
        busy: 30, // 30人以上显示繁忙
        full: 45  // 45人以上显示爆满
      }
    },
    
    // 在线会员
    onlineMembers: [],
    showOnlineMembersModal: false,
    
    // 会员信息
    memberInfo: {
      memberName: '',
      memberType: 'timing', // timing: 计时卡, limited: 限时卡
      balance: 0,
      validUntil: '',
      avatar: '',
      hasFaceRegistered: false
    },
    
    // 训练统计数据
    trainingStats: {
      totalHours: 0,
      totalDays: 0,
      achievements: 0
    },
    
    // 充值套餐数据（动态从后台获取）
    rechargePackages: {
      balance: [],     // 余额充值套餐
      memberCard: [],  // 会员卡套餐
      trainer: []      // 私教套餐
    },
    
    // 热门推荐套餐（用于首页展示）
    hotPackages: [],
    
    // 充值类型选项
    rechargeTypes: [
      { type: 'balance', name: '余额充值', icon: '💰', description: '灵活充值，按次消费' },
      { type: 'memberCard', name: '会员卡', icon: '💳', description: '多种时长，优惠更多' },
      { type: 'trainer', name: '私教套餐', icon: '👨‍🏫', description: '专业指导，效果更佳' }
    ],
    
    // 轮播图数据
    bannerList: [],
    
    // 私教列表
    trainerList: [
      {
        id: 1,
        name: '李教练',
        specialty: '增肌塑形',
        price: 200,
        avatar: '/images/trainer1.jpg'
      },
      {
        id: 2,
        name: '王教练',
        specialty: '减脂训练',
        price: 180,
        avatar: '/images/trainer2.jpg'
      },
      {
        id: 3,
        name: '张教练',
        specialty: '功能训练',
        price: 220,
        avatar: '/images/trainer3.jpg'
      }
    ],
    
    // 扫码弹窗
    showQRModal: false
  },

  onLoad() {
    this.loadStoreList()
    this.loadCurrentStore()
    this.loadMemberInfo()
    this.loadTrainingStats()
    this.loadBannerList()
    this.loadGymStatus()
    this.loadOnlineMembers()
    this.loadRechargePackages() // 添加加载套餐数据
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadMemberInfo()
    this.loadTrainingStats()
    this.loadGymStatus()
    this.loadOnlineMembers()
  },

  /**
   * 加载充值套餐数据
   */
  async loadRechargePackages() {
    try {
      // 并行加载所有类型的套餐
      const [balanceRes, memberCardRes, trainerRes, hotRes] = await Promise.all([
        api.getPackagesByType('BALANCE'),
        api.getPackagesByType('MEMBER_CARD'), 
        api.getPackagesByType('TRAINER_COURSE'),
        api.getRecommendedPackages()
      ]);

      console.log('加载套餐数据:', { balanceRes, memberCardRes, trainerRes, hotRes });

      this.setData({
        'rechargePackages.balance': balanceRes?.data || [],
        'rechargePackages.memberCard': memberCardRes?.data || [],
        'rechargePackages.trainer': trainerRes?.data || [],
        hotPackages: hotRes?.data?.slice(0, 4) || [] // 只取前4个作为热门推荐
      });

    } catch (error) {
      console.error('加载套餐数据失败:', error);
      // 使用默认数据作为备用
      this.setData({
        hotPackages: [
          { id: 1, packageName: '新手体验', packageType: 'BALANCE', price: 100, amount: 100, bonus: 0 },
          { id: 2, packageName: '月度套餐', packageType: 'BALANCE', price: 300, amount: 300, bonus: 30 },
          { id: 3, packageName: '季度优惠', packageType: 'BALANCE', price: 999, amount: 999, bonus: 201 },
          { id: 4, packageName: '年度VIP', packageType: 'BALANCE', price: 1999, amount: 1999, bonus: 501 }
        ]
      });
    }
  },

  /**
   * 加载门店列表
   */
  async loadStoreList() {
    try {
      // 这里应该调用实际的API获取门店列表
      // const response = await api.store.getActiveStores()
      
      // 模拟门店数据
      const mockStores = [
        {
          id: 1,
          storeName: '京东店',
          storeCode: 'JD001',
          address: '北京市亦庄经济技术开发区科创十三街凯工大厦3号楼207',
          phone: '18910477653',
          businessHours: '00:00-23:59',
          description: 'BlackPink铁馆京东店，24小时自助健身服务',
          status: 1,
          isDefault: 1
        },
        {
          id: 2,
          storeName: '朝阳店',
          storeCode: 'CY001',
          address: '北京市朝阳区建国路88号SOHO现代城',
          phone: '18910477654',
          businessHours: '06:00-22:00',
          description: 'BlackPink铁馆朝阳店，专业健身服务',
          status: 1,
          isDefault: 0
        },
        {
          id: 3,
          storeName: '海淀店',
          storeCode: 'HD001',
          address: '北京市海淀区中关村大街27号中关村大厦',
          phone: '18910477655',
          businessHours: '06:00-22:00',
          description: 'BlackPink铁馆海淀店，科技园区健身首选',
          status: 1,
          isDefault: 0
        }
      ]
      
      this.setData({
        storeList: mockStores
      })
    } catch (error) {
      console.error('加载门店列表失败:', error)
    }
  },

  /**
   * 加载当前门店
   */
  async loadCurrentStore() {
    try {
      // 先从缓存中获取用户选择的门店
      const selectedStore = wx.getStorageSync('selectedStore')
      if (selectedStore) {
        this.setData({
          currentStore: selectedStore
        })
        return
      }

      // 如果没有缓存，获取默认门店
      // const response = await api.store.getDefaultStore()
      
      // 模拟默认门店数据
      const defaultStore = {
        id: 1,
        storeName: '京东店',
        storeCode: 'JD001',
        address: '北京市亦庄经济技术开发区科创十三街凯工大厦3号楼207',
        phone: '18910477653',
        businessHours: '00:00-23:59',
        description: 'BlackPink铁馆京东店，24小时自助健身服务'
      }
      
      this.setData({
        currentStore: defaultStore
      })
      
      // 保存到缓存
      wx.setStorageSync('selectedStore', defaultStore)
    } catch (error) {
      console.error('加载当前门店失败:', error)
    }
  },

  /**
   * 加载场馆状态
   */
  async loadGymStatus() {
    try {
      // 这里应该调用实际的API获取场馆实时状态
      // const response = await api.gym.getGymStatus(this.data.currentStore.id)
      
      // 模拟场馆状态数据
      const mockStatus = {
        currentCount: 23,
        maxCapacity: 50,
        saturationThreshold: {
          busy: 30,
          full: 45
        }
      }
      
      // 计算状态级别和文本
      let level = 'free'
      let text = '空闲'
      
      if (mockStatus.currentCount >= mockStatus.saturationThreshold.full) {
        level = 'full'
        text = '爆满'
      } else if (mockStatus.currentCount >= mockStatus.saturationThreshold.busy) {
        level = 'busy'
        text = '繁忙'
      }
      
      this.setData({
        gymStatus: {
          ...mockStatus,
          level,
          text
        }
      })
    } catch (error) {
      console.error('加载场馆状态失败:', error)
    }
  },

  /**
   * 加载在线会员
   */
  async loadOnlineMembers() {
    try {
      // 这里应该调用实际的API获取在线会员列表
      // const response = await api.gym.getOnlineMembers(this.data.currentStore.id)
      
      // 模拟在线会员数据
      const mockMembers = [
        {
          id: 1,
          name: '张三',
          cardNo: '12345678',
          avatar: '/images/default-avatar.png',
          duration: '1小时23分'
        },
        {
          id: 2,
          name: '李四',
          cardNo: '87654321',
          avatar: '/images/default-avatar.png',
          duration: '45分钟'
        },
        {
          id: 3,
          name: '王五',
          cardNo: '11223344',
          avatar: '/images/default-avatar.png',
          duration: '2小时15分'
        },
        {
          id: 4,
          name: '赵六',
          cardNo: '44332211',
          avatar: '/images/default-avatar.png',
          duration: '30分钟'
        }
      ]
      
      this.setData({
        onlineMembers: mockMembers
      })
    } catch (error) {
      console.error('加载在线会员失败:', error)
    }
  },

  /**
   * 显示门店选择器
   */
  showStoreSelector() {
    // 跳转到门店切换页面
    wx.navigateTo({
      url: '/pages/store-switch/store-switch'
    });
  },

  /**
   * 隐藏门店选择弹窗
   */
  hideStoreSelector() {
    this.setData({
      showStoreModal: false
    })
  },

  /**
   * 选择门店
   */
  selectStore(e) {
    const store = e.currentTarget.dataset.store
    
    this.setData({
      currentStore: store,
      showStoreModal: false
    })
    
    // 保存到缓存
    wx.setStorageSync('selectedStore', store)
    
    wx.showToast({
      title: `已切换到${store.storeName}`,
      icon: 'success'
    })
    
    // 重新加载场馆状态和在线会员
    this.loadGymStatus()
    this.loadOnlineMembers()
  },

  /**
   * 显示在线会员弹窗
   */
  showOnlineMembers() {
    this.setData({
      showOnlineMembersModal: true
    })
  },

  /**
   * 隐藏在线会员弹窗
   */
  hideOnlineMembers() {
    this.setData({
      showOnlineMembersModal: false
    })
  },

  /**
   * 加载会员信息
   */
  async loadMemberInfo() {
    try {
      // 这里应该调用实际的API获取会员信息
      // const memberInfo = await api.member.getMemberInfo()
      
      // 模拟数据
      const mockMemberInfo = {
        memberName: '张三',
        memberType: 'timing', // 或 'limited'
        balance: 156.80,
        validUntil: '2024-12-31',
        avatar: '/images/default-avatar.png',
        hasFaceRegistered: false
      }
      
      this.setData({
        memberInfo: mockMemberInfo
      })
    } catch (error) {
      console.error('加载会员信息失败:', error)
      wx.showToast({
        title: '加载会员信息失败',
        icon: 'none'
      })
    }
  },

  /**
   * 加载训练统计数据
   */
  async loadTrainingStats() {
    try {
      // 这里应该调用实际的API获取训练统计
      // const stats = await api.member.getTrainingStats()
      
      // 模拟数据
      const mockStats = {
        totalHours: 45,
        totalDays: 12,
        achievements: 8
      }
      
      this.setData({
        trainingStats: mockStats
      })
    } catch (error) {
      console.error('加载训练统计失败:', error)
    }
  },

  /**
   * 加载轮播图数据
   */
  async loadBannerList() {
    try {
      // 这里应该调用实际的API获取轮播图
      // const banners = await api.miniprogram.getBanners()
      
      // 模拟数据
      const mockBanners = [
        {
          id: 1,
          title: 'BlackPink铁馆',
          description: '24小时自助健身服务',
          imageUrl: '/images/banner1.jpg'
        },
        {
          id: 2,
          title: '充值优惠',
          description: '充值999元送201元',
          imageUrl: '/images/banner2.jpg'
        },
        {
          id: 3,
          title: '专业私教',
          description: '一对一指导服务',
          imageUrl: '/images/banner3.jpg'
        }
      ]
      
      this.setData({
        bannerList: mockBanners
      })
    } catch (error) {
      console.error('加载轮播图失败:', error)
    }
  },

  /**
   * 显示扫码弹窗（计时卡用户）
   */
  showQRCode() {
    if (this.data.memberInfo.memberType !== 'timing') {
      wx.showToast({
        title: '仅计时卡用户可使用扫码功能',
        icon: 'none'
      })
      return
    }
    
    this.setData({
      showQRModal: true
    })
  },

  /**
   * 隐藏扫码弹窗
   */
  hideQRCode() {
    this.setData({
      showQRModal: false
    })
  },

  /**
   * 跳转到人脸录入页面（限时卡用户强制）
   */
  goToFaceRegister() {
    wx.navigateTo({
      url: '/pages/face-register/face-register'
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
   * 跳转到私教课程页面
   */
  goToTrainerCourses() {
    wx.navigateTo({
      url: '/pages/trainer-courses/trainer-courses'
    })
  },

  /**
   * 预约私教（快捷预约）
   */
  bookTrainer(e) {
    const trainer = e.currentTarget.dataset.trainer
    
    // 检查是否有可用的私教课程
    wx.showModal({
      title: `预约${trainer.name}`,
      content: `您选择了${trainer.name}教练（${trainer.specialty}），价格：¥${trainer.pricePerHour}/课时。\n\n是否前往购买私教套餐？`,
      confirmText: '购买套餐',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 跳转到充值页面的私教套餐
          wx.navigateTo({
            url: '/pages/recharge/recharge'
          })
        }
      }
    })
  },

  /**
   * 选择私教
   */
  selectTrainer(e) {
    const trainer = e.currentTarget.dataset.trainer
    wx.showModal({
      title: `${trainer.name} - ${trainer.specialty}`,
      content: `价格：¥${trainer.price}/课时\n\n是否预约该教练？`,
      confirmText: '预约',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.bookTrainer(e)
        }
      }
    })
  },

  /**
   * 跳转到充值页面
   */
  navigateToRecharge(e) {
    const type = e.currentTarget.dataset.type;
    console.log('跳转到充值页面，类型:', type);
    
    wx.navigateTo({
      url: `/pages/recharge/recharge?type=${type}`
    });
  },

  /**
   * 选择充值套餐（兼容旧版本）
   */
  selectRecharge(e) {
    const packageInfo = e.currentTarget.dataset.package
    const packageType = packageInfo.packageType || 'BALANCE';
    let type = 'balance';
    
    if (packageType === 'MEMBER_CARD') {
      type = 'memberCard';
    } else if (packageType === 'TRAINER_COURSE') {
      type = 'trainer';
    }
    
    wx.navigateTo({
      url: `/pages/recharge/recharge?type=${type}&packageId=${packageInfo.id}`
    })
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