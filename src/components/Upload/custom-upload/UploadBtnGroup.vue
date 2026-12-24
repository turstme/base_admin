<template>
  <div class="button-group">
    <UploadComponent
      :="$attrs"
      class="upload-button"
      :upload-url="uploadUrl"
      @success="handleUploadSuccess"
      @error="handleUploadError"
    />
    <slot />
  </div>
</template>

<script setup>
import UploadComponent from "./Index.vue";
const emit = defineEmits(["success", "error"]);
const handleUploadSuccess = (e) => {
  emit("success", e);
};
const handleUploadError = (e) => {
  console.log(e);

  emit("error", e);
};
</script>

<style scoped>
.button-group {
  display: flex; /* 使用Flex布局使子元素水平排列 */
  align-items: center; /* 垂直居中 */

  /* 你可以添加更多的样式来调整间距、边距等 */
}

.upload-button {
  /* 这里可以添加一些样式来确保UploadComponent看起来像一个按钮，
     比如设置边框、背景色、悬停效果等。但是，具体样式取决于UploadComponent的实现。
     如果UploadComponent本身就是一个按钮样式的组件，那么你可能不需要添加太多样式。
  */
}

.action-button {
  /* 如果需要，你可以为el-button添加一些额外的样式，但通常Element UI的样式已经足够了。
     这里主要是为了展示如何与UploadComponent保持一致的样式（如果需要的话）。
  */
  margin-left: 10px; /* 例如，给el-button添加一些左边距，以与UploadComponent保持一定的间距 */
}
</style>
