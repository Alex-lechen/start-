# 题库刷题小程序

导入 Excel/CSV 题库 → 顺序刷题 → 作答即时显示正确答案与解析（驾考宝典模式）。支持单选 / 多选 / 判断题，题目可配图片，带答题卡跳转。

## 一、准备工作
1. 注册小程序拿 AppID：[mp.weixin.qq.com](https://mp.weixin.qq.com)
2. 用微信开发者工具打开 `miniprogram/` 文件夹
3. 开通云开发（工具 → 云开发 → 创建环境），记下**环境 ID**
4. 把 AppID 填入 `project.config.json` 的 `appid`（替换 `touristappid`）
5. 把云环境 ID 填入 `app.js` 里 `wx.cloud.init({ env: 'your-env-id' })`

## 二、部署云函数
1. 命令行进入 `cloudfunctions/importBank/` 执行 `npm install`
2. 开发者工具里右键 `importBank` 文件夹 →「上传并部署：云端安装依赖」

## 三、建数据库集合
云开发控制台建两个集合，权限都设「仅创建者可读写」：
- `banks`（题库）
- `questions`（题目）

## 四、题库文件格式（Excel / CSV）
列头固定：`题型 | 题干 | 选项A | 选项B | 选项C | 选项D | 正确答案 | 解析 | 图片URL`

- 题型：`单选` / `多选` / `判断`
- 正确答案：单选填 `A`；多选填 `AC`；判断填 `对` 或 `错`
- 选项C/D 可空；判断题选项不用填
- 图片URL 可空（图片需在小程序后台「服务器域名 → downloadFile」加图床域名；开发期可在工具里勾「不校验合法域名」）

示例：

| 题型 | 题干 | 选项A | 选项B | 选项C | 选项D | 正确答案 | 解析 | 图片URL |
|------|------|------|------|------|------|---------|------|--------|
| 单选 | 1+1=? | 1 | 2 | 3 | 4 | B | 1+1=2 | |
| 多选 | 下列哪些是偶数 | 1 | 2 | 3 | 4 | BD | 2 和 4 是偶数 | |
| 判断 | 地球是圆的 | | | | | 对 | 大致呈球形 | https://example.com/earth.png |

## 五、使用
1. 首页点「+ 导入题库」→ 填题库名 → 选 Excel/CSV → 开始导入
2. 点题库卡片进入刷题
3. 选答案 → 即时绿(对)/红(错) + 解析展开 → 下一题
4. 顶部「答题卡」→ 看全部题号状态、点击跳转

## 六、目录结构
```
miniprogram/
├── app.js / app.json / app.wxss / project.config.json / sitemap.json
├── utils/util.js                 工具函数 + 题型标签
├── pages/
│   ├── index/     题库首页（列表 + 导入口）
│   ├── import/    导入题库（选文件→上传→调云函数）
│   └── practice/  刷题页（驾考宝典模式 + 答题卡）
└── cloudfunctions/
    └── importBank/   解析 Excel/CSV 入库的云函数
        ├── index.js
        └── package.json
```
