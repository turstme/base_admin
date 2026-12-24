// 高级搜索功能

// 字段间关系
export const relationMap = [
  {
    label: "AND",
    value: "AND",
    bgColor: "#d4e3fd",
    color: "#3775f6",
    borderColor: "#a7cafa",
  },
  {
    label: "OR",
    value: "OR",
    bgColor: "#fbefd3",
    color: "#eeae3a",
    borderColor: "#f2c364",
  },
  {
    label: "NOT",
    value: "NOT",
    bgColor: "#f9dcdd",
    color: "#ec5a55",
    borderColor: "#f2afaa",
  },
];

// 操作类型 分组
export const operator = {
  input: [
    {
      label: "包含",
      value: "LIKE",
      color: "",
    },
    {
      label: "不包含",
      value: "NOT_LIKE",
      color: "",
    },
    {
      label: "等于",
      value: "EQ",
      color: "",
    },
    {
      label: "不等于",
      value: "NEQ",
      color: "",
    },

    {
      label: "空",
      value: "IS_NULL",
      color: "",
    },
    {
      label: "非空",
      value: "IS_NOT_NULL",
      color: "",
    },
  ],
  number: [
    {
      label: "等于",
      value: "EQ",
      color: "",
    },
    {
      label: "不等于",
      value: "NEQ",
      color: "",
    },
    {
      label: "大于",
      value: "GT",
      color: "",
    },
    {
      label: "小于",
      value: "LT",
      color: "",
    },
    {
      label: "大于等于",
      value: "GE",
      color: "",
    },
    {
      label: "小于等于",
      value: "LE",
      color: "",
    },
    {
      label: "空",
      value: "IS_NULL",
      color: "",
    },
    {
      label: "非空",
      value: "IS_NOT_NULL",
      color: "",
    },
  ],
  time: [
    {
      label: "等于",
      value: "EQ",
      color: "",
    },
    {
      label: "不等于",
      value: "NEQ",
      color: "",
    },
    {
      label: "大于",
      value: "GT",
      color: "",
    },
    {
      label: "小于",
      value: "LT",
      color: "",
    },
    {
      label: "大于等于",
      value: "GE",
      color: "",
    },
    {
      label: "小于等于",
      value: "LE",
      color: "",
    },
    {
      label: "空",
      value: "IS_NULL",
      color: "",
    },
    {
      label: "非空",
      value: "IS_NOT_NULL",
      color: "",
    },
  ],
  select: [
    {
      label: "等于",
      value: "EQ",
      color: "",
    },
    {
      label: "不等于",
      value: "NEQ",
      color: "",
    },
    {
      label: "包含",
      value: "IN",
      color: "",
    },
    {
      label: "不包含",
      value: "NOT_IN",
      color: "",
    },
    {
      label: "空",
      value: "IS_NULL",
      color: "",
    },
    {
      label: "非空",
      value: "IS_NOT_NULL",
      color: "",
    },
  ],

  //  多选  逗号分割 快废弃
  CK_CONTAIN_SEPARATE: [
    {
      label: "包含",
      value: "CK_CONTAIN_SEPARATE",
      color: "",
    },
  ],
  //  多选  逗号分割 选择
  CONTAIN_SEPARATE: [
    {
      label: "包含",
      value: "CONTAIN_SEPARATE",
      color: "",
    },
  ],

  //  多选  逗号分割 输入
  CONTAIN_SEPARATE_INPUT: [
    {
      label: "包含",
      value: "CONTAIN_SEPARATE",
      color: "",
    },
  ],
};
