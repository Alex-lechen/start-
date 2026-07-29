  // utils/util.js —— 通用工具函数

// 两位补零
const formatNumber = n => {
  n = n.toString()
  return n[1] ? n : '0' + n
}

// 格式化日期：yyyy/MM/dd HH:mm:ss
const formatTime = date => {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours()
  const minute = date.getMinutes()
  const second = date.getSeconds()
  return (
    [year, month, day].map(formatNumber).join('/') +
    ' ' +
    [hour, minute, second].map(formatNumber).join(':')
  )
}

// 简单防抖
const debounce = (fn, delay = 300) => {
  let timer = null
  return function (...args) {
    if (timer) clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  }
}

// 题型显示标签
const TYPE_LABEL = { single: '单选题', multiple: '多选题', judge: '判断题' }

module.exports = {
  formatNumber,
  formatTime,
  debounce,
  TYPE_LABEL
}
