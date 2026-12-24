import { computed, ref } from "vue";
import type { Ref } from "vue";
import type { VxeTableInstance } from "vxe-table";
import { ElLoading, ElMessage, ElMessageBox } from "element-plus";
import type { LoadingInstance } from "element-plus";
import {
  BATCH_DELETE_LIMIT,
  batchDeleteCommands,
  clearCommands,
  deleteCommand,
  previewClearCommands,
} from "@/api/command-management/command";
import type {
  CommandClearResult,
  CommandListRow,
  DeletableCommandType,
} from "@/api/command-management/command";
import { notifyRequestError } from "@/utils/requestNotify";

/** 行上取指令 ID(列表 keyField 为 id, 业务删除用 commandId) */
const rowCommandId = (row: CommandListRow): number | string =>
  (row.commandId ?? row.id) as number | string;

/** 千分位, 用于清库条数文案(百万级数据不带分隔符很难读) */
const formatCount = (value?: number | null) =>
  value === undefined || value === null ? "-" : Number(value).toLocaleString();

/** 已等待时长, 清库常到分钟级, 超过 60 秒改用「N 分 M 秒」避免读成一大串数字 */
const formatElapsed = (ms: number) => {
  const total = Math.floor(ms / 1000);
  if (total < 60) return `${total} 秒`;
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes} 分 ${seconds} 秒`;
};

/**
 * 指令列表的「单条删除 / 批量删除 / 全局清库」
 *
 * 五个指令页(流采 / 过滤 / 监测 / 免过滤网站 / 违法网站)共用:
 * 勾选上限 10 条、删除二次确认、清库双重确认。
 *
 * 清库是同步长耗时接口(百万级数据), 调用方需用返回的 {@link clearing}
 * 绑定「清 库」按钮的 loading, 实删期间另有全屏遮罩展示已等待时长。
 */
export function useCommandDelete(options: {
  /** 指令类型, 决定后端路径变量 */
  type: DeletableCommandType;
  tableRef: Ref<VxeTableInstance | undefined>;
  /** 指令中文名, 用于提示文案, 如「过滤指令」 */
  label: string;
  /** 删除成功后刷新列表 */
  refresh: () => unknown;
}) {
  const { type, tableRef, label, refresh } = options;

  /** 当前勾选数量(用于按钮态展示) */
  const selectedCount = ref(0);

  const getSelectedRows = (): CommandListRow[] =>
    (tableRef.value?.getCheckboxRecords?.() || []) as CommandListRow[];

  const clearSelection = () => {
    tableRef.value?.clearCheckboxRow?.();
    selectedCount.value = 0;
  };

  /**
   * 勾选变化: 超过 {@link BATCH_DELETE_LIMIT} 时回滚最后一次勾选并提示,
   * 让「最多 10 条」在上限处直接生效, 而不是等到点删除才报错。
   */
  const handleCheckboxChange = () => {
    const rows = getSelectedRows();
    if (rows.length > BATCH_DELETE_LIMIT) {
      const last = rows[rows.length - 1];
      tableRef.value?.setCheckboxRow?.(last, false);
      ElMessage.warning(
        `批量删除最多支持 ${BATCH_DELETE_LIMIT} 条，请分批操作`
      );
      selectedCount.value = getSelectedRows().length;
      return;
    }
    selectedCount.value = rows.length;
  };

  const handleSelectAll = () => {
    const rows = getSelectedRows();
    if (rows.length > BATCH_DELETE_LIMIT) {
      clearSelection();
      ElMessage.warning(
        `批量删除最多支持 ${BATCH_DELETE_LIMIT} 条，请手动勾选需要删除的数据`
      );
      return;
    }
    selectedCount.value = rows.length;
  };

  /** 单条删除 */
  const handleDeleteRow = async (row: CommandListRow) => {
    try {
      await ElMessageBox.confirm(
        `确认删除${label}「${rowCommandId(row)}」？删除后不可恢复。`,
        "删除确认",
        {
          confirmButtonText: "确 定",
          cancelButtonText: "取 消",
          type: "warning",
        }
      );
    } catch {
      return;
    }
    try {
      await deleteCommand(type, rowCommandId(row));
    } catch (error) {
      console.error(`[指令管理] 删除${label}失败`, error);
      notifyRequestError(error, `删除${label}失败`);
      return;
    }
    ElMessage.success("删除成功");
    clearSelection();
    await refresh();
  };

  /** 批量删除(单次最多 10 条) */
  const handleBatchDelete = async () => {
    const rows = getSelectedRows();
    if (!rows.length) {
      ElMessage.warning("请先勾选需要删除的数据");
      return;
    }
    if (rows.length > BATCH_DELETE_LIMIT) {
      ElMessage.warning(
        `批量删除最多支持 ${BATCH_DELETE_LIMIT} 条，请分批操作`
      );
      return;
    }
    try {
      await ElMessageBox.confirm(
        `确认删除已选中的 ${rows.length} 条${label}？删除后不可恢复。`,
        "批量删除确认",
        {
          confirmButtonText: "确 定",
          cancelButtonText: "取 消",
          type: "warning",
        }
      );
    } catch {
      return;
    }
    try {
      const result = await batchDeleteCommands(type, rows.map(rowCommandId));
      const failed = result?.failedCount ?? 0;
      const deleted = result?.deletedCount ?? rows.length - failed;
      if (failed > 0) {
        const detail =
          result?.items
            ?.filter((item) => item.success === false)
            .map((item) => `${item.commandId}：${item.message || "失败"}`)
            .join("\n") || "";
        console.warn(`[指令管理] 批量删除${label}部分失败`, result);
        ElMessage.warning({
          message: `成功 ${deleted} 条，失败 ${failed} 条${detail ? `\n${detail}` : ""}`,
          duration: 5000,
        });
      } else {
        ElMessage.success(`已删除 ${deleted} 条${label}`);
      }
    } catch (error) {
      console.error(`[指令管理] 批量删除${label}失败`, error);
      notifyRequestError(error, `批量删除${label}失败`);
      return;
    }
    clearSelection();
    await refresh();
  };

  /**
   * 清库流程进行中(预统计 → 双重确认 → 实删)
   *
   * 清库要删掉整类指令(百万级)并连带批次/回执, 后端耗时可到分钟级;
   * 期间按钮保持 loading 态, 避免重复点出多个并发清库请求。
   */
  const clearing = ref(false);

  /**
   * 发起实删并等待后端响应
   *
   * 接口是同步的: 后端删完才返回。等待期间挂全屏遮罩并每秒刷新已等待时长,
   * 让用户看到「还在跑」而不是以为页面卡死; 请求结束(成功/失败)立刻收遮罩。
   */
  const waitClearCommands = async (scope: string) => {
    const startedAt = Date.now();
    const mask: LoadingInstance = ElLoading.service({
      lock: true,
      text: `正在清空${label}数据（${scope}），请勿关闭或刷新页面…`,
      background: "rgba(0, 0, 0, 0.6)",
      customClass: "clear-loading-mask",
    });
    const timer = window.setInterval(() => {
      const elapsed = formatElapsed(Date.now() - startedAt);
      mask.setText(`正在清空${label}数据（${scope}），已等待 ${elapsed}…`);
    }, 1000);
    try {
      return await clearCommands(type);
    } finally {
      window.clearInterval(timer);
      mask.close();
    }
  };

  /** 全局清库: 先预统计 -> 两次确认(第二次需手输「清空」) -> 带 confirm 实删 */
  const handleClearAll = async () => {
    if (clearing.value) return;
    clearing.value = true;
    try {
      let preview: CommandClearResult = {};
      try {
        preview = (await previewClearCommands(type)) || {};
      } catch (error) {
        console.error(`[指令管理] 统计${label}待清库数据失败`, error);
        notifyRequestError(error, `统计${label}待清库数据失败`);
        return;
      }
      if (!preview.commandCount && !preview.batchCount) {
        ElMessage.info(`当前没有可清空的${label}数据`);
        return;
      }
      const scope = `指令 ${formatCount(preview.commandCount)} 条、批次 ${formatCount(
        preview.batchCount
      )} 条`;
      try {
        await ElMessageBox.confirm(
          `即将清空全部${label}数据（${scope}），清库后该类指令全部删除且不可恢复，是否继续？`,
          "清库确认",
          {
            confirmButtonText: "继续清库",
            cancelButtonText: "取 消",
            type: "warning",
          }
        );
        await ElMessageBox.prompt(
          `请输入「清空」两个字，确认清空全部${label}数据。`,
          "二次确认",
          {
            confirmButtonText: "确认清空",
            cancelButtonText: "取 消",
            type: "error",
            inputPlaceholder: "清空",
            inputValidator: (value: string) =>
              value === "清空" || "请输入「清空」两个字以完成确认",
          }
        );
      } catch {
        return;
      }
      let result: CommandClearResult = {};
      try {
        result = (await waitClearCommands(scope)) || {};
      } catch (error) {
        console.error(`[指令管理] 清空${label}失败`, error);
        notifyRequestError(error, `清空${label}失败`);
        // 同步长耗时接口超时/断流时后端可能已删完, 刷新一次让列表回到真实状态
        clearSelection();
        await refresh();
        return;
      }
      const removed = result.commandCount ?? preview.commandCount;
      ElMessage.success(
        removed === undefined
          ? "清库完成"
          : `清库完成，共删除 ${formatCount(removed)} 条${label}`
      );
      clearSelection();
      await refresh();
    } finally {
      clearing.value = false;
    }
  };

  /** 批量删除按钮是否禁用(勾选超限或为空时置灰部分操作) */
  const batchDeleteDisabled = computed(() => selectedCount.value === 0);

  return {
    selectedCount,
    batchDeleteDisabled,
    clearing,
    handleCheckboxChange,
    handleSelectAll,
    handleDeleteRow,
    handleBatchDelete,
    handleClearAll,
    clearSelection,
  };
}
