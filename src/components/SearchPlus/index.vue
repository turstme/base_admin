<template>
  <div class="input-with-popover">
    <el-popover
      ref="popoverRef"
      v-model:visible="popoverVisible"
      placement="bottom"
      :width="inputWidth"
      :fallback-placements="['bottom']"
      trigger="click"
      :teleported="false"
      @show="handlePopoverOpened"
      @hide="handlePopoverClosed"
    >
      <template #reference>
        <div ref="tagContainerRef" class="tag-container" @click="focusInput">
          <el-tag
            v-for="(tag, index) in conditions"
            :key="index"
            size="large"
            :color="
              props.relation.find(
                (item: any) => item.value === tag.logicRelation
              )?.bgColor
            "
            closable
            :style="{
              margin: '5px 5px',
              border: '1px solid',
              borderColor: props.relation.find(
                (item: any) => item.value === tag.logicRelation
              )?.color,
            }"
            @close="removeTag(index, tag)"
            @click.stop="() => {}"
          >
            <!-- relation -->
            <el-dropdown placement="top-start">
              <div
                :style="{
                  padding: '3px 4px',
                  color: '#fff',
                }"
              >
                <span
                  class="el-dropdown-link"
                  :style="{
                    color: props.relation.find(
                      (item: any) => item.value === tag.logicRelation
                    )?.color,
                  }"
                >
                  {{ tag.logicRelation }}
                  <el-icon class="el-icon--right"><arrow-down /></el-icon>
                </span>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="item in props.relation"
                    :key="item"
                    @click="tag.logicRelation = item.value"
                  >
                    <el-button
                      style="width: 100%"
                      :style="{
                        backgroundColor: item.color,
                        color: '#fff',
                        borderColor: item.color,
                      }"
                      size="small"
                    >
                      {{ item.label }}
                    </el-button>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <!-- field -->
            <span
              style="
                display: inline-flex;
                align-items: center;
                height: 26px;
                font-size: 14px;
                font-weight: 450;
                color: var(--text-color);
              "
            >
              {{ `${tag.name}：` }}
            </span>

            <!-- operator -->
            <el-dropdown placement="top-start">
              <div
                :style="{
                  padding: '4px 4px',
                  color: '#fff',
                }"
              >
                <el-link
                  :type="
                    operator[tag.componentType]?.find(
                      (operatorItem: any) => operatorItem.value === tag.operator
                    )?.color || 'primary'
                  "
                  size="small"
                  style=" font-size: 12px;cursor: pointer"
                >
                  {{
                    operator[tag.componentType]?.find(
                      (operatorItem: any) => operatorItem.value === tag.operator
                    )?.label
                  }}
                </el-link>
              </div>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                    v-for="item in operator[tag.componentType]"
                    :key="item"
                    @click="
                      () => {
                        const oldValue = tag.value;
                        tag.operator = item.value;
                        handleNotNullChange(tag);
                        handleTimeOperatorChange(tag, oldValue);
                      }
                    "
                  >
                    <el-link
                      type="primary"
                      size="small"
                      style=" width: 100%;font-size: 12px"
                    >
                      {{ item.label }}
                    </el-link>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>

            <!-- value -->
            <span>
              <el-input
                v-if="
                  tag.operator !== 'IS_NULL' &&
                  tag.operator !== 'IS_NOT_NULL' &&
                  (tag.componentType === 'input' ||
                    tag.componentType === 'number')
                "
                ref="inputRef"
                v-model="tag.value"
                clearable
                style="width: 20rem"
                :placeholder="`请输入${tag.name}`"
                @focus.stop
                @keydown="handleKeyDown"
              />

              <el-select
                v-if="
                  tag.operator !== 'IS_NULL' &&
                  tag.operator !== 'IS_NOT_NULL' &&
                  tag.componentType === 'select'
                "
                v-model="tag.value"
                class="val-box"
                :multiple="
                  !tag?.single &&
                  (tag.operator === 'IN' || tag.operator === 'NOT_IN')
                "
                clearable
                filterable
                collapse-tags
                collapse-tags-tooltip
                :placeholder="`请选择${tag.name}`"
                style="width: 20rem; white-space: nowrap"
                @keydown="handleKeyDown"
              >
                <el-option
                  v-for="item in tag.options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>

              <!-- 修改后的时间选择器 -->
              <el-date-picker
                v-if="
                  tag.operator !== 'IS_NULL' &&
                  tag.operator !== 'IS_NOT_NULL' &&
                  tag.componentType === 'time'
                "
                :model-value="getDisplayTime(tag)"
                type="datetime"
                placeholder="请选择时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                clearable
                filterable
                style="width: 15rem"
                @update:model-value="(val: any) => handleTimeChange(val, tag)"
              />

              <!-- 逗号分隔 -->
              <el-select
                v-if="
                  tag.operator !== 'IS_NULL' &&
                  tag.operator !== 'IS_NOT_NULL' &&
                  (tag.componentType === 'CK_CONTAIN_SEPARATE' ||
                    tag.componentType === 'CONTAIN_SEPARATE')
                "
                v-model="tag.value"
                :multiple="true"
                clearable
                filterable
                collapse-tags
                collapse-tags-tooltip
                :placeholder="`请选择${tag.name}`"
                class="val-box"
                style="width: 20rem; white-space: nowrap"
                @keydown="handleKeyDown"
              >
                <el-option
                  v-for="item in tag.options"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>

              <!-- 逗号分隔输入 -->
              <StringInputTag
                v-if="
                  tag.operator !== 'IS_NULL' &&
                  tag.operator !== 'IS_NOT_NULL' &&
                  (tag.componentType === 'CK_CONTAIN_SEPARATE' ||
                    tag.componentType === 'CONTAIN_SEPARATE_INPUT')
                "
                v-model="tag.value"
                :placeholder="`请输入${tag.name}，回车添加多个`"
                tag-type="success"
                tag-effect="light"
                collapse-tags
                collapse-tags-tooltip
                class="val-box"
                style="width: 20rem; white-space: nowrap"
                @keydown="handleKeyDown"
              />
            </span>
          </el-tag>
          <input
            ref="hiddenInput"
            v-model="inputValue"
            class="hidden-input"
            @input.stop="handleHiddenInput"
          />
        </div>
      </template>
      <div class="suggestion-list">
        <div
          style="
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 20px;
          "
        >
          <Title
            title="检索字段"
            :fontStyle="{ color: '#525ed1', fontWeight: 'bold' }"
          />
          <el-input
            ref="filterInputRef"
            v-model="filterInputVal"
            class="filter-input"
            placeholder="输入关键字进行过滤"
            :prefix-icon="Search"
            clearable
            @input="filterSuggestions"
          />
        </div>
        <el-tag
          v-for="(item, index) in filterTags"
          :key="index"
          style="margin: 4px 6px"
          :class="[
            'suggestion-item',
            isSelected(item) ? 'suggestion-item-selected' : 'no-selected',
          ]"
          @click="selectSuggestion(item)"
        >
          {{ `${item.name}` }}
        </el-tag>
        <div
          v-if="filterTags.length === 0"
          style="
            height: 24px;
            margin: 6px 0;
            color: #909399;
            text-align: center;
          "
        >
          暂无数据
        </div>
      </div>
    </el-popover>
    <el-button
      v-hasPerm="props.perm"
      size="default"
      class="btn-search"
      @click="handleSearch"
    >
      <span>查 询</span>
    </el-button>
    <el-button size="default" class="btn-reset" @click="handleReset">
      重置
    </el-button>
  </div>
