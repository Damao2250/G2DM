import { defineUniPages } from '@uni-helper/vite-plugin-uni-pages'

export default defineUniPages({
  globalStyle: {
    navigationBarTextStyle: 'black',
    navigationBarTitleText: 'DM工具箱',
    navigationBarBackgroundColor: '#F8F8F8',
    backgroundColor: '#F8F8F8',
    navigationStyle: 'custom'
  },
  preloadRule: {
    'pages/index/index': {
      network: 'all',
      packages: ['pkg-more']
    }
  },
  easycom: {
    autoscan: true,
    custom: {
      '^wd-(.*)': 'wot-design-uni/components/wd-$1/wd-$1.vue'
    }
  },
  subPackages: [
    {
      root: 'pkg-health',
      pages: []
    },
    {
      root: 'pkg-device',
      pages: []
    },
    {
      root: 'pkg-more',
      pages: []
    }
  ]
})
