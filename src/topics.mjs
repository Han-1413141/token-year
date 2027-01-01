// Only fixed category names are retained for automatic summaries.
const tasks = [
  ['排查与修复', /修复|排查|报错|调试|闪退|修一下|故障|bug\b|debug/i],
  ['检索与研究', /调研|检索|文献|研究|论文|实验|复现|论证|证明|搜一下|查一下|搜索/],
  ['数据分析', /统计|汇总|分析|可视化|数据集|数据表|算一下|计算|图表|评估/],
  ['视觉与设计', /配图|图片|海报|设计|动效|画面|插画|视频|动画|图标|美化|风格|PPT|幻灯片/i],
  ['编程与开发', /写代码|开发|编程|仓库|部署|脚本|接口|编译|插件|网站|网页|实现|功能|代码|API|github/i],
  ['文字与表达', /写一|撰写|翻译|润色|改写|文稿|报告|文档|文案|简历|申请书|总结/],
  ['整理与规划', /整理|清理|归档|计划|安排|规划|提醒|日程/],
];
export const taskLabel = (text) => tasks.find(([, pattern]) => pattern.test(text.slice(0, 900)))?.[0];
export const isTopic = (name) => tasks.some(([label]) => label === name);
