<template>
  <span class="enum-tag">
    <template v-if="showTag">
      <Tag
        v-for="(item, index) in parts"
        :key="`${item.code}-${index}`"
        :label="item.label"
        :type="getType(item.code)"
        size="small"
      />
    </template>
    <span v-else class="enum-tag__text">{{ parts[0]?.label }}</span>
  </span>
</template>

<script setup lang="ts">
import Tag from "@/components/Tag/index.vue";

/**
 * 枚举值展示组件
 *
 * 枚举项(代码表条目)少于 maxSize 时用封装好的 Tag 组件渲染成彩色标签,
 * 便于快速识别状态类字段; 枚举项过多时(如省份、应用层协议)退化为纯文本,
 * 避免一屏出现过多颜色影响阅读。
 */
const props = defineProps({
  /** 枚举代码(支持按 separator 传入多值) */
  code: {
    type: [String, Number],
    default: "",
  },
  /** 直接指定显示文案(优先于代码表翻译) */
  label: {
    type: String,
    default: "",
  },
  /** 代码表 */
  map: {
    type: Object as () => Record<string, string>,
    default: () => ({}),
  },
  /** 多值分隔符 */
  separator: {
    type: String,
    default: "|",
  },
  /** 枚举项少于该值时使用 tag 展示 */
  maxSize: {
    type: Number,
    default: 10,
  },
  /** 自定义配色：传入 code => Tag 的 type，用于状态类字段表达语义色 */
  typeOf: {
    type: Function as unknown as () => ((code: string) => string) | undefined,
    default: undefined,
  },
});

/** Tag 组件支持的配色, 按枚举在代码表中的顺序循环取用, 保证同一枚举值颜色稳定 */
const TONES = ["primary", "success", "warning", "danger", "info"] as const;

const mapKeys = computed(() => Object.keys(props.map || {}));

/** 枚举项少于 maxSize 才使用 tag 展示 */
const isTag = computed(
  () => mapKeys.value.length > 0 && mapKeys.value.length < props.maxSize
);

/** 无值时保持纯文本, 避免出现空标签 */
const showTag = computed(
  () =>
    isTag.value &&
    Boolean(String(props.code ?? "").trim() || String(props.label).trim())
);

const parts = computed(() => {
  const rawCode =
    props.code === null || props.code === undefined
      ? ""
      : String(props.code).trim();
  const rawLabel = props.label ? String(props.label) : "";

  if (!rawCode && !rawLabel) {
    return [{ code: "", label: "-" }];
  }

  if (rawLabel) {
    return [{ code: rawCode, label: rawLabel }];
  }

  const codes = props.separator ? rawCode.split(props.separator) : [rawCode];
  return codes
    .map((code) => code.trim())
    .filter((code) => code !== "")
    .map((code) => ({ code, label: props.map[code] ?? code }));
});

/** 按枚举在代码表中的位置选取 Tag 配色 */
function getType(code: string) {
  if (props.typeOf) {
    const type = props.typeOf(code);
    if ((TONES as readonly string[]).includes(type)) {
      return type as (typeof TONES)[number];
    }
  }
  const index = mapKeys.value.indexOf(code);
  return TONES[(index < 0 ? 0 : index) % TONES.length]!;
}
</script>

<style scoped lang="scss">
.enum-tag {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 4px;
  align-items: center;

  &__text {
    word-break: break-all;
  }
}
</style>
