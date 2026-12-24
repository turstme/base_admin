<template>
  <div class="custom-list-header">
    <div class="text">{{ props.title }}</div>
    <div style="margin-right: 10px">
      <slot name="btn" />
    </div>
  </div>
</template>

<script setup lang="ts" name="CustomTableHeader">
const props = defineProps({
  title: {
    type: String,
    default: "",
  },
});
</script>

<style scoped>
.custom-list-header {
  display: inline-block;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 32px; /* 根据需要调整高度 */
  margin-bottom: 10px;
  background-color: #ebf3fe; /* Element Plus primary 蓝色 */
}

.text {
  margin-left: 10px; /* 根据需要调整间距 */
  font-size: 16px; /* 根据需要调整字体大小 */
  font-weight: 600;
  color: #409eff;
}
</style>
