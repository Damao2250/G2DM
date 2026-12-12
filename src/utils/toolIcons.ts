/**
 * 工具标题 → wot-design-uni 图标名
 * 统一用线性图标替代 emoji，保持跨端一致
 */
const TOOL_ICON_MAP: Record<string, string> = {
  // 主工具
  金额转大写: 'money-circle',
  幸运日: 'calendar',
  网络信息: 'wifi',
  'base64/MD5': 'code',
  当前时间: 'time',
  设备信息: 'mobile',
  二维码分享: 'qrcode',
  单位转换: 'swap',
  亲戚计算器: 'usergroup',
  随机数工具: 'chart',
  口算练习: 'edit',
  折扣计算器: 'discount',
  配对缘分: 'heart',
  决策助手: 'fork',
  '生日/星座': 'star',
  灵感罗盘: 'location',
  BMI计算: 'chart-bar',
  BMI计算器: 'chart-bar',
  更多工具: 'more',
  系统设置: 'setting',

  // 页面标题
  '编码/转换': 'code',
  '折扣/优惠计算器': 'discount',
  '生日/星座计算': 'star',
  随机决策助手: 'fork',
  配对缘分计算: 'heart',
  矩阵演化器: 'view-module',
  围栏计算器: 'view-column',
  地势演算器: 'layers',
  工具管理: 'tools',

  // 脑洞工具
  结果卡片工厂: 'image',
  今日命运面板: 'dashboard',
  时间胶囊: 'hourglass',
  方向彩蛋: 'location',
  反向决策器: 'rollback',
  拖延启动器: 'hourglass',
  本地人格画像: 'user',
  紧急演出模式: 'warning'
}

export const getToolIconName = (title: string): string => {
  return TOOL_ICON_MAP[(title || '').trim()] || ''
}