</template>

<script setup lang="ts">
import { Search } from "@element-plus/icons-vue";
import { relationMap, operator } from "@/enums/SearchMap";
import Title from "@/components/TableTitle/Title.vue";
import StringInputTag from "./StringInputTag.vue";
import { ElMessage } from "element-plus";

/**
 * 外部预置条件
 *
 * 用于页面间下钻: 例如从「批量导入任务管理」点指令数量跳到指令页时,
 * 把批次号作为一条已填好值的检索条件直接落进高级检索标签区, 用户既能看到
 * 当前生效的过滤口径, 也能像普通条件一样删掉。
 */
export type PresetCondition = {
  field: string;
  value: string;
  operator?: string;
};

// 修改 Tag 类型定义，增加 formatType 字段
export type Tag = {
  logicRelation: string;
  field: string;
  name: string;
  operator: string;
  componentType: string;
  value: string;
  formatType?: "timestamp" | "string"; // 新增：时间格式化类型，默认 string
  options?: any[];
  single?: boolean;
};

const handleNotNullChange = (tag: Tag) => {
  tag.value = "";
  if (tag.operator === "IS_NOT_NULL") {
    tag.value = "null";
  }
  if (tag.operator === "IS_NULL") {
    tag.value = "is_NULL";
  }
};

