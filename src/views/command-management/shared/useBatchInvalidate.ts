import { ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  invalidateBatch,
  previewInvalidateBatch,
} from "@/api/command-management/command";
import type { BatchInvalidateResult } from "@/api/command-management/command";
import { getCommandTypeLabel } from "@/constant/command";
import { notifyRequestError } from "@/utils/requestNotify";

/** 千分位, 百万级条数不带分隔符很难读 */
const formatCount = (value?: number | null) =>
  value === undefined || value === null ? "-" : Number(value).toLocaleString();

/**
 * 批次失效: 预统计 -> 二次确认 -> 失效该批次全部指令 -> 刷新列表
 *
 * 「批量导入任务管理」页共用: 表头按钮手动输入批次号, 行内按钮直接用行上的批次号。
 * 后端按批次号在同一事务里删掉「指令主表 -> 关联回执 -> 批次台账」,
 * 因此调用后该批次的指令会整批消失, 调用方需用返回的 {@link invalidating}
 * 绑定按钮 loading, 避免重复提交。
 */
export function useBatchInvalidate(options: { refresh: () => unknown }) {
  const { refresh } = options;

  /** 批次失效请求进行中(按钮 loading) */
  const invalidating = ref(false);

  /** 预统计 + 二次确认 + 执行 + 刷新 */
  const runInvalidate = async (batchNo: string) => {
    if (invalidating.value) return;
    invalidating.value = true;
    try {
      // 预统计: 先让用户看到这一批会影响多少数据
      let preview: BatchInvalidateResult = {};
      try {
        preview = (await previewInvalidateBatch(batchNo)) || {};
      } catch (error) {
        console.error(`[指令管理] 统计批次「${batchNo}」待失效数据失败`, error);
        notifyRequestError(error, `统计批次「${batchNo}」待失效数据失败`);
        return;
      }
      if (!preview.commandCount && !preview.ackCount && !preview.batchCount) {
        ElMessage.info(`批次「${batchNo}」没有可失效的数据`);
        await refresh();
        return;
      }
      const typeLabel = preview.cmdType
        ? `${getCommandTypeLabel(preview.cmdType)}指令`
        : "指令";
      const scope = `${typeLabel} ${formatCount(
        preview.commandCount
      )} 条、回执 ${formatCount(preview.ackCount)} 条、批次 ${formatCount(
        preview.batchCount
      )} 条`;
      try {
        await ElMessageBox.confirm(
          `确认失效批次「${batchNo}」？将同时失效该批次的${scope}，且不可恢复。`,
          "批次失效确认",
          {
            confirmButtonText: "确认失效",
            cancelButtonText: "取 消",
            type: "warning",
          }
        );
      } catch {
        return;
      }

      let result: BatchInvalidateResult = {};
      try {
        result = (await invalidateBatch(batchNo)) || {};
      } catch (error) {
        console.error(`[指令管理] 批次「${batchNo}」失效失败`, error);
        notifyRequestError(error, `批次「${batchNo}」失效失败`);
        // 长事务超时/断流时后端可能已执行完, 刷新一次让列表回到真实状态
        await refresh();
        return;
      }
      ElMessage.success(
        `批次「${batchNo}」失效完成，共失效 ${formatCount(
          result.commandCount ?? preview.commandCount
        )} 条`
      );
      await refresh();
    } finally {
      invalidating.value = false;
    }
  };

  /** 行内入口: 直接使用行上的批次号 */
  const invalidateByBatchNo = async (batchNo?: string | null) => {
    const value = String(batchNo ?? "").trim();
    if (!value) {
      ElMessage.warning("批次号缺失, 无法失效");
      return;
    }
    await runInvalidate(value);
  };

  /** 表头入口: 弹框输入批次号 */
  const handleInvalidateBatch = async () => {
    if (invalidating.value) return;
    let batchNo = "";
    try {
      const { value } = await ElMessageBox.prompt(
        "请输入需要失效的批次号（也可直接用行内「手动失效」按钮操作）。",
        "批次失效",
        {
          confirmButtonText: "下一步",
          cancelButtonText: "取 消",
          inputPlaceholder: "如 B20261111103012001",
          inputValidator: (input: string) =>
            input && input.trim() ? true : "请输入批次号",
        }
      );
      batchNo = String(value ?? "").trim();
    } catch {
      return;
    }
    await runInvalidate(batchNo);
  };

  return { invalidating, invalidateByBatchNo, handleInvalidateBatch };
}
