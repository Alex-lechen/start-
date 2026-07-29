// app.js —— 小程序入口
App({
  globalData: {},

  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上基础库以使用云能力')
      return
    }
    wx.cloud.init({
      // TODO: 替换为你的云环境 ID（微信开发者工具 → 云开发 → 设置 可见）
      env: 'your-env-id',
      traceUser: true
    })
  },

  // 全局轻提示
  toast(title, icon = 'none') {
    wx.showToast({ title, icon, duration: 1500 })
  }
})