// time 类型操作符切换：仅当切换前 value 为空时，根据操作符填充默认时间
// oldValue 为切换操作符前的原值；非空则恢复，避免重置用户已填的时间
const handleTimeOperatorChange = (tag: Tag, oldValue: string) => {
  if (tag.componentType !== "time") return;

  // IS_NULL / IS_NOT_NULL 不处理
  if (tag.operator === "IS_NULL" || tag.operator === "IS_NOT_NULL") return;

  // 原值非空：恢复，不重置
  if (oldValue) {
    tag.value = oldValue;
    return;
  }

  // 原值为空：根据操作符填充默认时间
  initTimeDefaultValue(tag);
};

// 初始化时间字段的默认值（当 value 为空时，根据 operator 填充默认时间并真正写入 tag.value）
const initTimeDefaultValue = (tag: Tag) => {
  if (tag.componentType !== "time") return;
  if (tag.operator === "IS_NULL" || tag.operator === "IS_NOT_NULL") return;
  if (tag.value) return;

  const defaultTime = getDefaultTimeByOperator(tag.operator);
  // 根据 formatType 决定存储格式
  if (tag.formatType === "timestamp") {
    const date = new Date(defaultTime);
    tag.value = String(Math.floor(date.getTime() / 1000)); // 秒级时间戳
  } else {
    tag.value = defaultTime;
  }
};

const props = defineProps({
  relation: {
    type: Array,
    default: () => relationMap,
  },

  tags: {
    type: Array<Tag>,
    default: () => [],
  },
  // 默认字段：传入 field 名称数组，初始自动添加到条件中
  defaultFields: {
    type: Array<String>,
    default: () => [],
  },
  /**
   * 预置条件: 带值的外部条件(页面下钻用), 会自动加到检索条件里;
   * 传入空数组时, 之前由这里预置且仍在生效的条件会被移除。
   */
  presetConditions: {
    type: Array<PresetCondition>,
    default: () => [],
  },
  perm: {
    type: Array<String>,
    default: () => [],
  },
});

const hiddenInput = ref<HTMLInputElement | null>(null);
const inputValue = ref("");
const popoverVisible = ref(false);
// 弹层实例: 用于主动重算位置(见 updatePopoverPosition)
const popoverRef = ref();
// 输入区容器: 作为弹层定位参照 + 尺寸监听目标
const tagContainerRef = ref<HTMLElement | null>(null);
// 输入区尺寸监听器(新增/删除检索项会改变高度)
let tagResizeObserver: ResizeObserver | null = null;

const handleKeyDown = (event: KeyboardEvent) => {
  // 空格会意外导致popover 弹出
  if (event.code === "Space") {
    event.preventDefault();
    event.stopPropagation();
  }
  // 其他按键（如删除键）允许默认行为
};

// 弹框宽度
const inputWidth = ref("86%");

/**
 * 重算弹层位置
 *
 * el-popover 只在展开那一刻算一次位置(Element Plus 的 popper 未开启 floating-ui 的
 * autoUpdate), 而新增/删除检索项会让 .tag-container 换行变高 —— 若不重算, 弹层会停在
 * 旧位置、被新加的标签盖住。这里在尺寸变化后主动调一次底层的 update。
 *
 * 取实例的路径: el-popover 只 expose 了 `popperRef`(ElPopper 实例) 和 `hide`,
 * 并没有 tooltip 那个 `updatePopper`; 再往下 `popperRef.popperInstanceRef` 才是
 * floating-ui 实例(带 update 方法)。逐级兜底, 避免 EP 内部结构变动后直接报错。
 */
const updatePopoverPosition = () => {
  // 等 DOM 尺寸落定后再算, 否则拿到的还是旧高度
  nextTick(() => {
    const popover = popoverRef.value;
    if (!popover) return;
    const instance = popover.popperRef?.popperInstanceRef;
    if (typeof instance?.update === "function") {
      instance.update();
    } else {
      popover.updatePopper?.();
    }
  });
};

