<template>
  <el-select
    :model-value="innerValue"
    v-bind="multiProps"
    filterable
    :filter-method="handleFilter"
    :placeholder="placeholder"
    :disabled="disabled"
    :clearable="isClearable"
    :style="{ width }"
    :loading="preparing"
    popper-class="enterprise-select-popper"
    @change="handleChange"
    @visible-change="handleVisibleChange"
  >
    <!-- 展开后、准备数据未返回前, 内容区显示 loading(EP 的 loading 会隐藏选项列表) -->
    <template #loading>
      <div class="enterprise-loading">
        <span class="enterprise-loading__spinner" />
        <span>{{ beforeOpenLoadingText }}</span>
      </div>
    </template>
    <el-option
      v-if="multiple && showAll"
      :label="allLabel"
      :value="ALL_ENTERPRISE"
    />
    <el-option
      v-for="opt in filteredOptions"
      :key="opt.value"
      :label="opt.label"
      :value="opt[valueField]"
    >
      <!-- 自定义选项内容: 名称 + 状态标记(如「已确认」); 不影响选中后回显的 label -->
      <span class="enterprise-option">
        <span class="enterprise-option__label">{{ opt.label }}</span>
        <el-tag
          v-if="isMarked(opt[valueField])"
          class="enterprise-option__mark"
          size="small"
          effect="plain"
          :type="markType"
        >
          {{ markLabel }}
        </el-tag>
      </span>
    </el-option>
  </el-select>
</template>

<script setup lang="ts">
import {
  ALL_ENTERPRISE,
  loadEnterprises,
  toEnterpriseLabel,
  toEnterpriseValue,
} from "@/api/command-management/enterprises";

/**
 * ============================================================
 * 企业下拉(通用组件)
 * ------------------------------------------------------------
 * 各页面的「上报企业 / 企业名称」筛选与表单选择完全一致, 统一收在此处,
 * 避免每个页面各写一份 el-select 而漏掉搜索能力。
 *
 * 覆盖的 4 种用法:
 * 1. 多选 + 含「全部」(统计页筛选)   → <EnterpriseSelect v-model="list" />
 * 2. 多选 + 无「全部」               → :show-all="false"
 * 3. 单选 + 无「全部」(新增/编辑弹窗) → :multiple="false" :show-all="false"
 * 4. 单选 + 含「全部」               → :multiple="false"
 *    (如取证评估页筛选; 不选/清空时后端拿到的就是空过滤条件)
 *
 * 通用能力:
 * 1. 搜索(filterable): 关键字防抖 300ms, 下拉收起时清空搜索状态;
 * 2. 多选“全部”哨兵项(showAll 时):
 *    - 选“全部” → 只保留“全部”
 *    - 从“全部”切到具体企业 → 自动去掉“全部”
 *    - 全部取消 → 回退“全部”
 * 3. 数据来源: @/api/command-management/enterprises(本地静态数据, 不请求后端);
 * 4. 展开前准备(beforeOpen): 下拉**每次展开**时调用一次(可异步, 如查询企业确认状态),
 *    等待期间下拉**照常展开**、内容区显示 loading, 返回后才展示选项列表
 *    (保证列表出现时就已经带着状态标记, 不会“先亮无标记列表再跳变”); 异常/超时不阻断;
 * 5. 状态标记(markedValues + markLabel): 命中值的选项后追加 el-tag 标记(如「已确认」)。
 *
 * 用法:
 *   <EnterpriseSelect v-model="selectedEnterprises" @change="fetchOverview" />
 * 多选值交给 toEnterpriseItems() 得到接口需要的企业对象数组;
 * 单选值直接就是 provinceId|idcId。
 * ============================================================
 */

defineOptions({ name: "EnterpriseSelect" });

