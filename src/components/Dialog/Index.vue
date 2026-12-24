<template>
  <teleport to="body">
    <el-dialog
      v-model="dialogVisible"
      :title="title"
      :close-on-click-modal="false"
      :close-on-press-escape="true"
      :width="width"
      style="min-width: 820px"
      top="90px"
      :before-close="close"
      :destroy-on-close="true"
      @visible-change="handleVisibleChange"
    >
      <div :style="{ maxHeight: props.height, overflow: 'auto' }">
        <slot />
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="close">取消</el-button>
          <el-button :loading="loading" type="primary" @click="handleConfirm">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </teleport>
</template>

<script setup lang="ts" name="Dialog">
const props = defineProps({
  width: {
    type: String,
    default: "60%",
  },
  height: {
    type: String,
    default: "60vh",
  },
  title: {
    type: String,
    default: "详情",
  },
  confirm: {
    type: Function,
    default: new Function(),
  },
  clean: {
    type: Function,
    default: new Function(),
  },
});
const { title } = toRefs(props);

const dialogVisible = ref<boolean>(false);

const handleVisibleChange = () => {};

// 确认按钮
const loading = ref<boolean>(false);
const handleConfirm = async () => {
  try {
    loading.value = true;
    const res = await props.confirm();
    loading.value = false;
  } catch (error) {
    console.log(error);
    loading.value = false;
  }
};

/**
 * 展示弹窗及初始化
 */
const open = () => {
  // resAddr.value = resource.resAddr;
  // 展示弹窗
  dialogVisible.value = true;
};

/**
 * 关闭弹窗
 */
const close = () => {
  props.clean();

  dialogVisible.value = false;
};
onMounted(() => {});

/**
 * 供其他组件调用
 */
defineExpose({ open, close });
</script>

<style scoped lang="scss"></style>
