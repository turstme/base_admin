import { store } from "@/store";
// TODO: lfm
// import DictionaryAPI, { type DictVO, type DictData } from "@/api/system/dict";

export const useFileStore = defineStore("file", () => {
  // 下载进度是瞬时状态，不需要持久化到 localStorage，
  // 否则下载中断/失败/刷新页面后残留的进度会在下次进入页面时继续弹全屏 loading
  const fileDownloadProgress = ref<string>("");

  const setFileDownloadProgress = (val: string) => {
    fileDownloadProgress.value = val;
  };

  // TODO: lfm
  // const loadDictionaries = async () => {
  //   const dictList = await DictionaryAPI.getList();
  //   dictList.forEach(setDictionary);
  // };
  //  TODO

  return {
    setFileDownloadProgress,
    fileDownloadProgress,
  };
});

export function useFileStoreHook() {
  return useFileStore(store);
}
