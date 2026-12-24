// src/shims-vue.d.ts

declare module "@vue/runtime-core" {
  interface ComponentCustomProperties {
    $shortcuts: any;
  }
}
