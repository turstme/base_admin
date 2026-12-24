import { store } from "@/store";
// TODO: lfm
// import DictionaryAPI, { type DictVO, type DictData } from "@/api/system/dict";

export const usePreviewStore = defineStore("preview", () => {
  // const tableList = useStorage<Array<any>>("tableList", []);
  const tableList = ref<Array<any>>([]);
  const checkCount = ref<number>(0);

  const setTableList = (val: any) => {
    tableList.value = val;
  };

  // 设置tableItem 相关属性值
  const setViewItem = (index: any, prop: string, val: any) => {
    tableList.value[index][prop] = val;
    console.log(tableList.value[index][prop]);
  };

  // 根据index 获取 item
  const getViewItem = (index: any) => {
    return tableList.value[index];
  };
  // 根据id 获取 item
  const getViewItemById = (id: any) => {
    return tableList.value.find((i: any) => i.id === id);
  };

  // 获取选中值
  const checkedIds = () => {
    console.log(
      "ids",
      tableList.value
        .filter((i: { checked: any }) => i.checked)
        .map((i: { id: any }) => i.id)
    );

    return tableList.value
      .filter((i: { checked: any }) => i.checked)
      .map((i: { id: any }) => i.id);
  };

  // 是否全选
  const isCheckAll = computed(() => {
    const unChecked = tableList.value.some((i: { checked: any }) => !i.checked);
    return !unChecked;
  });
  // 是否半选
  const indeterminate = computed(() => {
    checkCount.value = tableList.value.reduce(
      (pre: number, val: { checked: any }) => {
        if (val.checked) {
          pre++;
        }
        return pre;
      },
      0
    );
    if (checkCount.value === 0) return false;
    if (checkCount.value !== tableList.value.length) return true;
  });
  // 设置全选/全不选
  const setCheckAll = () => {
    // 若checkCount 不等于 tableList length  全选
    console.log(checkCount.value !== tableList.value.length);

    if (checkCount.value !== tableList.value.length) {
      tableList.value.forEach((element: { checked: boolean }) => {
        element.checked = true;
      });
      console.log();
    } else {
      tableList.value.forEach((element: { checked: boolean }) => {
        element.checked = false;
      });
    }
  };

  return {
    tableList,
    isCheckAll,
    indeterminate,
    setViewItem,
    checkedIds,
    setCheckAll,
    getViewItem,
    getViewItemById,
    setTableList,
  };
});

export function usePreviewHook() {
  return usePreviewStore(store);
}
