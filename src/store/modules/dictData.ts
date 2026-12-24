export const dictList = [
  {
    name: "通知级别",
    dictCode: "notice_level",
    dictDataList: [
      {
        value: "L",
        label: "低",
        tagType: "info",
      },
      {
        value: "M",
        label: "中",
        tagType: "warning",
      },
      {
        value: "H",
        label: "高",
        tagType: "danger",
      },
    ],
  },
  {
    name: "通知类型",
    dictCode: "notice_type",
    dictDataList: [
      {
        value: "1",
        label: "系统升级",
        tagType: "success",
      },
      {
        value: "2",
        label: "系统维护",
        tagType: "primary",
      },
      {
        value: "3",
        label: "安全警告",
        tagType: "danger",
      },
      {
        value: "4",
        label: "假期通知",
        tagType: "success",
      },
      {
        value: "5",
        label: "公司新闻",
        tagType: "primary",
      },
      {
        value: "99",
        label: "其他",
        tagType: "info",
      },
    ],
  },
  {
    name: "性别",
    dictCode: "gender",
    dictDataList: [
      {
        value: "1",
        label: "男",
        tagType: "primary",
      },
      {
        value: "2",
        label: "女",
        tagType: "danger",
      },
      {
        value: "0",
        label: "保密",
        tagType: "info",
      },
    ],
  },
  // -----------------------自定义-------------------------------

  {
    name: "指令状态",
    dictCode: "commandStatus",
    dictDataList: [
      {
        value: "0",
        label: "未反馈",
        tagType: "warning",
      },
      {
        value: "1",
        label: "已反馈",
        tagType: "primary",
      },
      {
        value: "2",
        label: "指令异常",
        tagType: "danger",
      },
    ],
  },

  {
    name: "指令来源",
    dictCode: "commandSource",
    dictDataList: [
      {
        value: "100",
        label: "部基础设施",
        tagType: "primary",
      },
      {
        value: "101",
        label: "部信安",
        tagType: "primary",
      },
      {
        value: "102",
        label: "部网安",
        tagType: "primary",
      },
      {
        value: "103",
        label: "部数安",
        tagType: "primary",
      },
      {
        value: "104",
        label: "部FZ",
        tagType: "primary",
      },
      {
        value: "105",
        label: "部其他",
        tagType: "primary",
      },
      {
        value: "200",
        label: "省基础设施",
        tagType: "success",
      },
      {
        value: "201",
        label: "省信安",
        tagType: "success",
      },
      {
        value: "202",
        label: "省网安",
        tagType: "success",
      },
      {
        value: "203",
        label: "省数安",
        tagType: "success",
      },
      {
        value: "204",
        label: "省FZ",
        tagType: "success",
      },
      {
        value: "205",
        label: "省其他",
        tagType: "success",
      },
      {
        value: "300",
        label: "企业基础设施",
        tagType: "warning",
      },
      {
        value: "301",
        label: "企业信安",
        tagType: "warning",
      },
      {
        value: "302",
        label: "企业网安",
        tagType: "warning",
      },
      {
        value: "303",
        label: "企业数安",
        tagType: "warning",
      },

      {
        value: "304",
        label: "企业其他",
        tagType: "warning",
      },
      {
        value: "400",
        label: "集团基础设施",
        tagType: "danger",
      },
      {
        value: "401",
        label: "集团FZ",
        tagType: "danger",
      },
      {
        value: "402",
        label: "集团其他",
        tagType: "danger",
      },
      {
        value: "999",
        label: "其他来源",
        tagType: "info",
      },
    ],
  },

  {
    name: "指令类型",
    dictCode: "commandType",
    dictDataList: [
      {
        value: "0",
        label: "实时监测指令",
        tagType: "primary",
      },
      {
        value: "1",
        label: "历史数据监测指令",
        tagType: "info",
      },
    ],
  },

  {
    name: "网络资源爬取指令类型",
    dictCode: "netCommandType",
    dictDataList: [
      {
        value: "net",
        label: "网络资源爬取指令",
        tagType: "primary",
      },
      {
        value: "law",
        label: "重点违法违规任务监测指令",
        tagType: "warning",
      },
      {
        value: "0",
        label: "加密流量日志常态化爬取",
        tagType: "success",
      },
    ],
  },

  {
    name: "指令生效状态",
    dictCode: "commandEffectiveStatus",
    dictDataList: [
      {
        value: "0",
        label: "正常",
        tagType: "primary",
      },
      {
        value: "1",
        label: "失效",
        tagType: "info",
      },
    ],
  },
  {
    name: "名单类型",
    dictCode: "listType",
    dictDataList: [
      {
        value: "0",
        label: "爬取名单",
        tagType: "primary",
      },
      {
        value: "1",
        label: "免爬名单",
        tagType: "success",
      },
    ],
  },

  {
    name: "规则类型",
    dictCode: "ruleType",
    dictDataList: [
      {
        value: "10",
        label: "规则类型1",
        tagType: "primary",
      },
      {
        value: "11",
        label: "规则类型2",
        tagType: "warning",
      },
    ],
  },

  {
    name: "使用功能",
    dictCode: "useFunction",
    dictDataList: [
      {
        value: "21",
        label: "违法违规监测",
        tagType: "primary",
      },
      {
        value: "22",
        label: "违规跨境监测",
        tagType: "primary",
      },
      {
        value: "23",
        label: "生成式人工智能监测",
        tagType: "primary",
      },
      {
        value: "0",
        label: "所有功能",
        tagType: "success",
      },
    ],
  },

  {
    name: "需求来源",
    dictCode: "source",
    dictDataList: [
      {
        value: "2",
        label: "部侧下发",
        tagType: "primary",
      },
      {
        value: "1",
        label: "企业侧自主发现",
        tagType: "warning",
      },
    ],
  },

  {
    name: "审核结果",
    dictCode: "examineStatus",
    dictDataList: [
      {
        value: "0",
        label: "正常",
        tagType: "success",
      },
      {
        value: "1",
        label: "违规",
        tagType: "danger",
      },
    ],
  },

  {
    name: "风险等级",
    dictCode: "level",
    dictDataList: [
      {
        value: "HIGH",
        label: "高风险",
        tagType: "danger",
      },
      {
        value: "MIDDLE",
        label: "中风险",
        tagType: "warning",
      },
      {
        value: "LOW",
        label: "低风险",
        tagType: "primary",
      },
      {
        value: "NONE",
        label: "无风险",
        tagType: "success",
      },
    ],
  },

  {
    name: "识别结果",
    dictCode: "verifyStatus",
    dictDataList: [
      {
        value: "PASS",
        label: "正常",
        tagType: "success",
      },
      {
        value: "REVIEW",
        label: "疑似",
        tagType: "warning",
      },
      {
        value: "REJECT",
        label: "违规",
        tagType: "danger",
      },
      {
        value: "MATCHED",
        label: "匹配",
        tagType: "primary",
      },
      {
        value: "ERROR",
        label: "检测失败",
        tagType: "danger",
      },
    ],
  },

  {
    name: "审核状态",
    dictCode: "checkStatus",
    dictDataList: [
      {
        value: "0",
        label: "已审核",
        tagType: "info",
      },
      {
        value: "1",
        label: "待审核",
        tagType: "primary",
      },
    ],
  },

  {
    name: "运营商标识",
    dictCode: "operatorId",
    dictDataList: [
      {
        value: "10",
        label: "电信",
        tagType: "primary",
      },
      {
        value: "11",
        label: "移动",
        tagType: "primary",
      },
      {
        value: "12",
        label: "联通",
        tagType: "primary",
      },
      {
        value: "99",
        label: "其他",
        tagType: "primary",
      },
    ],
  },
  {
    name: "是否记录",
    dictCode: "isRecord",
    dictDataList: [
      {
        value: "0",
        label: "未记录",
        tagType: "info",
      },
      {
        value: "1",
        label: "已记录",
        tagType: "primary",
      },
    ],
  },
  {
    name: "是否上传",
    dictCode: "isUpload",
    dictDataList: [
      {
        value: "0",
        label: "未上传",
        tagType: "info",
      },
      {
        value: "1",
        label: "已上传",
        tagType: "primary",
      },
    ],
  },

  {
    name: "样本分类",
    dictCode: "sampleType",
    dictDataList: [
      {
        value: "0",
        label: "关键词",
        tagType: "warning",
      },
      {
        value: "1",
        label: "文件",
        tagType: "primary",
      },
    ],
  },

  // {
  //   name: "接入商类型",
  //   dictCode: "accessType",
  //   dictDataList: [
  //     {
  //       value: 10,
  //       label: "电信",
  //       tagType: "primary",
  //     },
  //     {
  //       value: 11,
  //       label: "移动",
  //       tagType: "primary",
  //     },
  //     {
  //       value: 12,
  //       label: "联通",
  //       tagType: "primary",
  //     },
  //     {
  //       value: 13,
  //       label: "其他",
  //       tagType: "primary",
  //     },
  //   ],
  // },
  {
    name: "是否进行深度爬取",
    dictCode: "isDeepCrawl",
    dictDataList: [
      {
        value: "0",
        label: "否",
        tagType: "info",
      },
      {
        value: "1",
        label: "是",
        tagType: "primary",
      },
    ],
  },

  {
    name: "爬取深度",
    dictCode: "depthLevel",
    dictDataList: [
      {
        value: "0",
        label: "不限制爬取深度",
        tagType: "info",
      },
      {
        value: "1",
        label: "只爬首页",
        tagType: "warning",
      },
      {
        value: "2",
        label: "爬取到二级",
        tagType: "primary",
      },
      {
        value: "3",
        label: "爬取到三级",
        tagType: "primary",
      },
      {
        value: "4",
        label: "爬取到四级",
        tagType: "primary",
      },
      {
        value: "5",
        label: "爬取到五级",
        tagType: "primary",
      },
    ],
  },
  {
    name: "爬取范围",
    dictCode: "crawlerRegion",
    dictDataList: [
      {
        value: "0",
        label: "企业侧系统覆盖的 URL 和域名(应包含有跳转行为的域名)",
        tagType: "primary",
      },
      {
        value: "1",
        label: "不限制网络爬取范围",
        tagType: "warning",
      },
    ],
  },

  {
    name: "审核后违规类型",
    dictCode: "examineViolate",
    dictDataList: [
      {
        value: "10",
        label: "审核后违规类型1",
        tagType: "primary",
      },
      {
        value: " 11",
        label: "审核后违规类型2w",
        tagType: "primary",
      },
    ],
  },

  // 文件
  {
    name: "文件来源",
    dictCode: "fileSource",
    dictDataList: [
      {
        value: "0",
        label: "网络爬取",
        tagType: "primary",
      },
      {
        value: "1",
        label: "流量还原",
        tagType: "success",
      },
    ],
  },
  {
    name: "文件类型",
    dictCode: "fileType",
    dictDataList: [
      {
        value: "0",
        label: "图片",
        tagType: "primary",
      },
      {
        value: "1",
        label: "音频",
        tagType: "success",
      },
      {
        value: "2",
        label: "视频",
        tagType: "warning",
      },
      {
        value: "3",
        label: "文本",
        tagType: "info",
      },
    ],
  },
  {
    name: "格式分类",
    dictCode: "fileClassify",
    dictDataList: [
      {
        value: "0",
        label: "图片",
        tagType: "primary",
      },
      {
        value: "1",
        label: "音频",
        tagType: "success",
      },
      {
        value: "2",
        label: "视频",
        tagType: "warning",
      },
      {
        value: "3",
        label: "文本",
        tagType: "info",
      },
    ],
  },

  {
    name: "上报分类",
    dictCode: "subType",
    dictDataList: [
      {
        value: "1",
        label: "部侧下发情报",
        tagType: "primary",
      },
      {
        value: "2",
        label: "本地新增发现情报",
        tagType: "warning",
      },
    ],
  },

  {
    name: "操作类型",
    dictCode: "operationType",
    dictDataList: [
      {
        value: "1",
        label: "上报",
        tagType: "primary",
      },
      {
        value: "2",
        label: "删除",
        tagType: "danger",
      },
    ],
  },
  {
    name: "指令操作类型",
    dictCode: "commandOpType",
    dictDataList: [
      {
        value: "0",
        label: "新增",
        tagType: "success",
      },
      {
        value: "1",
        label: "删除",
        tagType: "danger",
      },
    ],
  },

  {
    name: "日志上报-样本库操作类型",
    dictCode: "sampleStoreOpType",
    dictDataList: [
      {
        value: "0",
        label: "新增",
        tagType: "success",
      },
      {
        value: "1",
        label: "修改",
        tagType: "warning",
      },
      {
        value: "2",
        label: "删除",
        tagType: "danger",
      },
    ],
  },

  {
    name: "操作类型，0-增量下发；1-增量删除；2-全量下发(企业根据部侧下发全量情报按研判结果（黑、灰、白）更新替换)",
    dictCode: "issuanceOperationType",
    dictDataList: [
      {
        value: "0",
        label: "增量下发",
        tagType: "primary",
      },
      {
        value: "1",
        label: "增量删除",
        tagType: "danger",
      },
      {
        value: "2",
        label: "全量下发",
        tagType: "danger",
      },
    ],
  },

  {
    name: "指令是否对企业侧信安系统可读",
    dictCode: "visible",
    dictDataList: [
      {
        value: "0",
        label: "不可读",
        tagType: "danger",
      },
      {
        value: "1",
        label: "可读",
        tagType: "success",
      },
    ],
  },

  {
    name: "文件格式",
    dictCode: "fileFormat",
    dictDataList: [
      { value: "html", label: "html", tagType: "primary" },
      { value: "text", label: "text", tagType: "primary" },
      { value: "txt", label: "txt", tagType: "primary" },
      { value: "xml", label: "xml", tagType: "primary" },
      { value: "json", label: "json", tagType: "primary" },
      { value: "csv", label: "csv", tagType: "primary" },
      { value: "doc", label: "doc", tagType: "primary" },
      { value: "docx", label: "docx", tagType: "primary" },
      { value: "xls", label: "xls", tagType: "primary" },
      { value: "xlsx", label: "xlsx", tagType: "primary" },
      { value: "vsdx", label: "vsdx", tagType: "primary" },
      { value: "ppt", label: "ppt", tagType: "primary" },
      { value: "pptx", label: "pptx", tagType: "primary" },
      { value: "pdf", label: "pdf", tagType: "primary" },
      { value: "xlsb", label: "xlsb", tagType: "primary" },
      { value: "odt", label: "odt", tagType: "primary" },
      { value: "rtf", label: "rtf", tagType: "primary" },
      { value: "vsd", label: "vsd", tagType: "primary" },
      { value: "tar", label: "tar", tagType: "primary" },
      { value: "gz", label: "gz", tagType: "primary" },
      { value: "tar.gz", label: "tar.gz", tagType: "primary" }, // 注意：这里当作一个整体处理，因为它是一个常见的压缩格式
      { value: "zip", label: "zip", tagType: "primary" },
      { value: "7z", label: "7z", tagType: "primary" },
      { value: "rar", label: "rar", tagType: "primary" },
      { value: "bz2", label: "bz2", tagType: "primary" },
      { value: "jar", label: "jar", tagType: "primary" },
      { value: "war", label: "war", tagType: "primary" },
      { value: "arj", label: "arj", tagType: "primary" },
      { value: "lzh", label: "lzh", tagType: "primary" },
      { value: "xz", label: "xz", tagType: "primary" },
      { value: "jpeg", label: "jpeg", tagType: "primary" },
      { value: "jpg", label: "jpg", tagType: "primary" },
      { value: "png", label: "png", tagType: "primary" },
      { value: "GIF", label: "GIF", tagType: "primary" },
      { value: "tif", label: "tif", tagType: "primary" },
      { value: "tiff", label: "tiff", tagType: "primary" },
      { value: "webp", label: "webp", tagType: "primary" },
      { value: "wbmp", label: "wbmp", tagType: "primary" },
      { value: "bmp", label: "bmp", tagType: "primary" },
      { value: "fpx", label: "fpx", tagType: "primary" },
      { value: "xwd", label: "xwd", tagType: "primary" },
      { value: "pbm", label: "pbm", tagType: "primary" },
      { value: "pgm", label: "pgm", tagType: "primary" },
      { value: "heif", label: "heif", tagType: "primary" }, // 假设“heif”是一个独立的文件类型
      { value: "mp3", label: "mp3", tagType: "primary" },
      { value: "wav", label: "wav", tagType: "primary" },
      { value: "cda", label: "cda", tagType: "primary" },
      { value: "wma", label: "wma", tagType: "primary" },
      { value: "ogg", label: "ogg", tagType: "primary" },
      { value: "snd", label: "snd", tagType: "primary" },
      { value: "voc", label: "voc", tagType: "primary" },
      { value: "aiff", label: "aiff", tagType: "primary" },
      { value: "amr", label: "amr", tagType: "primary" }, // 注意：这里将“amr”与后面的视频类型分开，尽管它可能不是视频，但按照您的要求处理
      { value: "mp4", label: "mp4", tagType: "primary" },
      { value: "3gp", label: "3gp", tagType: "primary" },
      { value: "avi", label: "avi", tagType: "primary" },
      { value: "wmv", label: "wmv", tagType: "primary" },
      { value: "mpeg", label: "mpeg", tagType: "primary" },
      { value: "mpg", label: "mpg", tagType: "primary" }, // 注意：这里“mpg”被单独列出，尽管它与上面的“mpeg”相似，但按照您的要求处理
      { value: "mov", label: "mov", tagType: "primary" },
      { value: "flv", label: "flv", tagType: "primary" }, // 注意：这里“flv”被单独列出，尽管它在备注中与其他类型一起出现，但按照要求处理
      { value: "swf", label: "swf", tagType: "primary" },
      { value: "qsv", label: "qsv", tagType: "primary" },
      { value: "kux", label: "kux", tagType: "primary" },
      { value: "rm", label: "rm", tagType: "primary" },
      { value: "ram", label: "ram", tagType: "primary" },
      // 备注中的视频类型已经被上面单独列出，所以这里不再重复
    ],
  },

  {
    name: "文本格式",
    dictCode: "textFormat",
    dictDataList: [
      { value: "html", label: "html", tagType: "primary" },
      { value: "text", label: "text", tagType: "primary" },
      { value: "txt", label: "txt", tagType: "primary" },
      { value: "xml", label: "xml", tagType: "primary" },
      { value: "json", label: "json", tagType: "primary" },
      { value: "csv", label: "csv", tagType: "primary" },
    ],
  },

  {
    name: "视频格式",
    dictCode: "videoFormat",
    dictDataList: [
      { value: "mp4", label: "mp4", tagType: "primary" },
      { value: "3gp", label: "3gp", tagType: "primary" },
      { value: "avi", label: "avi", tagType: "primary" },
      { value: "wmv", label: "wmv", tagType: "primary" },
      { value: "mpeg", label: "mpeg", tagType: "primary" },
      { value: "mpg", label: "mpg", tagType: "primary" }, // 注意：这里“mpg”被单独列出，尽管它与上面的“mpeg”相似，但按照您的要求处理
      { value: "mov", label: "mov", tagType: "primary" },
      { value: "flv", label: "flv", tagType: "primary" }, // 注意：这里“flv”被单独列出，尽管它在备注中与其他类型一起出现，但按照要求处理
      { value: "swf", label: "swf", tagType: "primary" },
      { value: "qsv", label: "qsv", tagType: "primary" },
      { value: "kux", label: "kux", tagType: "primary" },
      { value: "rm", label: "rm", tagType: "primary" },
      { value: "ram", label: "ram", tagType: "primary" },
      { value: "flv", label: "flv", tagType: "primary" },
      { value: "mkv", label: "mkv", tagType: "primary" },
      { value: "rmvb", label: "rmvb", tagType: "primary" },
      { value: "ts", label: "ts", tagType: "primary" },
      { value: "gif", label: "gif", tagType: "primary" },
      { value: "m3u8", label: "m3u8", tagType: "primary" },
      { value: "mxf", label: "mxf", tagType: "primary" },
      { value: "gif", label: "gif", tagType: "primary" },
    ],
  },

  {
    name: "图片格式",
    dictCode: "imageFormat",
    dictDataList: [
      { value: "jpeg", label: "jpeg", tagType: "primary" },
      { value: "jpg", label: "jpg", tagType: "primary" },
      { value: "png", label: "png", tagType: "primary" },
      { value: "gif", label: "gif", tagType: "primary" },
      { value: "tif", label: "tif", tagType: "primary" },
      { value: "tiff", label: "tiff", tagType: "primary" },
      { value: "webp", label: "webp", tagType: "primary" },
      { value: "wbmp", label: "wbmp", tagType: "primary" },
      { value: "bmp", label: "bmp", tagType: "primary" },
      { value: "fpx", label: "fpx", tagType: "primary" },
      { value: "xwd", label: "xwd", tagType: "primary" },
      { value: "pbm", label: "pbm", tagType: "primary" },
      { value: "pgm", label: "pgm", tagType: "primary" },
      { value: "heif", label: "heif", tagType: "primary" }, // 假设“heif”是一个独立的文件类型
    ],
  },

  {
    name: "音频格式",
    dictCode: "audioFormat",
    dictDataList: [
      { value: "mp3", label: "mp3", tagType: "primary" },
      { value: "wav", label: "wav", tagType: "primary" },
      { value: "cda", label: "cda", tagType: "primary" },
      { value: "wma", label: "wma", tagType: "primary" },
      { value: "ogg", label: "ogg", tagType: "primary" },
      { value: "snd", label: "snd", tagType: "primary" },
      { value: "voc", label: "voc", tagType: "primary" },
      { value: "aiff", label: "aiff", tagType: "primary" },
      { value: "amr", label: "amr", tagType: "primary" }, // 注意：这里将“amr”与后面的视频类型分开，尽管它可能不是视频，但按照您的要求处理
      { value: "wmv", label: "wmv", tagType: "primary" }, // 注意：这里将“amr”与后面的视频类型分开，尽管它可能不是视频，但按照您的要求处理
      { value: "flv", label: "flv", tagType: "primary" }, // 注意：这里将“amr”与后面的视频类型分开，尽管它可能不是视频，但按照您的要求处理
      { value: "m4a", label: "m4a", tagType: "primary" }, // 注意：这里将“amr”与后面的视频类型分开，尽管它可能不是视频，但按照您的要求处理
    ],
  },

  {
    name: "VPN协议",
    dictCode: "vpnProtocol",
    dictDataList: [
      { value: "1", label: "PPTP", tagType: "warning" },
      { value: "2", label: "L2TP", tagType: "warning" },
      { value: "3", label: "OPENVPN", tagType: "warning" },
      { value: "4", label: "IPSEC", tagType: "warning" },
      { value: "5", label: "WIREGUARD", tagType: "warning" },
      { value: "6", label: "SHADOWSOCKS", tagType: "warning" },
      { value: "7", label: "SHADOWSOCKS_TLS", tagType: "warning" },
      { value: "8", label: "VMESS", tagType: "warning" },
      { value: "9", label: "VMESS_TLS", tagType: "warning" },
      { value: "10", label: "TROJAN_TLS", tagType: "warning" },
      { value: "11", label: "VLESS_TLS", tagType: "warning" },
      { value: "12", label: "SHADOWSOCKSR_TLS", tagType: "warning" },
      { value: "999", label: "其它", tagType: "warning" },
    ],
  },

  {
    name: "传输层协议",
    dictCode: "transportProtocol",
    dictDataList: [
      {
        value: "TCP",
        label: "TCP",
        tagType: "primary",
      },
      {
        value: "UDP",
        label: "UDP",
        tagType: "primary",
      },
      {
        value: "SCTP",
        label: "SCTP",
        tagType: "primary",
      },
      {
        value: "ICMP",
        label: "ICMP",
        tagType: "primary",
      },
      {
        value: "ARP",
        label: "ARP",
        tagType: "primary",
      },
    ],
  },
  {
    name: "应用层协议",
    dictCode: "applicationProtocol",
    dictDataList: [
      { value: "FTP", label: "FTP", tagType: "success" },
      { value: "SSH", label: "SSH", tagType: "success" },
      { value: "TELNET", label: "TELNET", tagType: "success" },
      { value: "SMTP", label: "SMTP", tagType: "success" },
      { value: "HTTP", label: "HTTP", tagType: "success" },
      { value: "POP3", label: "POP3", tagType: "success" },
      { value: "LDAP", label: "LDAP", tagType: "success" },
      { value: "HTTPS", label: "HTTPS", tagType: "success" },
      { value: "RDP", label: "RDP", tagType: "success" },
      { value: "DNS", label: "DNS", tagType: "success" },
      { value: "SNMP", label: "SNMP", tagType: "success" },
      { value: "SSDP", label: "SSDP", tagType: "success" },
      { value: "VNC", label: "VNC", tagType: "success" },
      { value: "MDNS", label: "MDNS", tagType: "success" },
      { value: "PPTP VPN", label: "PPTP VPN", tagType: "success" },
      { value: "L2TP VPN", label: "L2TP VPN", tagType: "success" },
      { value: "IPSEC VPN", label: "IPSEC VPN", tagType: "success" },
      { value: "ICMP", label: "ICMP", tagType: "success" },
      { value: "IMAP", label: "IMAP", tagType: "success" },
      { value: "DHCP", label: "DHCP", tagType: "success" },
      { value: "H.323", label: "H.323", tagType: "success" },
      { value: "SOCKS4", label: "SOCKS4", tagType: "success" },
      { value: "SOCKS5", label: "SOCKS5", tagType: "success" },
      { value: "RADIUS", label: "RADIUS", tagType: "success" },
      { value: "HTTP FLV", label: "HTTP FLV", tagType: "success" },
      { value: "NTP", label: "NTP", tagType: "success" },
      { value: "SNTP", label: "SNTP", tagType: "success" },
      { value: "TFTP", label: "TFTP", tagType: "success" },
      { value: "RTMP", label: "RTMP", tagType: "success" },
      { value: "SIP", label: "SIP", tagType: "success" },
      { value: "RTP", label: "RTP", tagType: "success" },
      { value: "RTCP", label: "RTCP", tagType: "success" },
      { value: "RTSP", label: "RTSP", tagType: "success" },
      { value: "XMPP", label: "XMPP", tagType: "success" },
      { value: "HLS", label: "HLS", tagType: "success" },
      { value: "HDS", label: "HDS", tagType: "success" },
      { value: "POP3S", label: "POP3S", tagType: "success" },
      { value: "SMTPS", label: "SMTPS", tagType: "success" },
      { value: "TLS", label: "TLS", tagType: "success" },
      { value: "JT/T808", label: "JT/T808", tagType: "success" },
      { value: "JT/T809", label: "JT/T809", tagType: "success" },
    ],
  },

  // others
  {
    name: "研判状态",
    dictCode: "judgeStatus",
    dictDataList: [
      {
        value: "0",
        label: "待研判",
        tagType: "primary",
      },
      {
        value: "1",
        label: "已研判",
        tagType: "info",
      },
    ],
  },
  {
    name: "上报状态",
    dictCode: "reportStatus",
    dictDataList: [
      {
        value: "1",
        label: "待上报",
        tagType: "primary",
      },
      {
        value: "0",
        label: "已上报",
        tagType: "info",
      },
    ],
  },

  {
    name: "情报来源",
    dictCode: "sourceType",
    dictDataList: [
      {
        value: "1",
        label: "部侧下发",
        tagType: "primary",
      },
      {
        value: "2",
        label: "企业侧自主发现",
        tagType: "warning",
      },
    ],
  },

  {
    name: "情报类型",
    dictCode: "intelligenceType",
    dictDataList: [
      {
        value: "1",
        label: "违规跨境通信售卖网站",
        tagType: "primary",
      },
      {
        value: "2",
        label: "违规跨境通信服务节点",
        tagType: "primary",
      },
      {
        value: "3",
        label: "违规跨境通信工具软件包",
        tagType: "primary",
      },
      {
        value: "4",
        label: "已标注的违规跨境通信流量数据包",
        tagType: "primary",
      },
      {
        value: "5",
        label: "疑似DNS解析记录",
        tagType: "primary",
      },
    ],
  },

  {
    name: "流量类型",
    dictCode: "trafficType",
    dictDataList: [
      {
        value: "1",
        label: "入向",
        tagType: "success",
      },
      {
        value: "2",
        label: "出向",
        tagType: "danger",
      },
    ],
  },
  {
    name: "研判结果",
    dictCode: "judgeResult",
    dictDataList: [
      {
        value: "1",
        label: "黑",
        tagType: "primary",
      },
      {
        value: "2",
        label: "灰",
        tagType: "primary",
      },
      {
        value: "4",
        label: "白",
        tagType: "primary",
      },
      {
        value: "3",
        label: "不确定",
        tagType: "primary",
      },
    ],
  },
  {
    name: "资产研判结果",
    dictCode: "assetJudgeResult",
    dictDataList: [
      {
        value: "1",
        label: "黑资产",
        tagType: "danger",
      },
      {
        value: "2",
        label: "误报",
        tagType: "success",
      },
    ],
  },
  {
    name: "情报结果",
    dictCode: "intelligenceResult",
    dictDataList: [
      {
        value: "1",
        label: "黑",
        tagType: "primary",
      },
      {
        value: "2",
        label: "灰",
        tagType: "success",
      },
      {
        value: "3",
        label: "白",
        tagType: "success",
      },
    ],
  },
  // 跨境通信检测列表当前状态
  {
    name: "当前状态",
    dictCode: "crossStatus",
    dictDataList: [
      {
        value: "1",
        label: "当前状态1",
        tagType: "primary",
      },
      {
        value: "2",
        label: "当前状态2",
        tagType: "success",
      },
    ],
  },

  // 跨境通信检测详情内容类型

  {
    name: "地址类型",
    dictCode: "addressType",
    dictDataList: [
      {
        value: "1",
        label: "代理节点",
        tagType: "primary",
      },
      {
        value: "2",
        label: "用户",
        tagType: "warning",
      },
    ],
  },

  {
    name: "网络类型",
    dictCode: "crossNetworkType",
    dictDataList: [
      {
        value: "1",
        label: "4G",
        tagType: "primary",
      },
      {
        value: "2",
        label: "5G",
        tagType: "primary",
      },
      {
        value: "3",
        label: "专线",
        tagType: "primary",
      },
      {
        value: "4",
        label: "IDC",
        tagType: "primary",
      },
      {
        value: "5",
        label: "ISP",
        tagType: "primary",
      },
      {
        value: "6",
        label: "云",
        tagType: "primary",
      },
      {
        value: "7",
        label: "CDN",
        tagType: "primary",
      },
      {
        value: "8",
        label: "家庭宽带",
        tagType: "primary",
      },
      {
        value: "9",
        label: "城域网",
        tagType: "primary",
      },
      {
        value: "10",
        label: "骨干网",
        tagType: "primary",
      },
      {
        value: "11",
        label: "DNS",
        tagType: "primary",
      },
      {
        value: "999",
        label: "其他",
        tagType: "primary",
      },
    ],
  },

  {
    name: "源IP地址运营商信息",
    dictCode: "crossSrcIpIsp",
    dictDataList: [
      {
        value: "1",
        label: "本地运营商内IP",
        tagType: "primary",
      },
      {
        value: "2",
        label: "其他运营商IP地址",
        tagType: "success",
      },
    ],
  },

  {
    name: "违法违规信息类别",
    dictCode: "badInformation",
    dictDataList: [
      {
        value: "1",
        label: "涉政治类",
        tagType: "danger",
      },
      {
        value: "2",
        label: "涉暴恐类",
        tagType: "danger",
      },
      {
        value: "3",
        label: "涉诈骗类",
        tagType: "danger",
      },
      {
        value: "4",
        label: "涉色情类",
        tagType: "danger",
      },
      {
        value: "5",
        label: "涉赌博类",
        tagType: "danger",
      },
      {
        value: "6",
        label: "涉违禁品类",
        tagType: "danger",
      },
      {
        value: "7",
        label: "涉游行上访类",
        tagType: "danger",
      },
      {
        value: "8",
        label: "涉特定组织类",
        tagType: "danger",
      },
      {
        value: "999",
        label: "其他",
        tagType: "danger",
      },
    ],
  },

  // 1.0.2 新增

  {
    name: "日志类型",
    dictCode: "logType",
    dictDataList: [
      {
        value: "1",
        label: "日志类型1",
        tagType: "primary",
      },
      {
        value: "2",
        label: "日志类型2",
        tagType: "danger",
      },
    ],
  },

  {
    name: "检测状态",
    dictCode: "detectionStatus",
    dictDataList: [
      {
        value: "1",
        label: "检测状态1",
        tagType: "primary",
      },
      {
        value: "2",
        label: "检测状态2",
        tagType: "danger",
      },
    ],
  },

  {
    name: "特定人结果",
    dictCode: "personResult",
    dictDataList: [
      {
        value: "1",
        label: "特定人结果1",
        tagType: "primary",
      },
      {
        value: "2",
        label: "特定人结果2",
        tagType: "danger",
      },
    ],
  },

  {
    name: "鉴伪命中结果上报是否伪造",
    dictCode: "hitResultIsFalse",
    dictDataList: [
      {
        value: "1",
        label: "是",
        tagType: "success",
      },
      {
        value: "2",
        label: "否",
        tagType: "danger",
      },
    ],
  },

  {
    name: "运维监控是否在线",
    dictCode: "isOnline",
    dictDataList: [
      {
        value: "1",
        label: "是",
        tagType: "success",
      },
      {
        value: "2",
        label: "否",
        tagType: "danger",
      },
    ],
  },

  {
    name: "设备运行状态",
    dictCode: "deviceRunningStatus",
    dictDataList: [
      {
        value: "1",
        label: "在线",
        tagType: "success",
      },
      {
        value: "2",
        label: "离线",
        tagType: "danger",
      },
    ],
  },
];