const props = withDefaults(
  defineProps<{
    /** 多选时为 string[]; 单选时为 string(值为 provinceId|idcId, 或“全部”哨兵) */
    modelValue?: string[] | string;
    /** 是否多选, 默认多选 */
    multiple?: boolean;
    /** 是否内置「全部」选项(仅多选有意义) */
    showAll?: boolean;
    /** 「全部」项文案(有的页面叫“全选”) */
    allLabel?: string;
    placeholder?: string;
    /** 下拉宽度(支持 280px / 100% / 22rem 等) */
    width?: string;
    /** 折叠标签数(仅多选) */
    maxCollapseTags?: number;
    disabled?: boolean;
    /** 是否可清空; 默认跟随 multiple(单选默认不可清空, 避免必填项被清成空) */
    clearable?: boolean;
    /**
     * 选中值取哪个字段:
     * - "value"(默认) → provinceId|idcId, 查询接口用;
     * - "label"       → 企业名称, 部分新增表单后端只收企业名称时用
     */
    valueField?: "value" | "label";
    /**
     * 下拉**每次展开**时的异步准备(如查询企业确认状态)
     * 语义: 每次展开都会调用; 等待期间下拉照常展开,
     *       但内容区显示 loading, 等它返回后才展示选项列表 ——
     *       否则会先亮出未带标记的列表、接口回来后才跳变。
     *       接口异常或超时(3s)时照常展示列表, 不会把下拉卡死。
     */
    beforeOpen?: () => Promise<void> | void;
    /** 展开后等待 beforeOpen 期间的 loading 文案 */
    beforeOpenLoadingText?: string;
    /** 需要在下拉选项后加状态标记的选项值(取 value, 即 valueField 对应的那个字段) */
    markedValues?: string[];
    /** 状态标记文案 */
    markLabel?: string;
    /** 状态标记颜色(el-tag 的 type) */
    markType?: "primary" | "success" | "info" | "warning" | "danger";
  }>(),
  {
    modelValue: undefined,
    multiple: true,
    showAll: true,
    allLabel: "全部",
    placeholder: "请选择上报企业",
    width: "280px",
    maxCollapseTags: 2,
    disabled: false,
    clearable: undefined,
    valueField: "value",
    beforeOpen: undefined,
    beforeOpenLoadingText: "加载中…",
    markedValues: () => [],
    markLabel: "已确认",
    markType: "warning",
  }
);

const emit = defineEmits<{
  (e: "update:modelValue", value: string[] | string): void;
  /** 选中值变化后触发(已处理“全部”单例逻辑, 可直接用于查询) */
  (e: "change", value: string[] | string): void;
}>();

interface EnterpriseSelectOption {
  value: string;
  label: string;
}

/** 接口返回的全量选项(不参与过滤, 用于回显已选项) */
const allOptions = ref<EnterpriseSelectOption[]>([]);
/** 生效关键字(防抖后), 真正驱动列表过滤 */
const activeKeyword = ref("");
/** 上一次是否处于“全部”状态, 用于区分“点了全部”还是“点了企业” */
const prevHadAll = ref(true);
/** 关键字防抖定时器 */
let keywordTimer: ReturnType<typeof setTimeout> | null = null;

const isClearable = computed(() =>
  props.clearable === undefined ? props.multiple : props.clearable
);

/** 多选专属的透传属性(单选时不下发, 避免 Element Plus 收到无意义 prop) */
const multiProps = computed(() =>
  props.multiple
    ? {
        multiple: true,
        "collapse-tags": true,
        "collapse-tags-tooltip": true,
        "max-collapse-tags": props.maxCollapseTags,
        "tag-type": "primary",
      }
    : {}
);

/**
 * 受控值兜底
 * 多选空值统一视为“全部”(未开启“全部”时为 []); 单选空值为空串
 */
const innerValue = computed(() => {
  if (!props.multiple) return (props.modelValue as string) || "";
  const list = (props.modelValue as string[]) || [];
  if (list.length) return list;
  return props.showAll ? [ALL_ENTERPRISE] : [];
});

/** 关键字过滤后的选项(下拉实际渲染的列表) */
const filteredOptions = computed(() => {
  const kw = activeKeyword.value.trim().toLowerCase();
  if (!kw) return allOptions.value;
  return allOptions.value.filter((opt) => opt.label.toLowerCase().includes(kw));
});

// ==================== 状态标记(如「已确认」) ====================
/** 带标记的选项值集合(O(1) 查找, 列表每次重新渲染都会调 isMarked) */
const markedSet = computed(() => new Set(props.markedValues || []));
const isMarked = (value: string) => markedSet.value.has(value);

// ==================== 展开时的数据准备(loading) ====================
/** 准备中(等待 beforeOpen 返回): 下拉已展开, 但内容区显示 loading、不展示选项 */
const preparing = ref(false);
/** 准备任务的序号: 连续开关下拉时只让最后一次的结果结束 loading */
let prepareSeq = 0;
/**
 * 兜底等待上限
 * request 的 timeout 极长(见 src/utils/request.ts), 不能指望它超时,
 * 否则接口挂起时下拉会一直转圈; 超时后照常展示列表(最坏只是暂时没有标记)
 */
const BEFORE_OPEN_MAX_WAIT = 3000;

/**
 * 每次展开都重新准备一次(确认状态会随「确认 / 删除」变化, 不能只查首次)
 * 下拉**已经展开**, 这里只负责把 loading 打开/关掉;
 * 任何异常 / 超时都静默处理, 绝不阻断列表展示。
 */
const prepareBeforeOpen = () => {
  const seq = ++prepareSeq;
  preparing.value = true;
  const run = Promise.resolve()
    .then(() => props.beforeOpen?.())
    .catch(() => {});
  const timeout = new Promise<void>((resolve) => {
    setTimeout(resolve, BEFORE_OPEN_MAX_WAIT);
  });
  Promise.race([run, timeout]).then(() => {
    if (seq === prepareSeq) preparing.value = false;
  });
};

