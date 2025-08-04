// pages/store-switch/store-switch.js
Page({
  data: {
    currentStore: null, // 当前选中的门店
    storesByCity: [], // 按城市分组的门店列表
    loading: false
  },

  onLoad() {
    this.loadCurrentStore();
    this.loadStores();
  },

  /**
   * 加载当前门店信息
   */
  loadCurrentStore() {
    // 从缓存或全局数据中获取当前门店
    const app = getApp();
    if (app.globalData.currentStore) {
      this.setData({
        currentStore: app.globalData.currentStore
      });
    }
  },

  /**
   * 加载门店列表
   */
  async loadStores() {
    this.setData({ loading: true });

    try {
      // 模拟门店数据，实际应该从API获取
      const mockStores = this.generateMockStores();
      
      // 按城市分组
      const storesByCity = this.groupStoresByCity(mockStores);
      
      this.setData({
        storesByCity: storesByCity
      });

    } catch (error) {
      console.error('加载门店列表失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 生成模拟门店数据
   */
  generateMockStores() {
    return [
      // 北京门店
      {
        id: 'store_bj_1',
        name: '京东凯工大厦旗舰店',
        city: '北京',
        area: '600m²',
        hours: '24h',
        serviceType: '自助出入',
        hasShower: true,
        isNew: true,
        status: 'open',
        statusText: '营业中',
        currentCount: 18,
        maxCapacity: 50,
        phone: '13201234567',
        address: '北京市亦庄经济技术开发区科创十三街凯工大厦3号楼207',
        distance: '923m',
        latitude: 39.7956,
        longitude: 116.5265
      },
      {
        id: 'store_bj_2',
        name: '京东凯工大厦旗舰店',
        city: '北京',
        area: '600m²',
        hours: '24h',
        serviceType: '自助出入',
        hasShower: true,
        isNew: false,
        status: 'open',
        statusText: '营业中',
        currentCount: 18,
        maxCapacity: 50,
        phone: '13201234567',
        address: '北京市亦庄经济技术开发区科创十三街凯工大厦特别高的楼3号楼207',
        distance: '923m',
        latitude: 39.7956,
        longitude: 116.5265
      },
      {
        id: 'store_bj_3',
        name: '京东凯工大厦旗舰店',
        city: '北京',
        area: '600m²',
        hours: '24h',
        serviceType: '自助出入',
        hasShower: true,
        isNew: false,
        status: 'open',
        statusText: '营业中',
        currentCount: 18,
        maxCapacity: 50,
        phone: '13201234567',
        address: '北京市亦庄经济技术开发区科创十三街凯工大厦特别高的楼3号楼207',
        distance: '923m',
        latitude: 39.7956,
        longitude: 116.5265
      },
      // 山东门店
      {
        id: 'store_sd_1',
        name: '京东凯工大厦旗舰店',
        city: '山东',
        area: '600m²',
        hours: '24h',
        serviceType: '自助出入',
        hasShower: true,
        isNew: false,
        status: 'open',
        statusText: '营业中',
        currentCount: 18,
        maxCapacity: 50,
        phone: '13201234567',
        address: '山东省济南市历下区经十路12345号',
        distance: '1.2km',
        latitude: 36.6512,
        longitude: 117.1201
      }
    ];
  },

  /**
   * 按城市分组门店
   */
  groupStoresByCity(stores) {
    const grouped = {};
    
    stores.forEach(store => {
      const city = store.city;
      if (!grouped[city]) {
        grouped[city] = {
          city: city,
          stores: []
        };
      }
      grouped[city].stores.push(store);
    });
    
    // 转换为数组
    return Object.values(grouped);
  },

  /**
   * 选择门店
   */
  selectStore(e) {
    const store = e.currentTarget.dataset.store;
    
    this.setData({
      currentStore: store
    });

    // 保存到全局数据
    const app = getApp();
    app.globalData.currentStore = store;

    // 保存到本地缓存
    wx.setStorageSync('currentStore', store);

    wx.showToast({
      title: '门店切换成功',
      icon: 'success'
    });

    // 延迟返回上一页
    setTimeout(() => {
      wx.navigateBack();
    }, 1500);
  },

  /**
   * 导航到门店
   */
  navigateToStore(e) {
    const store = e.currentTarget.dataset.store;
    
    wx.openLocation({
      latitude: store.latitude,
      longitude: store.longitude,
      name: store.name,
      address: store.address,
      scale: 18
    });
  },

  /**
   * 页面分享
   */
  onShareAppMessage() {
    return {
      title: 'BlackPink健身房 - 门店选择',
      path: '/pages/store-switch/store-switch'
    };
  }
}); 