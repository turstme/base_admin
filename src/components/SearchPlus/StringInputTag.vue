<!-- StringInputTag.vue -->
<template>
  <div class="string-input-tag-wrapper">
    <el-input-tag v-model="innerArray" v-bind="$attrs" />
  </div>
</template>

<script setup>
import { computed } from "vue";

const modelValue = defineModel({ type: String, default: "" });

const innerArray = computed({
  get() {
    if (!modelValue.value) return [];
    return modelValue.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  },
  set(val) {
    modelValue.value = Array.isArray(val) && val.length ? val.join(",") : "";
  },
});
</script>

<style scoped lang="scss">
.string-input-tag-wrapper {
  --el-input-height: 30px !important;
}

.string-input-tag-wrapper :deep(.el-input-tag) {
  --el-input-height: 30px !important;

  box-sizing: border-box !important;
  height: 30px !important;
}

.string-input-tag-wrapper :deep(.el-input-tag.el-input-tag--default) {
  --el-input-height: 30px !important;

  height: 30px !important;
}

.string-input-tag-wrapper
  :deep(.el-input-tag.el-input-tag--default .el-input-tag__wrapper) {
  --el-input-height: 30px !important;

  box-sizing: border-box !important;
  height: 30px !important;
  min-height: 30px !important;
  max-height: 30px !important;
  line-height: 30px !important;
}

.string-input-tag-wrapper :deep(.el-input-tag__wrapper) {
  --el-input-height: 30px !important;

  box-sizing: border-box !important;
  height: 30px !important;
  min-height: 30px !important;
  max-height: 30px !important;
  line-height: 30px !important;
}

.string-input-tag-wrapper :deep(.el-input-tag__wrapper .el-input) {
  --el-input-height: 30px !important;

  height: 30px !important;
}

.string-input-tag-wrapper :deep(.el-input-tag__wrapper .el-input__wrapper) {
  --el-input-height: 30px !important;

  height: 30px !important;
}

.string-input-tag-wrapper :deep(.el-input-tag__wrapper .el-input__inner) {
  --el-input-height: 30px !important;

  box-sizing: border-box !important;
  height: 30px !important;
  line-height: 30px !important;
}

.string-input-tag-wrapper :deep(.el-input-tag__wrapper input) {
  height: 30px !important;
  line-height: 30px !important;
}

.val-box {
  :deep(.el-tag) {
    margin-left: 4px;
  }
}
</style>
