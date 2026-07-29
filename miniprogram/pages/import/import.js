// pages/import/import.js —— 导入题库
const app = getApp()

Page({
  data: {
    bankName: '',
    fileName: ''
  },

  onNameInput(e) {
    this.setData({ bankName: e.detail.value })
  },

  // 从微信聊天文件选择 .xlsx/.csv
  chooseFile() {
    wx.chooseMessageFile({
      count: 1,
      type: 'file',
      extension: ['xlsx', 'xls', 'csv'],
      success: res => {
        const f = res.tempFiles[0]
        this.setData({ fileName: f.name })
        this._tempPath = f.path
      },
      fail: () => {}
    })
  },

  // 开始导入：上传 → 调云函数解析
  async doImport() {
    const name = this.data.bankName.trim()
    if (!name) return app.toast('请填写题库名称')
    if (!this._tempPath) return app.toast('请先选择文件')

    wx.showLoading({ title: '导入中…', mask: true })
    try {
      const ext = (this.data.fileName.split('.').pop() || 'csv').toLowerCase()
      const up = await wx.cloud.uploadFile({
        cloudPath: `imports/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`,
        filePath: this._tempPath
      })
      const r = await wx.cloud.callFunction({
        name: 'importBank',
        data: { fileID: up.fileID, bankName: name }
      })
      wx.hideLoading()
      if (r.result && r.result.success) {
        app.toast(`导入成功，共 ${r.result.count} 题`, 'success')
        setTimeout(() => wx.navigateBack(), 1200)
      } else {
        app.toast((r.result && r.result.message) || '导入失败')
      }
    } catch (e) {
      wx.hideLoading()
      console.error(e)
      app.toast('导入失败，请重试')
    }
  }
})
