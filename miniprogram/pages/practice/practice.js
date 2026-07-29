// pages/practice/practice.js —— 刷题（驾考宝典模式）
const app = getApp()
const util = require('../../utils/util.js')

Page({
  data: {
    bankId: '',
    list: [],
    cur: 0,
    answers: {},          // { qIndex: { selected: [], submitted: false } }
    view: null,           // 当前题视图（含每个选项的 class）
    sheetCells: [],       // 答题卡格子
    showSheet: false,
    loading: true
  },

  onLoad(opts) {
    this.setData({ bankId: opts.bankId })
    this.loadQuestions()
  },

  async loadQuestions() {
    try {
      const db = wx.cloud.database()
      const res = await db.collection('questions').where({ bankId: this.data.bankId }).get()
      this.setData({ list: res.data, loading: false }, () => this.refreshView())
      if (!res.data.length) app.toast('该题库没有题目')
    } catch (e) {
      this.setData({ loading: false })
      console.error(e)
      app.toast('加载失败')
    }
  },

  // 两个数组内容是否相同（顺序无关）
  arrEqual(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b)) return false
    if (a.length !== b.length) return false
    const sa = [...a].sort()
    const sb = [...b].sort()
    return sa.every((v, i) => v === sb[i])
  },

  // 根据当前题 + 作答状态，刷新视图和答题卡
  refreshView() {
    const { list, cur, answers } = this.data
    const item = list[cur]
    if (!item) {
      this.setData({ view: null, sheetCells: [] })
      return
    }
    const a = answers[cur] || { selected: [], submitted: false }
    const correctAns = item.answer || []

    const options = (item.options || []).map(opt => {
      let cls = 'opt'
      if (a.submitted) {
        if (correctAns.includes(opt.label)) cls = 'opt-correct'
        else if (a.selected.includes(opt.label)) cls = 'opt-wrong'
      } else if (a.selected.includes(opt.label)) {
        cls = 'opt-selected'
      }
      return { label: opt.label, text: opt.text, cls }
    })

    const correct = a.submitted && this.arrEqual(a.selected, correctAns)
    const view = {
      type: item.type,
      typeLabel: util.TYPE_LABEL[item.type] || '',
      stem: item.stem,
      imageUrl: item.imageUrl,
      options,
      answered: a.submitted,
      correct,
      correctAns: correctAns.join(''),
      analysis: item.analysis,
      multi: item.type === 'multiple'
    }

    const sheetCells = list.map((qItem, i) => {
      const aa = answers[i]
      if (!aa || !aa.submitted) return { i, cls: 'cell-todo' }
      const ok = this.arrEqual(aa.selected, qItem.answer || [])
      return { i, cls: ok ? 'cell-ok' : 'cell-no' }
    })

    this.setData({ view, sheetCells })
  },

  // 点选项
  onTapOption(e) {
    const { q, label } = e.currentTarget.dataset
    const { list, answers } = this.data
    const item = list[q]
    if (!item) return
    const a = answers[q] || { selected: [], submitted: false }
    if (a.submitted) return   // 已答锁定

    let next
    if (item.type === 'multiple') {
      next = a.selected.includes(label)
        ? a.selected.filter(x => x !== label)
        : [...a.selected, label]
    } else {
      next = [label]
    }
    const updated = { selected: next, submitted: a.submitted }
    if (item.type !== 'multiple') updated.submitted = true   // 单选/判断：点即提交
    this.setData({ [`answers.${q}`]: updated }, () => this.refreshView())
  },

  // 多选确认作答
  onSubmitMulti(e) {
    const q = e.currentTarget.dataset.q
    const a = this.data.answers[q]
    if (!a || !a.selected.length) return app.toast('请先选择选项')
    this.setData({ [`answers.${q}.submitted`]: true }, () => this.refreshView())
  },

  prev() {
    if (this.data.cur > 0) this.setData({ cur: this.data.cur - 1 }, () => this.refreshView())
  },
  next() {
    if (this.data.cur < this.data.list.length - 1) this.setData({ cur: this.data.cur + 1 }, () => this.refreshView())
  },

  toggleSheet() {
    this.setData({ showSheet: !this.data.showSheet })
  },
  goSheet(e) {
    const i = e.currentTarget.dataset.i
    this.setData({ cur: i, showSheet: false }, () => this.refreshView())
  }
})
