// src/stores/counter.ts
import { defineStore } from "pinia";
import { province } from "@/constant/constant";
import city_location from "@/assets/json/location/city_location.json";
export enum Region {
  CHINA = "china",
  WORLD = "world",
  PROVINCE = "province",
}

const CONFIG_FORM_KEY = "configForm";

export const useMapStore = defineStore("map", {
  state: () => ({
    // 路由切换状态
    routerChage: true,
    // 区域: 全国： china，世界： world，省份： province
    region: Region.WORLD as string,
    // 公司
    company: "比亚迪",
    // 省份
    province: "北京",
    // 所有省份信息
    provinceOpt: Object.keys(province).map((key) => ({
      label: key,
      value: key,
    })),

    datetime: {
      time: "",
      timerange: [],
    },
  }),
  actions: {
    setRegion(newRegion: any) {
      this.region = newRegion;
    },

    getCitysInProvince(province: any) {
      return Object.keys(city_location)
        .filter((item) => item.includes(province) && item.includes("-"))
        .map((item) => item.split("-")[1]);
    },
  },

  //  persist:true
});
