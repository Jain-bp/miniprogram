// pages/records/records.js
import { api } from '../../utils/api.js';

Page({
  data: {
    recordsByYear: [], // 按年份分组的记录
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 20
  },

  onLoad() {
    this.loadRecords();
  },

  onShow() {
    // 页面显示时刷新数据
    this.refreshRecords();
  },

  onPullDownRefresh() {
    this.refreshRecords();
  },

  onReachBottom() {
    this.loadMoreRecords();
  },

  /**
   * 刷新记录
   */
  async refreshRecords() {
    this.setData({
      recordsByYear: [],
      page: 1,
      hasMore: true
    });
    await this.loadRecords();
    wx.stopPullDownRefresh();
  },

  /**
   * 加载记录
   */
  async loadRecords() {
    if (this.data.loading || !this.data.hasMore) {
      return;
    }

    this.setData({ loading: true });

    try {
      // 模拟数据，实际应该从API获取
      const mockData = this.generateMockRecords();
      
      // 按年份分组
      const groupedRecords = this.groupRecordsByYear(mockData);
      
      this.setData({
        recordsByYear: groupedRecords,
        hasMore: mockData.length >= this.data.pageSize,
        page: this.data.page + 1
      });

    } catch (error) {
      console.error('加载记录失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 加载更多记录
   */
  async loadMoreRecords() {
    if (this.data.loading || !this.data.hasMore) {
      return;
    }

    this.setData({ loading: true });

    try {
      // 模拟加载更多数据
      const mockData = this.generateMockRecords(this.data.page);
      
      if (mockData.length === 0) {
        this.setData({ hasMore: false });
        return;
      }

      // 按年份分组并合并
      const newGroupedRecords = this.groupRecordsByYear(mockData);
      const existingRecords = this.data.recordsByYear;

      // 合并记录
      const mergedRecords = this.mergeRecordsByYear(existingRecords, newGroupedRecords);

      this.setData({
        recordsByYear: mergedRecords,
        hasMore: mockData.length >= this.data.pageSize,
        page: this.data.page + 1
      });

    } catch (error) {
      console.error('加载更多记录失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 生成模拟记录数据
   */
  generateMockRecords(page = 1) {
    const records = [];
    const cardTypes = ['计时卡', '月卡', '年卡', '单次卡', '体验卡'];
    const currentYear = new Date().getFullYear();
    
    // 生成不同年份的记录
    const years = [currentYear, currentYear - 1];
    
    for (let i = 0; i < this.data.pageSize; i++) {
      const year = years[Math.floor(Math.random() * years.length)];
      const month = Math.floor(Math.random() * 12) + 1;
      const day = Math.floor(Math.random() * 28) + 1;
      
      const startHour = Math.floor(Math.random() * 12) + 8; // 8-19点
      const startMinute = Math.floor(Math.random() * 60);
      const durationHours = Math.floor(Math.random() * 3) + 1; // 1-3小时
      const durationMinutes = Math.floor(Math.random() * 60);
      
      const endHour = startHour + durationHours;
      const endMinute = startMinute + durationMinutes;
      
      records.push({
        id: `record_${page}_${i}`,
        duration: `${durationHours}.${Math.floor(durationMinutes/6)}h`,
        date: `${year}.${month.toString().padStart(2, '0')}.${day.toString().padStart(2, '0')}`,
        timeRange: `${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}:32-${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}:56`,
        cardType: cardTypes[Math.floor(Math.random() * cardTypes.length)],
        year: year,
        timestamp: new Date(year, month - 1, day, startHour, startMinute).getTime()
      });
    }
    
    // 按时间倒序排列
    return records.sort((a, b) => b.timestamp - a.timestamp);
  },

  /**
   * 按年份分组记录
   */
  groupRecordsByYear(records) {
    const grouped = {};
    
    records.forEach(record => {
      const year = record.year;
      if (!grouped[year]) {
        grouped[year] = {
          year: year,
          records: []
        };
      }
      grouped[year].records.push(record);
    });
    
    // 转换为数组并按年份倒序排列
    return Object.values(grouped).sort((a, b) => b.year - a.year);
  },

  /**
   * 合并按年份分组的记录
   */
  mergeRecordsByYear(existingRecords, newRecords) {
    const merged = [...existingRecords];
    
    newRecords.forEach(newYearGroup => {
      const existingYearIndex = merged.findIndex(group => group.year === newYearGroup.year);
      
      if (existingYearIndex >= 0) {
        // 合并同年份的记录
        merged[existingYearIndex].records = [
          ...merged[existingYearIndex].records,
          ...newYearGroup.records
        ];
        // 去重并按时间排序
        merged[existingYearIndex].records = merged[existingYearIndex].records
          .filter((record, index, self) => 
            self.findIndex(r => r.id === record.id) === index
          )
          .sort((a, b) => b.timestamp - a.timestamp);
      } else {
        // 新增年份分组
        merged.push(newYearGroup);
      }
    });
    
    // 按年份倒序排列
    return merged.sort((a, b) => b.year - a.year);
  },

  /**
   * 页面分享
   */
  onShareAppMessage() {
    return {
      title: '我的健身记录',
      path: '/pages/records/records'
    };
  }
});