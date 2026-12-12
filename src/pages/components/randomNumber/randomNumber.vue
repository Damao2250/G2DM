<template>
  <view class="container" :class="themeClass">
    <PageHeader title="🎲 随机数工具" subtitle="随机数·抛硬币·掷骰子" />

    <view class="page-content">
      <RandomNumberPanel />
      <CoinFlipPanel />
      <DiceRollPanel />
    </view>
    <FeedbackHost />
  </view>
</template>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: '随机数工具 - DM工具箱',
    path: '/pages/components/randomNumber/randomNumber'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import PageHeader from '@/components/PageHeader.vue'
import { useTheme } from '@/utils/theme'
import RandomNumberPanel from '@/components/randomNumber/RandomNumberPanel.vue'
import CoinFlipPanel from '@/components/randomNumber/CoinFlipPanel.vue'
import DiceRollPanel from '@/components/randomNumber/DiceRollPanel.vue'

const { themeClass } = useTheme()
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background: $app-bg-primary;
  padding: 0 0 40rpx 0;
}

.page-content {
  padding: 30rpx;
}
</style>
