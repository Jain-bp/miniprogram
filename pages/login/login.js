const api = require('../../utils/api.js')
const util = require('../../utils/util.js')

Page({
  data: {
    // 登录状态
    hasUserInfo: false,
    hasPhone: false,
    isMember: false,
    
    // 表单数据
    phone: '',
    memberNo: '',
    
    // 验证状态
    isPhoneValid: false,
    
    // 加载状态
    loading: false,
    loadingText: '加载中...',
    
    // 用户信息
    userInfo: null,
    memberInfo: null,
    
    // 模拟开关
    mockMode: true,  // 开发环境使用模拟登录
    mockUsers: [
      {
        id: 1,
        nickName: '健身达人小王',
        avatarUrl: '/images/avatar1.png',
        phone: '13800138001',
        memberNo: 'BP001',
        openId: 'mock_openid_001'
      },
      {
        id: 2,
        nickName: '运动女神小李',
        avatarUrl: '/images/avatar2.png',
        phone: '13800138002',
        memberNo: 'BP002',
        openId: 'mock_openid_002'
      },
      {
        id: 3,
        nickName: '新用户小张',
        avatarUrl: '/images/avatar3.png',
        phone: '',
        memberNo: '',
        openId: 'mock_openid_003'
      }
    ],
    selectedMockUser: 0
  },

  onLoad() {
    // 检查登录状态
    this.checkLoginStatus()
  },

  onShow() {
    // 每次显示页面时检查登录状态
    this.checkLoginStatus()
  },

  // 检查登录状态
  checkLoginStatus() {
    const app = getApp()
    const userInfo = util.getStorage('userInfo')
    const memberInfo = util.getStorage('memberInfo')
    const token = util.getStorage('token')

    if (userInfo && memberInfo && token) {
      // 已经完成登录，跳转到首页
      wx.reLaunch({
        url: '/pages/index/index'
      })
      return
    }

    // 检查各个步骤的完成状态
    this.setData({
      hasUserInfo: !!userInfo,
      hasPhone: !!(userInfo && userInfo.phone),
      isMember: !!(memberInfo && token),
      userInfo,
      memberInfo
    })
  },

  // 模拟用户选择
  onSelectMockUser(e) {
    const index = e.currentTarget.dataset.index
    this.setData({
      selectedMockUser: index
    })
  },

  // 模拟微信授权登录
  async onMockWxLogin() {
    const mockUser = this.data.mockUsers[this.data.selectedMockUser]
    
    try {
      this.setData({
        loading: true,
        loadingText: '正在模拟微信授权...'
      })

      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 1000))

      // 设置用户信息
      const userInfo = {
        nickName: mockUser.nickName,
        avatarUrl: mockUser.avatarUrl,
        phone: mockUser.phone,
        openId: mockUser.openId
      }

      this.setData({
        userInfo,
        hasUserInfo: true,
        phone: mockUser.phone,
        memberNo: mockUser.memberNo,
        isPhoneValid: !!mockUser.phone
      })

      util.setStorage('userInfo', userInfo)
      util.showSuccess('模拟授权成功')

      // 根据用户类型决定下一步
      if (!mockUser.phone) {
        // 需要绑定手机号
        this.setData({
          hasPhone: false,
          isMember: false
        })
      } else if (!mockUser.memberNo) {
        // 需要绑定会员
        this.setData({
          hasPhone: true,
          isMember: false
        })
      } else {
        // 完整用户，直接登录
        await this.mockCompleteLogin(mockUser)
      }

    } catch (error) {
      console.error('模拟登录失败:', error)
      util.showError('模拟登录失败，请重试')
    } finally {
      this.setData({
        loading: false
      })
    }
  },

  // 模拟完整登录流程
  async mockCompleteLogin(mockUser) {
    try {
      this.setData({
        loading: true,
        loadingText: '正在登录...'
      })

      // 模拟会员信息
      const memberInfo = {
        id: mockUser.id,
        memberNo: mockUser.memberNo,
        name: mockUser.nickName,
        phone: mockUser.phone,
        balance: 1580.00,
        points: 2350,
        level: 'VIP',
        status: 'ACTIVE',
        expireTime: '2024-12-31',
        joinTime: '2024-01-15',
        totalRecharge: 3000.00,
        totalConsume: 1420.00
      }

      // 模拟token
      const token = `mock_token_${mockUser.id}_${Date.now()}`

      // 保存登录信息
      util.setStorage('memberInfo', memberInfo)
      util.setStorage('token', token)

      this.setData({
        memberInfo,
        isMember: true
      })

      util.showSuccess('登录成功')

      // 延迟跳转
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/index/index'
        })
      }, 1500)

    } catch (error) {
      console.error('完整登录失败:', error)
      util.showError('登录失败，请重试')
    } finally {
      this.setData({
        loading: false
      })
    }
  },

  // 获取用户信息（真实微信授权）
  onGetUserInfo(e) {
    if (e.detail.userInfo) {
      this.setData({
        userInfo: e.detail.userInfo,
        hasUserInfo: true
      })
      
      // 保存用户信息
      util.setStorage('userInfo', e.detail.userInfo)
      
      // 执行微信登录
      this.doWxLogin()
    } else {
      util.showError('需要授权才能使用完整功能')
    }
  },

  // 执行微信登录
  async doWxLogin() {
    try {
      this.setData({
        loading: true,
        loadingText: '正在登录...'
      })

      // 获取微信登录code
      const code = await getApp().wxLogin()
      
      // 调用后台登录接口
      const result = await api.auth.wxLogin({
        code,
        userInfo: this.data.userInfo
      })

      if (result.needBindPhone) {
        // 需要绑定手机号
        this.setData({
          hasPhone: false
        })
      } else if (result.needBindMember) {
        // 需要绑定会员信息
        this.setData({
          hasPhone: true,
          isMember: false
        })
      } else {
        // 登录成功
        this.loginSuccess(result)
      }

    } catch (error) {
      console.error('微信登录失败:', error)
      util.showError('登录失败，请重试')
    } finally {
      this.setData({
        loading: false
      })
    }
  },

  // 手机号输入
  onPhoneInput(e) {
    const phone = e.detail.value
    this.setData({
      phone,
      isPhoneValid: util.validatePhone(phone)
    })
  },

  // 模拟绑定手机号
  async onMockBindPhone() {
    if (!this.data.isPhoneValid) {
      util.showError('请输入正确的手机号')
      return
    }

    try {
      this.setData({
        loading: true,
        loadingText: '正在绑定手机号...'
      })

      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 800))

      // 更新用户信息
      const userInfo = {
        ...this.data.userInfo,
        phone: this.data.phone
      }
      
      this.setData({
        userInfo,
        hasPhone: true
      })
      
      util.setStorage('userInfo', userInfo)
      util.showSuccess('手机号绑定成功')

    } catch (error) {
      console.error('绑定手机号失败:', error)
      util.showError('绑定失败，请重试')
    } finally {
      this.setData({
        loading: false
      })
    }
  },

  // 绑定手机号
  async onBindPhone() {
    if (this.data.mockMode) {
      return this.onMockBindPhone()
    }

    if (!this.data.isPhoneValid) {
      util.showError('请输入正确的手机号')
      return
    }

    try {
      this.setData({
        loading: true,
        loadingText: '正在绑定手机号...'
      })

      const result = await api.auth.bindPhone({
        phone: this.data.phone
      })

      // 更新用户信息
      const userInfo = {
        ...this.data.userInfo,
        phone: this.data.phone
      }
      
      this.setData({
        userInfo,
        hasPhone: true
      })
      
      util.setStorage('userInfo', userInfo)
      util.showSuccess('手机号绑定成功')

      if (result.needBindMember) {
        // 需要绑定会员信息
        this.setData({
          isMember: false
        })
      } else {
        // 绑定成功，直接登录
        this.loginSuccess(result)
      }

    } catch (error) {
      console.error('绑定手机号失败:', error)
      util.showError('绑定失败，请重试')
    } finally {
      this.setData({
        loading: false
      })
    }
  },

  // 会员编号输入
  onMemberNoInput(e) {
    this.setData({
      memberNo: e.detail.value
    })
  },

  // 模拟绑定会员
  async onMockBindMember() {
    if (!this.data.memberNo) {
      util.showError('请输入会员编号')
      return
    }

    try {
      this.setData({
        loading: true,
        loadingText: '正在绑定会员信息...'
      })

      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 1000))

      // 模拟会员查找
      const mockMember = {
        id: Date.now(),
        memberNo: this.data.memberNo,
        name: this.data.userInfo.nickName,
        phone: this.data.userInfo.phone,
        balance: 800.00,
        points: 1200,
        level: 'GOLD',
        status: 'ACTIVE',
        expireTime: '2024-12-31',
        joinTime: '2024-06-01',
        totalRecharge: 1500.00,
        totalConsume: 700.00
      }

      // 模拟token
      const token = `mock_token_${Date.now()}`

      // 保存会员信息
      util.setStorage('memberInfo', mockMember)
      util.setStorage('token', token)

      this.setData({
        memberInfo: mockMember,
        isMember: true
      })

      util.showSuccess('会员绑定成功')

      // 跳转到首页
      setTimeout(() => {
        wx.reLaunch({
          url: '/pages/index/index'
        })
      }, 1500)

    } catch (error) {
      console.error('绑定会员失败:', error)
      util.showError('绑定失败，请重试')
    } finally {
      this.setData({
        loading: false
      })
    }
  },

  // 绑定会员
  async onBindMember() {
    if (this.data.mockMode) {
      return this.onMockBindMember()
    }

    if (!this.data.memberNo) {
      util.showError('请输入会员编号')
      return
    }

    try {
      this.setData({
        loading: true,
        loadingText: '正在绑定会员信息...'
      })

      const result = await api.auth.bindMember({
        memberNo: this.data.memberNo
      })

      this.loginSuccess(result)

    } catch (error) {
      console.error('绑定会员失败:', error)
      util.showError('绑定失败，请重试')
    } finally {
      this.setData({
        loading: false
      })
    }
  },

  // 登录成功处理
  loginSuccess(result) {
    // 保存登录信息
    util.setStorage('token', result.token)
    util.setStorage('memberInfo', result.memberInfo)
    
    this.setData({
      memberInfo: result.memberInfo,
      isMember: true
    })

    util.showSuccess('登录成功')

    // 跳转到首页
    setTimeout(() => {
      wx.reLaunch({
        url: '/pages/index/index'
      })
    }, 1500)
  },

  // 切换模式
  onToggleMockMode() {
    this.setData({
      mockMode: !this.data.mockMode
    })
    util.showToast(this.data.mockMode ? '已切换到模拟模式' : '已切换到真实模式')
  },

  // 注册新会员
  onRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    })
  },

  // 联系客服
  onContact() {
    wx.makePhoneCall({
      phoneNumber: '400-888-8888'
    })
  },

  // 显示用户协议
  onShowAgreement() {
    // 显示用户协议
    util.showModal('用户协议', '这里是用户协议内容...')
  },

  // 显示隐私政策
  onShowPrivacy() {
    // 显示隐私政策
    util.showModal('隐私政策', '这里是隐私政策内容...')
  }
}) 