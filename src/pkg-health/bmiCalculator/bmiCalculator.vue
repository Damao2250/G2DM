<template>
  <view class="container" :class="themeClass">
    <PageHeader title="⚖️ BMI计算器" subtitle="快速计算身体质量指数" />

    <view class="page-content">
      <AppCard padding="lg" class="form-group">
        <view class="input-item">
          <text class="label">身高 (cm)</text>
          <AppInput v-model="height" type="number" placeholder="请输入身高" @input="calculateBMI">
            <template #suffix>cm</template>
          </AppInput>
        </view>
        <view class="input-item">
          <text class="label">体重 (kg)</text>
          <AppInput v-model="weight" type="number" placeholder="请输入体重" @input="calculateBMI">
            <template #suffix>kg</template>
          </AppInput>
        </view>
      </AppCard>

      <AppCard v-if="bmi" padding="lg" class="result-card">
        <view class="bmi-value">{{ bmi }}</view>
        <view class="bmi-status" :class="statusClass">{{ status }}</view>
        <view class="bmi-range">标准范围: 18.5 - 24.9</view>
      </AppCard>

      <AppCard padding="lg" class="info-card">
        <view class="title">BMI 指数分类</view>
        <view class="table">
          <view class="row header">
            <view class="col">分类</view>
            <view class="col">BMI 范围</view>
          </view>
          <view class="row">
            <view class="col">偏瘦</view>
            <view class="col">&lt; 18.5</view>
          </view>
          <view class="row highlight">
            <view class="col">正常</view>
            <view class="col">18.5 - 24.9</view>
          </view>
          <view class="row">
            <view class="col">超重</view>
            <view class="col">25 - 29.9</view>
          </view>
          <view class="row">
            <view class="col">肥胖</view>
            <view class="col">≥ 30</view>
          </view>
        </view>
      </AppCard>
    </view>
    <FeedbackHost />
  </view>
</template>

<route lang="json5">
{
  style: {
    navigationBarTitleText: 'BMI计算器'
  }
}
</route>

<script lang="ts">
import { getShareConfig } from '@/utils/useShare'

export default {
  ...getShareConfig({
    title: 'BMI计算器 - DM工具箱',
    path: '/pkg-health/bmiCalculator/bmiCalculator'
  })
}
</script>

<script setup lang="ts">
import FeedbackHost from '@/components/ui/FeedbackHost.vue'
import { toast } from '@/utils/feedback'
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import AppCard from '@/components/ui/AppCard.vue'
import AppInput from '@/components/ui/AppInput.vue'
import { useTheme } from '@/utils/theme'

const { themeClass } = useTheme()

const height = ref('')
const weight = ref('')
const bmi = ref<string | null>(null)
const status = ref('')
const statusClass = ref('')

const resetResult = () => {
  bmi.value = null
  status.value = ''
  statusClass.value = ''
}

const updateStatus = (value: number) => {
  if (value < 18.5) {
    status.value = '偏瘦'
    statusClass.value = 'underweight'
  } else if (value < 25) {
    status.value = '正常'
    statusClass.value = 'normal'
  } else if (value < 30) {
    status.value = '超重'
    statusClass.value = 'overweight'
  } else {
    status.value = '肥胖'
    statusClass.value = 'obese'
  }
}

const calculateBMI = () => {
  if (!height.value || !weight.value) {
    resetResult()
    return
  }

  const heightValue = parseFloat(height.value)
  const weightValue = parseFloat(weight.value)

  if (
    Number.isNaN(heightValue) ||
    heightValue <= 0 ||
    Number.isNaN(weightValue) ||
    weightValue <= 0
  ) {
    toast.show({
      title: '请输入有效的身高和体重',
      icon: 'none'
    })
    resetResult()
    return
  }

  const heightInMeters = heightValue / 100
  const bmiValue = weightValue / (heightInMeters * heightInMeters)

  bmi.value = bmiValue.toFixed(1)
  updateStatus(bmiValue)
}
</script>

<style lang="scss" scoped>
@use '@/styles/theme.scss' as *;

.container {
  min-height: 100vh;
  background-color: $app-bg-primary;
}

.page-content {
  padding: 30rpx;
}

.form-group {
  margin-bottom: 30rpx;

  .input-item {
    margin-bottom: 30rpx;

    &:last-child {
      margin-bottom: 0;
    }

    .label {
      font-size: 28rpx;
      color: $app-text-secondary;
      display: block;
      margin-bottom: 10rpx;
    }
  }
}

.result-card {
  text-align: center;
  margin-bottom: 30rpx;

  .bmi-value {
    font-size: 80rpx;
    font-weight: 600;
    color: $app-text-primary;
    line-height: 1;
  }

  .bmi-status {
    font-size: 36rpx;
    margin: 20rpx 0;
    font-weight: 500;

    &.underweight {
      color: $app-warning-color;
    }

    &.normal {
      color: $app-success-color;
    }

    &.overweight {
      color: $app-warning-color;
    }

    &.obese {
      color: $app-danger-color;
    }
  }

  .bmi-range {
    font-size: 24rpx;
    color: $app-text-tertiary;
  }
}

.info-card {
  .title {
    font-size: 30rpx;
    font-weight: 600;
    margin-bottom: 20rpx;
  }

  .table {
    .row {
      display: flex;
      padding: 20rpx 0;
      border-bottom: 2rpx solid $app-border;
      font-size: 26rpx;

      &.header {
        font-weight: 600;
        color: $app-text-secondary;
      }

      &.highlight {
        background-color: $app-success-soft;
        color: $app-success-color;
      }

      .col {
        flex: 1;
        text-align: center;
      }
    }
  }
}
</style>
