// 小程序API接口封装
const baseUrl = 'http://localhost:8080/api'

// 通用请求方法
function request(url, options = {}) {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token')
    
    wx.request({
      url: baseUrl + url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '',
        ...options.header
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          console.error('API请求失败:', res)
          reject(new Error(`HTTP ${res.statusCode}: ${res.data?.message || '请求失败'}`))
        }
      },
      fail: (error) => {
        console.error('网络请求失败:', error)
        reject(error)
      }
    })
  })
}

// 小程序配置API
const miniprogramConfig = {
  // 获取首页配置
  getHomeConfig: () => request('/miniprogram-config/home-config'),
  
  // 获取充值页面配置
  getRechargeConfig: () => request('/miniprogram-config/recharge-config'),
  
  // 获取轮播图配置
  getBanners: () => request('/miniprogram-config/banners'),
  
  // 获取场馆信息配置
  getGymInfo: () => request('/miniprogram-config/gym-info'),
  
  // 获取充值优惠配置
  getRechargePromotions: () => request('/miniprogram-config/recharge-promotions'),
  
  // 获取会员卡配置
  getMembershipCards: () => request('/miniprogram-config/membership-cards'),
  
  // 获取私教卡配置
  getPersonalTrainingCards: () => request('/miniprogram-config/personal-training-cards'),
  
  // 获取私教列表
  getTrainers: () => request('/miniprogram-config/trainers')
}

// 用户认证API
const auth = {
  // 微信登录
  wxLogin: (code) => request('/auth/wx-login', {
    method: 'POST',
    data: { code }
  }),
  
  // 绑定手机号
  bindPhone: (data) => request('/auth/bind-phone', {
    method: 'POST',
    data: data
  }),
  
  // 绑定会员
  bindMember: (data) => request('/auth/bind-member', {
    method: 'POST',
    data: data
  })
}

// 会员相关API
const member = {
  // 获取会员信息
  getMemberInfo: () => request('/member/info'),
  
  // 会员签到
  checkin: () => request('/member/checkin', {
    method: 'POST'
  }),
  
  // 获取签到记录
  getCheckinRecords: (params) => request('/member/checkin-records', {
    data: params
  }),
  
  // 获取进出场记录
  getEntryExitRecords: (params) => request('/member/entry-exit-records', {
    data: params
  }),
  
  // 获取今日统计
  getTodayStats: () => request('/member/today-stats'),
  
  // 获取最近记录
  getRecentRecords: () => request('/member/recent-records')
}

// 充值相关API
const recharge = {
  // 余额充值
  rechargeBalance: (data) => request('/recharge/balance', {
    method: 'POST',
    data: data
  }),
  
  // 购买套餐
  buyPackage: (data) => request('/recharge/package', {
    method: 'POST',
    data: data
  }),
  
  // 获取充值记录
  getRecords: (params) => request('/recharge/records', {
    data: params
  })
}

// 人脸识别API
const face = {
  // 上传人脸照片
  uploadFace: (filePath) => {
    const token = wx.getStorageSync('token')
    
    return new Promise((resolve, reject) => {
      wx.uploadFile({
        url: baseUrl + '/face/upload',
        filePath: filePath,
        name: 'file',
        header: {
          'Authorization': token ? `Bearer ${token}` : ''
        },
        success: (res) => {
          try {
            const data = JSON.parse(res.data)
            resolve(data)
          } catch (error) {
            reject(new Error('响应数据解析失败'))
          }
        },
        fail: reject
      })
    })
  },
  
  // 删除人脸信息
  deleteFace: () => request('/face/delete', {
    method: 'DELETE'
  })
}

