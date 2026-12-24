// // 密码字符类型Map
// const passwordRuleTypes = {
//   1: {
//     label: "大写字母",
//     regex: /[A-Z]/,
//   },
//   2: {
//     label: "小写字母",
//     regex: /[a-z]/,
//   },
//   3: {
//     label: "数字",
//     regex: /[0-9]/,
//   },
//   4: {
//     label: "特殊符号",
//     regex: /[!@#$%^&*]/,
//   },
// };

// 密码字符类型校验validator
// var generateValidator = (configValue, userName) => {
//   const configTypes = configValue?.split(",") || [];
//   let pattern = "^";
//   configTypes.forEach((type) => {
//     pattern += `(?=.*${passwordRuleTypes[type].regex.source})`;
//   });
//   pattern += `[${configTypes.map((type) => passwordRuleTypes[type].regex.source.slice(1, -1)).join("")}]+$`;
//   const regex = new RegExp(pattern);
//   return (rule, value, callback) => {
//     if (!regex.test(value)) {
//       const labels = configTypes.map((type) => {
//         return passwordRuleTypes[type].label;
//       });
//       callback(new Error(`密码需由${labels.join("、")}组成`));
//     } else if (/(.)\1{1,}/.test(value)) {
//       // 密码不能包含连续字符
//       callback(new Error("密码不能包含连续字符"));
//     } else if (userName && value.includes(userName)) {
//       // 密码不能包含用户名
//       callback(new Error("密码不能包含用户名"));
//     } else {
//       callback();
//     }
//   };
// };

// 这是一个自定义 Hook：usePasswordHook
// 作用：根据外部传入的配置项动态生成密码输入框的校验规则
// 参数：
//   - userName（可选）—— 用于“密码不能包含用户名”这一项校验
//   - passType（可选）—— 对应原 sys.security.pass.type 的值，例："1,2,3"
//   - passLength（可选）—— 对应原 sys.security.pass.length 的值，例："8"
// 返回：{ rules } —— 可直接绑定到 <el-form-item> 的 rules 属性
export const usePasswordHook = () => {
  // 只保留“必填”规则，其他校验全部去掉
  const rules = [{ required: true, message: "不能为空", trigger: "blur" }];
  return { rules };
};
