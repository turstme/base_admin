<template>
  <teleport to="body">
    <el-drawer
      v-model="dialogVisible"
      :title="title"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :width="width"
      style="min-width: 750px"
      top="90px"
      :before-close="close"
      :destroy-on-close="true"
      @visible-change="handleVisibleChange"
    >
      <template #header="{ close, titleId, titleClass }">
        <h4 :id="titleId" :class="titleClass">This is a custom header!</h4>
        <el-button type="danger" @click="close">
          <el-icon class="el-icon--left"><CircleCloseFilled /></el-icon>
          Close
        </el-button>
      </template>
      'aaaaaa'
    </el-drawer>
  </teleport>
</template>

<script setup lang="ts" name="Drawer">
const props = defineProps({
  width: {
    type: String,
    default: "60%",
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
const handleConfirm = async () => {
  try {
    const res = await props.confirm();
  } catch (error) {
    console.log(error);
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
