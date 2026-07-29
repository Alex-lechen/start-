// pages/index/index.js —— 题库首页
const app = getApp()
const util = require('../../utils/util.js')

Page({
  data: { banks: [] },

  onShow() {
    this.loadBanks()
  },

  loadBanks() {
    const db = wx.cloud.database()
    wx.showLoading({ title: '加载中' })
    db.collection('banks')
      .orderBy('createdAt', 'desc')
      .get()
      .then(res => {
        const banks = res.data.map(b => ({
          ...b,
          createdAtText: b.createdAt ? util.formatTime(new Date(b.createdAt)) : ''
        }))
        this.setData({ banks })
        wx.hideLoading()
      })
      .catch(err => {
        wx.hideLoading()
        console.error(err)
        app.toast('加载失败，请确认已开通云开发')
      })
  },

  goImport() {
    wx.navigateTo({ url: '/pages/import/import' })
  },

  goPractice(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/pages/practice/practice?bankId=${id}` })
  }
})
