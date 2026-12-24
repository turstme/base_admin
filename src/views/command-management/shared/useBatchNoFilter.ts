import { computed, ref, watch } from "vue";
import { useRoute } from "vue-router";
import type { PresetCondition } from "@/components/SearchPlus/index.vue";

const normalizeBatchNo = (value: unknown): string =>
  typeof value === "string" ? value.trim() : "";

/**
 * 「批量导入任务管理」指令数量下钻
 *
 * 路由上带 `batchNo` 进入指令页时, 把批次号作为一条**可见**的高级检索条件
 * 交给 SearchPlus(`presetConditions`): 用户能在检索区看到当前过滤口径,
 * 也能像普通条件一样删掉, 不需要额外的「批次过滤」提示条。
 */
export function useBatchNoFilter(onBatchNoChange: () => void) {
  const route = useRoute();
  const presetBatchNo = ref(normalizeBatchNo(route.query.batchNo));

  watch(
    () => route.query.batchNo,
    (value) => {
      const next = normalizeBatchNo(value);
      if (next === presetBatchNo.value) return;
      presetBatchNo.value = next;
      onBatchNoChange();
    }
  );

  /** 交给 SearchPlus 的预置条件 */
  const presetConditions = computed<PresetCondition[]>(() =>
    presetBatchNo.value
      ? [{ field: "batchNo", operator: "EQ", value: presetBatchNo.value }]
      : []
  );

  return { presetConditions };
}