// 团包相关API
const groupPackageApi = {
  // 获取团包列表
  getGroupPackagesByType: (packageType) => {
    if (packageType === 'ALL') {
      return request('/group-package/page?current=1&size=100');
    } else {
      return request(`/group-package/type/${packageType}`);
    }
  },

  // 获取推荐团包
  getRecommendedGroupPackages: () => {
    return request('/group-package/recommended');
  },

  // 获取团包详情
  getGroupPackageById: (id) => {
    return request(`/group-package/${id}`);
  },

  // 购买团包
  purchaseGroupPackage: (memberId, groupPackageId) => {
    return request('/member-group-package/purchase', {
      method: 'POST',
      data: {
        memberId,
        groupPackageId
      }
    });
  },

  // 获取用户团包列表
  getMemberGroupPackages: (memberId) => {
    return request(`/member-group-package/member/${memberId}`);
  },

  // 生成分享链接
  generateShareUrl: (memberGroupPackageId, memberId) => {
    return request('/member-group-package/share', {
      method: 'POST',
      data: {
        memberGroupPackageId,
        memberId
      }
    });
  },

  // 通过分享链接绑定团包
  bindGroupPackageByShare: (shareToken, memberId) => {
    return request('/member-group-package/bind', {
      method: 'POST',
      data: {
        shareToken,
        memberId
      }
    });
  },

  // 获取团包详情
  getGroupPackageDetail: (memberGroupPackageId, memberId) => {
    return request(`/member-group-package/detail/${memberGroupPackageId}?memberId=${memberId}`);
  },

  // 获取团包成员列表
  getGroupPackageMembers: (memberGroupPackageId) => {
    return request(`/member-group-package/members/${memberGroupPackageId}`);
  },

  // 使用团包
  useGroupPackage: (memberGroupPackageId, memberId, usageType, usageValue, description) => {
    return request('/member-group-package/use', {
      method: 'POST',
      data: {
        memberGroupPackageId,
        memberId,
        usageType,
        usageValue,
        description
      }
    });
  }
};

// 导出API方法（保持向后兼容）
module.exports = {
  // 小程序配置相关
  getHomePageConfig: miniprogramConfig.getHomeConfig,
  getRechargePageConfig: miniprogramConfig.getRechargeConfig,
  getBanners: miniprogramConfig.getBanners,
  getGymInfo: miniprogramConfig.getGymInfo,
  getRechargePromotions: miniprogramConfig.getRechargePromotions,
  getMembershipCards: miniprogramConfig.getMembershipCards,
  getPersonalTrainingCards: miniprogramConfig.getPersonalTrainingCards,
  getTrainers: miniprogramConfig.getTrainers,
  
  // 用户认证相关
  wxLogin: auth.wxLogin,
  bindPhone: auth.bindPhone,
  bindMember: auth.bindMember,
  
  // 会员相关
  getMemberInfo: member.getMemberInfo,
  memberCheckin: member.checkin,
  getCheckinRecords: member.getCheckinRecords,
  getEntryExitRecords: member.getEntryExitRecords,
  getTodayStats: member.getTodayStats,
  getRecentRecords: member.getRecentRecords,
  
  // 充值相关
  rechargeBalance: recharge.rechargeBalance,
  buyPackage: recharge.buyPackage,
  getRechargeRecords: recharge.getRecords,
  
  // 人脸识别相关
  uploadFace: face.uploadFace,
  deleteFace: face.deleteFace,
  
  // 套餐管理相关API
  getPackagesByType: (packageType) => request(`/package/type/${packageType}`),
  getPackagesByTypeAndCategory: (packageType, packageCategory) => 
    request(`/package/type/${packageType}/category/${packageCategory}`),
  getAllPackages: () => request('/package/all'),
  getRecommendedPackages: () => request('/package/recommended'),
  getPackageDetail: (packageId) => request(`/package/${packageId}`),
  
  // 购买相关API
  purchaseBalancePackage: (data) => request('/purchase/balance', {
    method: 'POST',
    data: data
  }),
  purchaseMemberCard: (data) => request('/purchase/member-card', {
    method: 'POST',
    data: data
  }),
  purchaseTrainerPackage: (data) => request('/purchase/trainer', {
    method: 'POST',
    data: data
  }),
  
  // 通用请求方法
  request: request,
  
  // 分组API对象
  miniprogramConfig: miniprogramConfig,
  auth: auth,
  member: member,
  recharge: recharge,
  face: face,
  
  // 团包相关API
  getGroupPackagesByType: groupPackageApi.getGroupPackagesByType,
  getRecommendedGroupPackages: groupPackageApi.getRecommendedGroupPackages,
  getGroupPackageById: groupPackageApi.getGroupPackageById,
  purchaseGroupPackage: groupPackageApi.purchaseGroupPackage,
  getMemberGroupPackages: groupPackageApi.getMemberGroupPackages,
  generateShareUrl: groupPackageApi.generateShareUrl,
  bindGroupPackageByShare: groupPackageApi.bindGroupPackageByShare,
  getGroupPackageDetail: groupPackageApi.getGroupPackageDetail,
  getGroupPackageMembers: groupPackageApi.getGroupPackageMembers,
  useGroupPackage: groupPackageApi.useGroupPackage
} 