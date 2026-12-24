<template>
  <span class="cmd-status-cell">
    <span v-if="!items.length" class="cmd-status-cell__empty">-</span>

    <!-- 单一状态且无设备明细/失败原因: 直接展示 -->
    <span
      v-else-if="grouped.length === 1 && !hasDevice && !hasReason"
      class="cmd-status-cell__line"
    >
      <Tag
        :label="grouped[0]!.text"
        :type="getCmdStatusTag(grouped[0]!.code)"
        size="small"
      />
    </span>

    <!-- 多状态/多设备: 单行摘要, 悬浮查看逐台明细 -->
    <el-popover
      v-else
      placement="right-start"
      :fallback-placements="['left-start', 'bottom-start', 'top-start']"
      trigger="hover"
      :width="360"
      :show-after="150"
      popper-class="cmd-status-popover"
    >
      <template #reference>
        <span class="cmd-status-cell__line is-popover">
          <Tag
            v-for="group in visibleGroups"
            :key="group.code"
            :label="group.text"
            :type="getCmdStatusTag(group.code)"
            size="small"
          />
          <span v-if="restCount" class="cmd-status-cell__more">
            +{{ restCount }}
          </span>
        </span>
      </template>
      <div class="cmd-status-pop">
        <div class="cmd-status-pop__title">
          {{ hasDevice ? "设备指令状态" : "指令状态" }}（共
          {{ hasDevice ? deviceCount : items.length }}
          {{ hasDevice ? "台" : "项" }}）
        </div>
        <div class="cmd-status-pop__head" :class="{ 'is-device': hasDevice }">
          <span v-if="hasDevice">设备 IP</span>
          <span>指令状态</span>
        </div>
        <div class="cmd-status-pop__body">
          <div
            v-for="(item, index) in rows"
            :key="`${item.deviceIp}-${item.code}-${index}`"
            class="cmd-status-pop__item"
          >
            <div
              class="cmd-status-pop__row"
              :class="{ 'is-device': hasDevice }"
            >
              <el-tooltip
                v-if="hasDevice"
                :content="item.deviceIp"
                placement="top"
              >
                <span class="cmd-status-pop__ip">
                  {{ item.deviceIp || "-" }}
                </span>
              </el-tooltip>
              <span>
                <Tag
                  :label="item.label"
                  :type="getCmdStatusTag(item.code)"
                  size="small"
                />
              </span>
            </div>
            <div v-if="item.failReason" class="cmd-status-pop__reason">
              <span class="cmd-status-pop__reason-label">失败原因</span>
              <span class="cmd-status-pop__reason-text">
                {{ item.failReason }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </el-popover>
  </span>
</template>

<script setup lang="ts">
import Tag from "@/components/Tag/index.vue";
import {
  getCmdStatusTag,
  parseCmdStatus,
} from "@/api/command-management/command";

/**
 * 指令状态单元格
 *
 * 后端 cmdStatus 有两种形态:
 *   1. 纯状态码 `"2"`
 *   2. 按设备回传 `"192.0.2.10=2"`(`=` 前是设备 IP, 不同 IP 状态可能不同),
 *      多台设备用逗号分隔, 如 `"192.0.2.10=2,192.0.2.11=3"`
 * 因此不能直接把原串丢给 EnumTag, 需要按设备拆开展示。
 *
 * 展示策略: 单元格内始终单行(保证行高一致, 不被多行标签撑高)。按状态码聚合,
 * 同状态合并计数(如「生效中 ×3」), 最多并排 2 个状态, 其余以「+N」收敛;
 * 逐台设备的 IP 与状态通过悬浮层查看。
 */
const props = defineProps({
  /** 后端原始 cmdStatus 值 */
  value: {
    type: [String, Number],
    default: "",
  },
  /** 逐设备明细(IP/状态/失败原因), 用于悬浮层展示失败原因 */
  devices: {
    type: Array as PropType<CmdStatusDeviceHint[]>,
    default: () => [],
  },
  /** 行级失败原因(无逐设备明细时兜底) */
  failReason: {
    type: String,
    default: "",
  },
});

interface CmdStatusDeviceHint {
  ip?: string;
  code?: string;
  status?: string;
  statusText?: string;
  failReason?: string;
}

interface ParsedCmdStatus {
  deviceIp?: string;
  code: string;
  label: string;
}

interface PopoverItem extends ParsedCmdStatus {
  failReason: string;
}

const items = computed<ParsedCmdStatus[]>(
  () =>
    parseCmdStatus(
      props.value === undefined || props.value === null
        ? ""
        : String(props.value)
    ) as ParsedCmdStatus[]
);

/** 是否带设备 IP 维度 */
const hasDevice = computed(() =>
  (items.value as ParsedCmdStatus[]).some((item) => !!item.deviceIp)
);

/** 设备台数(按 IP 去重), 用于悬浮层标题 */
const deviceCount = computed(() => {
  const ips = new Set<string>();
  items.value.forEach((item: ParsedCmdStatus) => {
    if (item.deviceIp) ips.add(item.deviceIp);
  });
  return ips.size;
});

/** 取某条状态对应的失败原因: 优先匹配逐设备明细, 再用行级原因兜底 */
function reasonOf(item: ParsedCmdStatus): string {
  const list = (props.devices || []) as CmdStatusDeviceHint[];
  if (list.length) {
    const hit = item.deviceIp
      ? list.find((d) => d.ip && d.ip === item.deviceIp)
      : list.length === 1
        ? list[0]
        : undefined;
    const reason = String(hit?.failReason || "").trim();
    if (reason) return reason;
  }
  const raw = String(props.failReason || "").trim();
  if (!raw) return "";
  if (items.value.length <= 1) return raw;
  // 形如 `EU-01：原因；EU-02：原因` 的串, 按设备 IP 匹配分条原因
  if (item.deviceIp) {
    const parts = raw
      .split(/[；;\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const hit = parts.find(
      (p) =>
        p.startsWith(`${item.deviceIp}：`) || p.startsWith(`${item.deviceIp}:`)
    );
    if (hit) return hit.replace(/^[^：:]+[：:]\s*/, "").trim();
  }
  return "";
}

/** 逐台/逐条状态 + 失败原因(悬浮层用) */
const rows = computed<PopoverItem[]>(() =>
  items.value.map((item) => ({ ...item, failReason: reasonOf(item) }))
);

/** 是否存在失败原因: 有原因时即使单状态也要用悬浮层展示 */
const hasReason = computed(() => rows.value.some((r) => !!r.failReason));

interface StatusGroup {
  code: string;
  label: string;
  /** 带计数的展示文案, 如 `生效中 ×3` */
  text: string;
  count: number;
}

/** 越靠前越需要关注: 下发失败 > 待下发 > 已失效 > 生效中 */
const STATUS_PRIORITY: Record<string, number> = {
  "3": 0,
  "1": 1,
  "4": 2,
  "2": 3,
};

/** 按状态码聚合, 并按关注度排序, 让异常状态优先露出 */
const grouped = computed<StatusGroup[]>(() => {
  const bucket = new Map<string, StatusGroup>();
  items.value.forEach((item: ParsedCmdStatus) => {
    const exist = bucket.get(item.code);
    if (exist) {
      exist.count += 1;
      exist.text = `${exist.label} ×${exist.count}`;
      return;
    }
    bucket.set(item.code, {
      code: item.code,
      label: item.label,
      text: item.label,
      count: 1,
    });
  });
  return [...bucket.values()].sort(
    (a, b) => (STATUS_PRIORITY[a.code] ?? 99) - (STATUS_PRIORITY[b.code] ?? 99)
  );
});

/**
 * 单元格内最多并排展示的状态个数: 最多 2 个, 其余收敛成「+N」,
 * 保证单行不换行、不被裁切(列宽 200 时 2 个标签 + 角标仍有余量)
 */
const MAX_VISIBLE = 2;

const visibleGroups = computed(() => grouped.value.slice(0, MAX_VISIBLE));

/** 被「+N」收敛的状态种数 */
const restCount = computed(
  () => grouped.value.length - visibleGroups.value.length
);
</script>

<style scoped lang="scss">
.cmd-status-cell {
  display: block;
  max-width: 100%;

  &__empty {
    color: var(--el-text-color-placeholder);
  }

  /* 用 inline-flex 而非 flex: 块级 flex 会撑满单元格使 text-align 失效,
     与带悬浮的 inline-flex 形态左右对齐不一致 */
  &__line {
    display: inline-flex;
    gap: 10px;
    align-items: center;
    max-width: 100%;
    height: 24px;
    overflow: hidden;
    white-space: nowrap;
  }

  /* 带悬浮明细的行: 收窄到文字宽度并加下划虚线 + 手型光标, 与其它静态单元格区分 */
  &__line.is-popover {
    height: auto;
    padding-bottom: 2px;
    cursor: pointer;
    border-bottom: 1px dashed var(--el-text-color-placeholder);
    transition: border-color 0.2s;

    &:hover {
      border-bottom-color: var(--el-color-primary);
      border-bottom-style: solid;
    }
  }

  &__more {
    flex: none;
    height: auto;
    padding: 0;
    font-size: inherit;
    font-weight: inherit;
    line-height: inherit;
    color: inherit;
    background: transparent;
    opacity: 0.55;
    transition: opacity 0.2s;
  }

  &__line.is-popover:hover &__more {
    color: var(--el-color-primary);
    opacity: 1;
  }
}
</style>

<style lang="scss">
/* el-popover 挂在 body 上, 不能用 scoped */
.cmd-status-popover.el-popover.el-popper {
  padding: 0;
}

.cmd-status-popover {
  .cmd-status-pop__title {
    padding: 10px 14px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .cmd-status-pop__head,
  .cmd-status-pop__row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    align-items: center;
    padding: 7px 14px;
    font-size: 13px;

    &.is-device {
      grid-template-columns: 1fr 96px;
    }
  }

  .cmd-status-pop__head {
    font-weight: 600;
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color-lighter);
  }

  .cmd-status-pop__body {
    max-height: 260px;
    overflow-y: auto;
  }

  .cmd-status-pop__item + .cmd-status-pop__item {
    border-top: 1px dashed var(--el-border-color-lighter);
  }

  .cmd-status-pop__reason {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    padding: 0 14px 8px;
    font-size: 12px;
    line-height: 1.5;
    word-break: break-all;
  }

  .cmd-status-pop__reason-label {
    flex: none;
    color: var(--el-text-color-secondary);
  }

  .cmd-status-pop__reason-text {
    color: var(--el-color-danger);
  }

  .cmd-status-pop__ip {
    overflow: hidden;
    font-family: var(--el-font-family-mono, monospace);
    color: var(--el-text-color-regular);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
