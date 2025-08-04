// pages/trainer-courses/trainer-courses.js
const api = require('../../utils/api.js')

Page({
  data: {
    // 课程统计
    totalCourses: 0,
    usedCourses: 0,
    remainingCourses: 0,
    
    // 课程列表
    courseList: [],
    
    // 最近预约
    recentBookings: [],
    
    // 预约弹窗
    showBookingModal: false,
    selectedCourse: null,
    selectedDate: '',
    selectedTime: '',
    selectedDurationIndex: 0,
    bookingNotes: '',
    
    // 时长选项
    durationOptions: [
      { label: '60分钟', value: 60 },
      { label: '90分钟', value: 90 },
      { label: '120分钟', value: 120 }
    ],
    
    // 加载状态
    loading: false
  },

  onLoad() {
    this.loadCourseData()
    this.loadRecentBookings()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadCourseData()
    this.loadRecentBookings()
  },

  /**
   * 加载课程数据
   */
  async loadCourseData() {
    try {
      wx.showLoading({
        title: '加载中...'
      })

      // 这里应该调用实际的API获取会员课程数据
      // const response = await api.member.getTrainerCourses()
      
      // 模拟课程数据
      const mockCourses = [
        {
          id: 1,
          trainerId: 1,
          trainerName: '李强',
          trainerSpecialty: '增肌塑形,力量训练',
          trainerAvatar: '/images/trainer1.jpg',
          totalCourses: 12,
          usedCourses: 3,
          remainingCourses: 9,
          unitPrice: 170,
          expireTime: '2024-06-30',
          status: 1,
          purchaseTime: '2024-03-01'
        },
        {
          id: 2,
          trainerId: 2,
          trainerName: '王美丽',
          trainerSpecialty: '减脂瘦身,有氧训练',
          trainerAvatar: '/images/trainer2.jpg',
          totalCourses: 8,
          usedCourses: 8,
          remainingCourses: 0,
          unitPrice: 180,
          expireTime: '2024-02-28',
          status: 0,
          purchaseTime: '2023-12-01'
        }
      ]
      
      // 计算统计数据
      let totalCourses = 0
      let usedCourses = 0
      let remainingCourses = 0
      
      mockCourses.forEach(course => {
        totalCourses += course.totalCourses
        usedCourses += course.usedCourses
        remainingCourses += course.remainingCourses
      })
      
      this.setData({
        courseList: mockCourses,
        totalCourses,
        usedCourses,
        remainingCourses
      })
      
      wx.hideLoading()
    } catch (error) {
      wx.hideLoading()
      console.error('加载课程数据失败:', error)
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      })
    }
  },

  /**
   * 加载最近预约
   */
  async loadRecentBookings() {
    try {
      // 这里应该调用实际的API获取预约数据
      // const response = await api.member.getRecentBookings()
      
      // 模拟预约数据
      const mockBookings = [
        {
          id: 1,
          trainerId: 1,
          trainerName: '李强',
          trainerAvatar: '/images/trainer1.jpg',
          bookingDate: '2024-03-15',
          startTime: '14:00',
          endTime: '15:00',
          status: 'BOOKED'
        },
        {
          id: 2,
          trainerId: 1,
          trainerName: '李强',
          trainerAvatar: '/images/trainer1.jpg',
          bookingDate: '2024-03-10',
          startTime: '16:00',
          endTime: '17:00',
          status: 'COMPLETED'
        }
      ]
      
      this.setData({
        recentBookings: mockBookings
      })
    } catch (error) {
      console.error('加载预约数据失败:', error)
    }
  },

  /**
   * 预约课程
   */
  bookCourse(e) {
    const course = e.currentTarget.dataset.course
    
    if (course.remainingCourses <= 0) {
      wx.showToast({
        title: '课程已用完',
        icon: 'none'
      })
      return
    }
    
    if (course.status === 0) {
      wx.showToast({
        title: '课程已过期',
        icon: 'none'
      })
      return
    }
    
    // 设置默认日期为明天
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const defaultDate = tomorrow.toISOString().split('T')[0]
    
    this.setData({
      selectedCourse: course,
      selectedDate: defaultDate,
      selectedTime: '14:00',
      selectedDurationIndex: 0,
      bookingNotes: '',
      showBookingModal: true
    })
  },

  /**
   * 查看课程历史
   */
  viewCourseHistory(e) {
    const course = e.currentTarget.dataset.course
    wx.navigateTo({
      url: `/pages/course-history/course-history?courseId=${course.id}&trainerId=${course.trainerId}`
    })
  },

  /**
   * 取消预约
   */
  async cancelBooking(e) {
    const booking = e.currentTarget.dataset.booking
    
    const result = await wx.showModal({
      title: '确认取消',
      content: '确定要取消这次预约吗？取消后课时将返还到您的账户。',
      confirmText: '确认取消',
      cancelText: '保留预约'
    })
    
    if (!result.confirm) return
    
    try {
      wx.showLoading({
        title: '取消中...'
      })
      
      // 这里应该调用实际的API取消预约
      // await api.booking.cancelBooking(booking.id)
      
      // 模拟取消成功
      setTimeout(() => {
        wx.hideLoading()
        wx.showToast({
          title: '取消成功',
          icon: 'success'
        })
        
        // 刷新数据
        this.loadRecentBookings()
        this.loadCourseData()
      }, 1500)
      
    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '取消失败',
        icon: 'none'
      })
    }
  },

  /**
   * 跳转到预约页面
   */
  goToBooking() {
    if (this.data.remainingCourses <= 0) {
      wx.showToast({
        title: '暂无可用课程',
        icon: 'none'
      })
      return
    }
    
    wx.navigateTo({
      url: '/pages/booking/booking'
    })
  },

  /**
   * 跳转到购买页面
   */
  goToPurchase() {
    wx.navigateTo({
      url: '/pages/recharge/recharge'
    })
  },

  /**
   * 日期选择
   */
  onDateChange(e) {
    this.setData({
      selectedDate: e.detail.value
    })
  },

  /**
   * 时间选择
   */
  onTimeChange(e) {
    this.setData({
      selectedTime: e.detail.value
    })
  },

  /**
   * 时长选择
   */
  onDurationChange(e) {
    this.setData({
      selectedDurationIndex: parseInt(e.detail.value)
    })
  },

  /**
   * 备注输入
   */
  onNotesInput(e) {
    this.setData({
      bookingNotes: e.detail.value
    })
  },

  /**
   * 确认预约
   */
  async confirmBooking() {
    if (!this.data.selectedDate) {
      wx.showToast({
        title: '请选择日期',
        icon: 'none'
      })
      return
    }
    
    if (!this.data.selectedTime) {
      wx.showToast({
        title: '请选择时间',
        icon: 'none'
      })
      return
    }
    
    // 检查预约时间是否在未来
    const bookingDateTime = new Date(`${this.data.selectedDate} ${this.data.selectedTime}`)
    const now = new Date()
    
    if (bookingDateTime <= now) {
      wx.showToast({
        title: '预约时间必须在未来',
        icon: 'none'
      })
      return
    }
    
    try {
      wx.showLoading({
        title: '预约中...'
      })
      
      const bookingData = {
        courseId: this.data.selectedCourse.id,
        trainerId: this.data.selectedCourse.trainerId,
        bookingDate: this.data.selectedDate,
        startTime: this.data.selectedTime,
        duration: this.data.durationOptions[this.data.selectedDurationIndex].value,
        notes: this.data.bookingNotes
      }
      
      // 这里应该调用实际的API创建预约
      // await api.booking.createBooking(bookingData)
      
      // 模拟预约成功
      setTimeout(() => {
        wx.hideLoading()
        this.setData({
          showBookingModal: false
        })
        
        wx.showToast({
          title: '预约成功',
          icon: 'success',
          duration: 2000
        })
        
        // 刷新数据
        this.loadRecentBookings()
        this.loadCourseData()
      }, 2000)
      
    } catch (error) {
      wx.hideLoading()
      wx.showToast({
        title: '预约失败',
        icon: 'none'
      })
    }
  },

  /**
   * 隐藏预约弹窗
   */
  hideBookingModal() {
    this.setData({
      showBookingModal: false,
      selectedCourse: null,
      selectedDate: '',
      selectedTime: '',
      selectedDurationIndex: 0,
      bookingNotes: ''
    })
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.loadCourseData()
    this.loadRecentBookings()
    wx.stopPullDownRefresh()
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    return {
      title: 'BlackPink铁馆 - 私教课程',
      path: '/pages/trainer-courses/trainer-courses',
      imageUrl: '/images/share-trainer.jpg'
    }
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    return {
      title: 'BlackPink铁馆 - 专业私教服务',
      imageUrl: '/images/share-trainer.jpg'
    }
  }
}) 