// 计算输入框宽度（可根据需要调整逻辑）
const updateInputWidth = () => {
  if (hiddenInput.value) {
    // 计算 hiddenInput 的父容器宽度（更精确）
    const parentWidth = hiddenInput.value.parentElement?.clientWidth || 0;
    inputWidth.value = parentWidth - 20 + "px"; // 减去 padding/margin
  }
  // 宽度变了也要重算位置, 保持弹层贴在输入区下边框下面
  updatePopoverPosition();
};

// 初始化默认字段：从 tags 中匹配 defaultFields 并添加到条件中
const initDefaultFields = () => {
  if (props.defaultFields.length === 0) return;
  props.defaultFields.forEach((field) => {
    const matched = props.tags.find((item: Tag) => item.field === field);
    if (matched && !conditions.value.some((e) => e.field === matched.field)) {
      // 深拷贝，避免引用同一个对象
      const newTag = JSON.parse(JSON.stringify(matched));
      // 时间类型：添加时即填充默认时间到 value
      initTimeDefaultValue(newTag);
      conditions.value.push(newTag);
    }
  });
};

// 监听窗口变化
onMounted(() => {
  updateInputWidth(); // 初始化宽度
  initDefaultFields(); // 初始化默认字段
  applyPresetConditions(); // 页面下钻带来的预置条件
  window.addEventListener("resize", updateInputWidth);

  // 输入区高度变化(新增/删除检索项、标签换行、窗口缩放)时重算弹层位置
  if (tagContainerRef.value && typeof ResizeObserver !== "undefined") {
    tagResizeObserver = new ResizeObserver(updatePopoverPosition);
    tagResizeObserver.observe(tagContainerRef.value);
  }
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", updateInputWidth);
  tagResizeObserver?.disconnect();
  tagResizeObserver = null;
});

const conditions = ref<Tag[]>([]);

// 记录哪些字段是外部预置进来的, 预置项被撤掉时只清理这些, 不动用户手填的条件
const presetFields = ref<Set<string>>(new Set());

/**
 * 把 presetConditions 落成高级检索里的普通条件标签
 *
 * - 已存在同字段条件: 只覆盖取值, 不重复追加
 * - 外部撤掉某个预置项: 对应标签一并移除, 避免残留过滤口径
 */
const applyPresetConditions = () => {
  const preset = ((props.presetConditions || []) as PresetCondition[]).filter(
    (item) => item?.field && item?.value
  );
  const presetFieldSet = new Set(preset.map((item) => item.field));

  conditions.value = conditions.value.filter(
    (item) =>
      !presetFields.value.has(item.field) || presetFieldSet.has(item.field)
  );
  presetFields.value = presetFieldSet;

  preset.forEach((item) => {
    const existing = conditions.value.find((e) => e.field === item.field);
    if (existing) {
      existing.value = item.value;
      if (item.operator) existing.operator = item.operator;
      return;
    }
    const matched = props.tags.find((tag: Tag) => tag.field === item.field);
    if (!matched) return;
    // 深拷贝，避免引用同一个对象
    const newTag: Tag = JSON.parse(JSON.stringify(matched));
    newTag.value = item.value;
    if (item.operator) newTag.operator = item.operator;
    conditions.value.push(newTag);
  });
};

// 页面下钻时路由参数会变(同一页面换批次号), 需要跟着刷新预置条件
watch(
  () => props.presetConditions,
  () => applyPresetConditions(),
  { deep: true }
);

const focusInput = () => {
  hiddenInput.value?.focus();
};

const handleHiddenInput = () => {
  inputValue.value = "";
};

const removeTag = (index: number, tag: Tag) => {
  conditions.value.splice(index, 1);
  // 手工删掉预置条件后就不再算预置项, 之后外部再刷新也不会把它顶回来
  if (presetFields.value.has(tag.field)) {
    presetFields.value = new Set(
      [...presetFields.value].filter((field) => field !== tag.field)
    );
  }
  // props tags 中的value 清空
  const targetTag = props.tags.find((item: Tag) => item.field === tag.field);
  if (targetTag) {
    targetTag.value = "";
  }
};

