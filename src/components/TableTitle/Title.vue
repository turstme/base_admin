<template>
  <div class="custom-list-header">
    <div class="blue-bar" />
    <div :style="props.fontStyle" class="text">{{ props.title }}</div>
  </div>
</template>

<script setup lang="ts" name="CustomTableHeader">
const props = defineProps({
  title: {
    type: String,
    default: "",
  },
  fontStyle: {
    type: Object,
    default: () => ({}),
  },
});
</script>

<style scoped>
.custom-list-header {
  display: inline-block;
  display: flex;
  align-items: center;
  height: 32px; /* 根据需要调整高度 */
  margin-right: 20px;
}

.blue-bar {
  width: 4px; /* 根据需要调整宽度 */
  height: 50%;
  background-color: var(--el-color-primary); /* Element Plus primary 蓝色 */
}

.text {
  margin-left: 10px; /* 根据需要调整间距 */
  font-size: 16px; /* 根据需要调整字体大小 */
  color: #333; /* 根据需要调整字体颜色 */
}
</style>