/**
 * 立即重置搜索状态
 * 必须清掉待触发的防抖: 否则“输入后立刻收起下拉”时, 定时器会在收起后才写入关键字
 */
const resetKeyword = () => {
  if (keywordTimer) {
    clearTimeout(keywordTimer);
    keywordTimer = null;
  }
  activeKeyword.value = "";
};

/**
 * el-select 自定义过滤
 * 传入 filter-method 后 el-select 不再自己做即时过滤, 改由 activeKeyword 驱动,
 * 因此输入过程中的多次调用被防抖成一次列表刷新; 清空时立即恢复全量
 */
const handleFilter = (kw: string) => {
  if (!kw) {
    resetKeyword();
    return;
  }
  if (keywordTimer) clearTimeout(keywordTimer);
  keywordTimer = setTimeout(() => {
    keywordTimer = null;
    activeKeyword.value = kw;
  }, 300);
};

/**
 * 下拉展开/收起
 * 收起: 清空搜索状态, 并结束未完成的 loading(下次展开会重新查);
 * 展开: 立即展示下拉, 由准备任务控制内容区的 loading
 */
const handleVisibleChange = (visible: boolean) => {
  if (!visible) {
    resetKeyword();
    prepareSeq += 1; // 让在途的准备任务失效, 避免收起后又被它改状态
    preparing.value = false;
    return;
  }
  if (!props.beforeOpen) return;
  prepareBeforeOpen();
};

/**
 * 变更处理
 * 单选直接透传; 多选先套用“全部”单例逻辑, 再向外同步最终值
 * (可能出现“选中的值被组件改写”的情况, 所以 update:modelValue 每次都要发)
 */
const handleChange = (vals: string[] | string) => {
  if (!props.multiple) {
    const value = (vals as string) || "";
    emit("update:modelValue", value);
    emit("change", value);
    return;
  }

  const list = (vals as string[]) || [];
  let next: string[];

  if (!props.showAll) {
    next = list;
  } else if (list.length === 0) {
    // 全部取消 → 回退“全部”
    next = [ALL_ENTERPRISE];
    prevHadAll.value = true;
  } else {
    const hadAll = list.includes(ALL_ENTERPRISE);
    if (hadAll && !prevHadAll.value) {
      // 新点了“全部” → 只保留全部
      next = [ALL_ENTERPRISE];
    } else if (hadAll && prevHadAll.value && list.length > 1) {
      // 原本是“全部”, 现在勾选了具体企业 → 移除“全部”
      next = list.filter((v) => v !== ALL_ENTERPRISE);
    } else {
      // 其余情况(纯企业增删/保持全部)直接接受
      next = list;
    }
    prevHadAll.value = next.includes(ALL_ENTERPRISE);
  }

  emit("update:modelValue", next);
  emit("change", next);
};

/** 读取企业列表(启动时已拉取并缓存, 通常不发请求) */
const initOptions = async () => {
  try {
    const list = await loadEnterprises();
    allOptions.value = (list || []).map((item) => ({
      value: toEnterpriseValue(item),
      label: toEnterpriseLabel(item),
    }));
  } catch {
    allOptions.value = [];
  }
};

onMounted(initOptions);
onBeforeUnmount(resetKeyword);

// 外部直接改写 v-model(如页面重置筛选)时, 同步“上一次是否全部”的状态
watch(
  () => props.modelValue,
  (val) => {
    if (!props.multiple) return;
    const list = (val as string[]) || [];
    prevHadAll.value = !list.length || list.includes(ALL_ENTERPRISE);
  }
);

defineExpose({ reload: initOptions });
</script>

<style lang="scss">
/*
 * 下拉浮层被 teleport 到 body, scoped 样式够不到, 因此用 popper-class + 全局样式
 * (popper-class 在本组件模板上, 类名专属, 不会影响其他 el-select)
 */
.enterprise-select-popper {
  /* 展开后、准备数据返回前的内容区 loading */
  .el-select-dropdown__loading {
    .enterprise-loading {
      display: flex;
      gap: 8px;
      align-items: center;
      justify-content: center;
      padding: 16px 0;
      font-size: 13px;
      color: var(--el-text-color-secondary);
    }

    .enterprise-loading__spinner {
      flex: none;
      width: 14px;
      height: 14px;
      border: 2px solid var(--el-border-color);
      border-top-color: var(--el-color-primary);
      border-radius: 50%;
      animation: enterprise-select-spin 0.8s linear infinite;
    }
  }

  .el-select-dropdown__item {
    /* 选项内容: 名称(超长省略) + 紧随其后的状态标记 */
    .enterprise-option {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .enterprise-option__label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .enterprise-option__mark {
      flex: none;
    }
  }
}

@keyframes enterprise-select-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
