// 云函数 importBank：下载上传的 Excel/CSV 文件，解析后批量写入云数据库
const cloud = require('wx-server-sdk')
const XLSX = require('xlsx')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

const TYPE_MAP = { 单选: 'single', 多选: 'multiple', 判断: 'judge' }

function normType(t) {
  return TYPE_MAP[String(t).trim()] || 'single'
}

// 正确答案归一化：单选/多选 → ['A']、['A','C']；判断 → 对/错 映射 A/B
function normAnswer(a, type) {
  const s = String(a || '').trim()
  if (type === 'judge') {
    if (s === '对' || s === '正确' || s === 'A') return ['A']
    return ['B']
  }
  return s
    .toUpperCase()
    .split('')
    .filter(c => /[A-Z]/.test(c))
}

// 一行 Excel → 一道题对象
function rowToQuestion(row) {
  const type = normType(row['题型'])
  const stem = String(row['题干'] || '').trim()
  if (!stem) return null

  let options = []
  ;['选项A', '选项B', '选项C', '选项D'].forEach((k, i) => {
    const t = String(row[k] || '').trim()
    if (t) options.push({ label: String.fromCharCode(65 + i), text: t })
  })
  if (type === 'judge') {
    options = [
      { label: 'A', text: '正确' },
      { label: 'B', text: '错误' }
    ]
  }

  return {
    type,
    stem,
    options,
    answer: normAnswer(row['正确答案'], type),
    analysis: String(row['解析'] || '').trim(),
    imageUrl: String(row['图片URL'] || '').trim()
  }
}

exports.main = async (event, context) => {
  const { fileID, bankName } = event
  if (!fileID || !bankName) return { success: false, message: '参数缺失' }

  try {
    // 1. 下载文件
    const fileRes = await cloud.downloadFile({ fileID })
    const buf = fileRes.fileContent

    // 2. 解析 xlsx/csv
    const wb = XLSX.read(buf, { type: 'buffer' })
    const ws = wb.Sheets[wb.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(ws, { defval: '' })

    // 3. 先建题库记录拿 bankId
    const db = cloud.database()
    const bankAdd = await db.collection('banks').add({
      data: {
        name: bankName,
        desc: '',
        questionCount: 0,
        createdAt: db.serverDate()
      }
    })
    const bankId = bankAdd._id

    // 4. 逐题写入
    let count = 0
    for (const row of rows) {
      const q = rowToQuestion(row)
      if (!q) continue
      await db.collection('questions').add({ data: { ...q, bankId } })
      count++
    }

    // 5. 回填题量
    await db.collection('banks').doc(bankId).update({
      data: { questionCount: count }
    })

    // 6. 删云存储里的临时文件
    await cloud.deleteFile({ fileList: [fileID] }).catch(() => {})

    return { success: true, bankId, count }
  } catch (e) {
    return { success: false, message: String(e) }
  }
}
