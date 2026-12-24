// 封装为可组合函数

export function useUUID() {
  const generate = () => {
    return crypto.randomUUID(); // 需要浏览器支持
  };

  return { generate };
}
