<template>
  <el-color-picker
    v-model="currentColor"
    :predefine="colorPresets"
    popper-class="theme-picker-dropdown"
  />
</template>

<script lang="ts" setup>
const props = defineProps({
  modelValue: String,
});

const emit = defineEmits(["update:modelValue"]);

// 定义颜色预设（取自默认主题色配置）
const colorPresets = [
  "#2C43FF", // 主题色
  "#05D8CA", // 按钮主色/成功色
  "#F7685B", // 警告色
  "#FF4D4F", // 危险色
  "#BDC3C9", // 信息色
  "#409EFF",
  "#67C23A",
  "#E6A23C",
  "#909399",
  "#00CED1",
  "#1E90FF",
];

const currentColor = ref(props.modelValue);

watch(currentColor, (newValue: any) => {
  emit("update:modelValue", newValue);
});

// 父组件值变化时同步（如刷新后从 localStorage 读取的延迟更新）
watch(
  () => props.modelValue,
  (newValue: any) => {
    if (newValue !== currentColor.value) {
      currentColor.value = newValue;
    }
  }
);
</script>

<style scoped>
:deep(.theme-picker-dropdown) {
  z-index: 99999 !important;
}
</style>
