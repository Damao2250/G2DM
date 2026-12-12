<template>
  <AppToast :state="feedbackState.toast" />
  <AppDialog :state="feedbackState.dialog" />
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import AppDialog from './AppDialog.vue'
import AppToast from './AppToast.vue'
import { feedbackState, registerFeedbackHost, unregisterFeedbackHost } from '@/utils/feedbackStore'

onMounted(registerFeedbackHost)
onUnmounted(unregisterFeedbackHost)
</script>