const selectSuggestion = (item: Tag) => {
  const index = conditions.value.findIndex((e: Tag) => e.field === item.field);

  if (index === -1 || item.componentType === "time") {
    // 深拷贝，避免引用同一个对象
    const newTag = JSON.parse(JSON.stringify(item));
    // 时间类型：添加时即填充默认时间到 value
    initTimeDefaultValue(newTag);
    conditions.value.push(newTag);
  }
};

const isSelected = (item: Tag): boolean => {
  return conditions.value.some((e: Tag) => e.field === item.field);
};

// 检索
const filterInputVal = ref("");
const filterTags = ref<Tag[]>(props.tags);
const filterSuggestions = () => {
  filterTags.value = props.tags.filter((item: Tag) => {
    return item.name.includes(filterInputVal.value);
  });
};

// 打开弹框聚焦内层输入框
const filterInputRef = ref<HTMLInputElement>();
const handlePopoverOpened = () => {
  nextTick(() => {
    if (filterInputRef.value) {
      filterInputRef.value.focus();
    }
  });
};
const handlePopoverClosed = () => {
  filterInputVal.value = "";
  filterTags.value = props.tags;
};

// ============ 时间处理相关方法 ============

// 日期格式化工具函数
const formatDate = (date: Date, format: string): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hour = String(date.getHours()).padStart(2, "0");
  const minute = String(date.getMinutes()).padStart(2, "0");
  const second = String(date.getSeconds()).padStart(2, "0");

  return format
    .replace("YYYY", String(year))
    .replace("MM", month)
    .replace("DD", day)
    .replace("HH", hour)
    .replace("mm", minute)
    .replace("ss", second);
};

// 根据操作符获取默认的时间字符串
// 大于 / 大于等于：当天 00:00:00
// 小于 / 小于等于：当天 23:59:59
// 其他：当前时间
const getDefaultTimeByOperator = (operator: string): string => {
  const now = new Date();
  if (operator === "GT" || operator === "GE") {
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0
    );
    return formatDate(start, "YYYY-MM-DD HH:mm:ss");
  }
  if (operator === "LT" || operator === "LE") {
    const end = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59
    );
    return formatDate(end, "YYYY-MM-DD HH:mm:ss");
  }
  return formatDate(now, "YYYY-MM-DD HH:mm:ss");
};

// 获取显示的时间（将时间戳转为字符串显示）
const getDisplayTime = (tag: Tag): string => {
  // value 为空时返回空字符串：
  // 之前这里会根据操作符返回"当天边界时间"兜底显示，导致用户点 clear 清空后
  // 输入框仍显示一个时间、但 tag.value 实际为空，查询时报「XX 不能为空」。
  // 现在显示与 tag.value 保持一致，清空即真正清空。
  // （默认时间由 initTimeDefaultValue 在新增字段/重置时写入 value，不依赖这里兜底）
  if (!tag.value) return "";

  // 如果配置为时间戳格式，且当前值是数字字符串或数字，则转换显示
  if (tag.formatType === "timestamp") {
    const timestamp = Number(tag.value);
    if (!isNaN(timestamp) && timestamp > 0) {
      const date = new Date(timestamp * 1000); // 假设存储的是秒级时间戳
      return formatDate(date, "YYYY-MM-DD HH:mm:ss");
    }
  }

  // 默认返回原值（字符串格式）
  return tag.value;
};

// 时间变化处理（将字符串转为时间戳存储，如果需要）
const handleTimeChange = (dateStr: string, tag: Tag) => {
  if (!dateStr) {
    tag.value = "";
    return;
  }

  // 如果配置了 timestamp，则转换为秒级时间戳存储
  if (tag.formatType === "timestamp") {
    const date = new Date(dateStr);
    tag.value = String(Math.floor(date.getTime() / 1000)); // 秒级时间戳
  } else {
    // 默认保持字符串格式
    tag.value = dateStr;
  }
};

// ============ 新增：校验方法 ============

/**
 * 校验查询条件
 * 必填：当输入组件显示时（operator 不是 IS_NULL / IS_NOT_NULL）必须填写值
 * 数字类型：componentType === 'number' 时，值必须是有效数字
 * @returns boolean 校验是否通过
 */
const validateConditions = (): boolean => {
  for (const tag of conditions.value) {
    // 只有当输入组件显示时才校验必填（排除 IS_NULL / IS_NOT_NULL）
    if (tag.operator !== "IS_NULL" && tag.operator !== "IS_NOT_NULL") {
      // 校验必填：值不能为空、null、undefined 或空数组
      const isEmpty =
        tag.value === "" ||
        tag.value === null ||
        tag.value === undefined ||
        (Array.isArray(tag.value) && tag.value.length === 0);

      if (isEmpty) {
        ElMessage.error(`${tag.name} 不能为空`);
        return false;
      }

      // number 类型额外校验：必须为有效数字
      if (tag.componentType === "number") {
        const numValue = Number(tag.value);
        if (isNaN(numValue) || tag.value === "") {
          ElMessage.error(`${tag.name} 必须为数字`);
          return false;
        }
      }
    }
  }
  return true;
};

// ============ 查询提交 ============

const emit = defineEmits(["search", "reset"]);

const handleSearch = () => {
  // 先执行校验，不通过则阻止查询
  if (!validateConditions()) {
    return;
  }

  const _conditions = JSON.parse(JSON.stringify(conditions.value));
  _conditions.forEach((item: any) => {
    // 数组转字符串
    if (Array.isArray(item.value)) {
      item.value = item.value.join(",");
    }
    // time 类型且需要时间戳的，确保 value 是数字类型提交
    if (
      item.componentType === "time" &&
      item.formatType === "timestamp" &&
      item.value
    ) {
      item.value = Number(item.value);
    }
  });
  emit("search", _conditions);
};

const getConditions = () => {
  const _conditions = JSON.parse(JSON.stringify(conditions.value));
  _conditions.forEach((item: any) => {
    if (Array.isArray(item.value)) {
      item.value = item.value.join(",");
    }
    // time 类型且需要时间戳的，确保 value 是数字类型
    if (
      item.componentType === "time" &&
      item.formatType === "timestamp" &&
      item.value
    ) {
      item.value = Number(item.value);
    }
  });
  return _conditions;
};

// 重置查询
const handleReset = () => {
  popoverVisible.value = false;
  filterInputVal.value = "";
  filterTags.value = props.tags;
  conditions.value = [];
  // 重置视为用户主动放弃下钻上下文, 预置条件一并清掉
  presetFields.value = new Set();
  initDefaultFields(); // 重置后恢复默认字段
  emit("reset");
};

defineExpose({
  getConditions,
});
</script>

<style scoped lang="scss">
.filter-input {
  width: 30%;
  height: 40px;
  // 卡片阴影
  box-shadow: 0 0 10px rgb(62 120 245 / 10%);
}

:deep(.el-date-editor.el-input, .el-date-editor.el-input__wrapper) {
  height: 30px !important;
  border-radius: 0;
}

.val-box {
  :deep(.el-tag) {
    font-weight: 600;
    color: #56bdbe;
    background-color: #eaf8f9 !important;
    border: none;
  }
}

:deep(.el-tag__content) {
  display: flex;
  align-items: center;

  .el-input__wrapper {
    height: 30px;
    border-radius: 0;
  }

  .val-box {
    height: 30px !important;
    padding: 0 !important;
    border-radius: 0;

    .el-select__wrapper {
      height: 30px !important;
      min-height: 30px !important;
      border-radius: 0;
    }
  }
}

.el-dropdown-link {
  display: flex;
  align-items: center;
}

.el-tag .el-icon {
  color: #000 !important;
}

.el-tag {
  /* margin: 5px 8px 5px 4px !important; */
}

.el-select__tags-text {
  max-width: 10rem !important;
}

.input-with-popover {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: start;
}

.tag-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  width: 90%;
  min-height: 40px;
  padding: 0;
  cursor: text;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.hidden-input {
  flex: 1;
  min-width: 100px;
  padding: 4px;
  font-family: inherit;
  font-size: 14px;
  border: none;
  outline: none;
}

.suggestion-list {
  padding: 5px 0;
}

.suggestion-item {
  padding: 10px 20px !important;
  margin: 5px !important;
  cursor: pointer;
}

.suggestion-item-selected {
  color: #525ed1 !important;
  background-color: #ebedfa !important;
  border-color: #525ed1 !important;
}

.no-selected {
  color: #8b8baa !important;
  background-color: #f5f6fc !important;
  border: none;
}
</style>
