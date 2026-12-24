/**
 * 权限标识枚举
 */
export const PermEnum = {
  // 流量采集还原
  TRAFFIC_COLLECTION_RESTORATION: {
    // 统计分析
    STATISTICAL_ANALYSIS: {
      QUERY: "traffic:statis:query",
    },
    // 流量还原记录
    RECORD: {
      QUERY: "traffic:record:query",
    },
    // 加密流量访问行为记录
    VISITED: {
      QUERY: "traffic:visited:query",
    },
    // 数据传输统计日志
    DATA_LOG: {
      QUERY: "traffic:dataLog:query",
    },
    // AIGC
    AIGC: {
      QUERY: "traffic:aigc:query",
    },
    //  重点业务监测记录
    KEY_BUSINESS: {
      QUERY: "traffic:keyBusiness:query",
    },
  },

  // 网络资源爬取
  NETWORK_RESOURCE_CRAWLING: {
    // 统计分析
    STATISTICAL_ANALYSIS: {
      QUERY: "network:statis:query",
    },
    // 文本爬取记录
    FILE: {
      QUERY: "network:file:query",
    },
    // 图片爬取记录
    PICTURE: {
      QUERY: "network:picture:query",
    },

    // 音频爬取记录
    AUDIO: {
      QUERY: "network:audio:query",
    },
    // 视频爬取记录
    VIDEO: {
      QUERY: "network:video:query",
    },
    // 违法违规重点检测指令跟踪
    COMMAND_TRACK: {
      QUERY: "network:commandTrack:query",
    },
  },
  //  有害信息检测
  ILLEGAL_MONITORING: {
    // 文本检测
    TEXT: {
      // 文本检测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "illegalMonitoring:text:statis:query",
      },
      // 文本检测结果
      RESULT: {
        QUERY: "illegalMonitoring:text:result:query",
        CHECK: "illegalMonitoring:text:result:check",
        DELETE: "illegalMonitoring:text:result:delete",
        EXPORT: "illegalMonitoring:text:result:export",
        DOWNLOAD: "illegalMonitoring:text:result:download",
      },
    },

    // 图片检测
    PICTURE: {
      // 图片检测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "illegalMonitoring:picture:statis:query",
      },
      // 图片检测结果
      RESULT: {
        QUERY: "illegalMonitoring:picture:result:query",
        CHECK: "illegalMonitoring:picture:result:check",
        DELETE: "illegalMonitoring:picture:result:delete",
        EXPORT: "illegalMonitoring:picture:result:export",
        DOWNLOAD: "illegalMonitoring:picture:result:download",
      },
    },

    // 音频检测
    AUDIO: {
      // 音频检测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "illegalMonitoring:audio:statis:query",
      },
      // 音频检测结果
      RESULT: {
        QUERY: "illegalMonitoring:audio:result:query",
        CHECK: "illegalMonitoring:audio:result:check",
        DELETE: "illegalMonitoring:audio:result:delete",
        EXPORT: "illegalMonitoring:audio:result:export",
        DOWNLOAD: "illegalMonitoring:audio:result:download",
      },
    },
    // 视频检测
    VIDEO: {
      // 视频检测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "illegalMonitoring:video:statis:query",
      },
      // 视频检测结果
      RESULT: {
        QUERY: "illegalMonitoring:video:result:query",
        CHECK: "illegalMonitoring:video:result:check",
        DELETE: "illegalMonitoring:video:result:delete",
        EXPORT: "illegalMonitoring:video:result:export",
        DOWNLOAD: "illegalMonitoring:video:result:download",
      },
    },
  },

  //  深度合成伪造检测
  DEEP_FAKE_MONITORING: {
    // 图片检测
    PICTURE: {
      // 图片检测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "deepFakeMonitoring:picture:statis:query",
      },
      // 图片检测结果
      RESULT: {
        QUERY: "deepFakeMonitoring:picture:result:query",
        CHECK: "deepFakeMonitoring:picture:result:check",
        DELETE: "deepFakeMonitoring:picture:result:delete",
        EXPORT: "deepFakeMonitoring:picture:result:export",
        DOWNLOAD: "deepFakeMonitoring:picture:result:download",
      },
    },

    // 音频检测
    AUDIO: {
      // 音频检测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "deepFakeMonitoring:audio:statis:query",
      },
      // 音频检测结果
      RESULT: {
        QUERY: "deepFakeMonitoring:audio:result:query",
        CHECK: "deepFakeMonitoring:audio:result:check",
        DELETE: "deepFakeMonitoring:audio:result:delete",
        EXPORT: "deepFakeMonitoring:audio:result:export",
        DOWNLOAD: "deepFakeMonitoring:audio:result:download",
      },
    },
    // 视频检测
    VIDEO: {
      // 视频检测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "deepFakeMonitoring:video:statis:query",
      },
      // 视频检测结果
      RESULT: {
        QUERY: "deepFakeMonitoring:video:result:query",
        CHECK: "deepFakeMonitoring:video:result:check",
        DELETE: "deepFakeMonitoring:video:result:delete",
        EXPORT: "deepFakeMonitoring:video:result:export",
        DOWNLOAD: "deepFakeMonitoring:video:result:download",
      },
    },
  },

  //  跨境通信安全监测
  CROSS_BORDER_SECURITY_MONITORING: {
    // 跨境通信监测
    COMMUNICATION: {
      // 跨境通信监测统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "crossBorderMonitoring:communication:statis:query",
      },
      // 跨境通信监测结果
      RESULT: {
        QUERY: "crossBorderMonitoring:communication:result:query",
      },
      // 跨境代理节点
      PROXY_NODE: {
        QUERY: "crossBorderMonitoring:communication:proxyNode:query",
        // CHECK: "crossBorderMonitoring:communication:proxyNode:check",
        // DELETE: "crossBorderMonitoring:communication:proxyNode:delete",
        // EXPORT: "crossBorderMonitoring:communication:proxyNode:export",
      },
      // 跨境违法网站访问记录
      ILLEGAL_WEBSITE: {
        QUERY: "crossBorderMonitoring:communication:illegalWebsite:query",
        // CHECK: "crossBorderMonitoring:communication:illegalWebsite:check",
        // DELETE: "crossBorderMonitoring:communication:illegalWebsite:delete",
        // EXPORT: "crossBorderMonitoring:communication:illegalWebsite:export",
      },
    },

    // 加密流量安全监测
    TRAFFIC: {
      // 加密流量数据安全监测记录
      DS: {
        QUERY: "crossBorderMonitoring:traffic:ds:query",
      },
      // 加密流量网络安全监测记录
      NS: {
        QUERY: "crossBorderMonitoring:traffic:ns:query",
      },
    },
    // 跨境数据安全监测
    DS: {
      // 统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "crossBorderMonitoring:ds:statis:query",
      },
      // 跨境数据安全威胁检测记录
      RECORD: {
        QUERY: "crossBorderMonitoring:ds:record:query",
      },
    },

    // 跨境网络安全监测
    NS: {
      // 统计分析
      STATISTICAL_ANALYSIS: {
        QUERY: "crossBorderMonitoring:ns:statis:query",
      },
      // 跨境数据安全威胁检测记录
      RECORD: {
        QUERY: "crossBorderMonitoring:ns:record:query",
      },
    },
  },

  // 知识库
  KNOWLEDGE_BASE: {
    // 跨境其他类
    OTHER: {
      QUERY: "knowledgeBase:other:query",
      CHECK: "knowledgeBase:other:check",
    },
    // 跨境服务类
    SERVICE: {
      QUERY: "knowledgeBase:service:query",
      CHECK: "knowledgeBase:service:check",
    },
    // 样本库
    SAMPLE_STORE: {
      QUERY: "knowledgeBase:sample:query",
    },
  },

  // 日志记录上报
  LOG_UPDATE: {
    // 上报分析
    STATISTICAL_ANALYSIS: {
      QUERY: "logUpdate:statis:query",
    },
    // 违法违规监测详细记录
    ILLEGAL_RECORD_INFO: {
      QUERY: "logUpdate:illegalRecordInfo:query",
      EXPORT: "logUpdate:illegalRecordInfo:export",
    },
    // 违法违规监测样本上报记录
    SAMPLE_RECORD: {
      QUERY: "logUpdate:sampleRecord:query",
      EXPORT: "logUpdate:sampleRecord:export",
    },

    // 跨境情报上报记录（服务类）
    SERVICE_RECORD: {
      QUERY: "logUpdate:serviceRecord:query",
      EXPORT: "logUpdate:serviceRecord:export",
    },
    // 跨境情报上报记录（其他类）
    OTHER_RECORD: {
      QUERY: "logUpdate:otherRecord:query",
      EXPORT: "logUpdate:otherRecord:export",
    },
    // 跨境通信监测记录
    COMMUNICATION_RECORD: {
      QUERY: "logUpdate:communicationRecord:query",
      EXPORT: "logUpdate:communicationRecord:export",
    },
    //  流量日志上报记录
    RESTORE_LOG: {
      QUERY: "logUpdate:restoreLog:query",
    },
    // AIGC监测上报记录
    AIGC: {
      QUERY: "logUpdate:aigc:query",
    },
    // 重点业务监测日志上报记录
    KEY_BUSINESS: {
      QUERY: "logUpdate:keyBusiness:query",
    },
  },

  // 指令接收
  COMMAND_RECEIVE: {
    // 网络资源爬取指令
    NETWORK: {
      QUERY: "commandReceive:network:query",
      ADD: "commandReceive:network:add",
      EDIT: "commandReceive:network:edit",
      DELETE: "commandReceive:network:delete",
      PUBLISH: "commandReceive:network:publish",
    },
    // 违法违规重点任务监测指令
    ILLEGAL: {
      QUERY: "commandReceive:illegal:query",
      ADD: "commandReceive:illegal:add",
      EDIT: "commandReceive:illegal:edit",
      DELETE: "commandReceive:illegal:delete",
      PUBLISH: "commandReceive:illegal:publish",
    },

    // 跨境通信情报接收记录
    CROSS_BORDER: {
      QUERY: "commandReceive:crossBorder:query",
      ADD: "commandReceive:crossBorder:add",
      EDIT: "commandReceive:crossBorder:edit",
      DELETE: "commandReceive:crossBorder:delete",
      PUBLISH: "commandReceive:crossBorder:publish",
    },
    // 重点业务监测指令
    KEY_BUSINESS: {
      QUERY: "commandReceive:keyBusiness:query",
      ADD: "commandReceive:keyBusiness:add",
      EDIT: "commandReceive:keyBusiness:edit",
      DELETE: "commandReceive:keyBusiness:delete",
      PUBLISH: "commandReceive:keyBusiness:publish",
    },
  },
  // 运维监控
  DEVOPSMONITOR: {
    QUERY: "devopsMonitoring:query",
    ADD: "devopsMonitoring:add",
    EDIT: "devopsMonitoring:edit",
    DELETE: "devopsMonitoring:delete",
  },
  // PCDN监测
  PCDN: {
    // 统计分析
    STATISTICAL_ANALYSIS: {
      QUERY: "pcdn:statis:query",
      EXPORT: "pcdn:statis:export",
    },
    // PCDN监测日志
    LOG: {
      QUERY: "pcdn:log:query",
    },
  },

  // 三方数据接入
  TPD: {
    // 网络威胁监测记录
    NETWORK: {
      QUERY: "TPD:network:query",
    },
    // 数据安全风险监测记录
    DATA: {
      QUERY: "TPD:data:query",
    },
    // 基础数据
    BASE: {
      QUERY: "TPD:base:query",
      UPLOAD: "TPD:base:upload",
    },
  },
  // 系统管理
  SYSTEM: {
    // 用户管理
    USER: {
      QUERY: "system:user:list",
      ADD: "system:user:add",
      EDIT: "system:user:edit",
      DELETE: "system:user:remove",
      PWD_RESULT: "system:user:edit",
    },
    // 角色管理
    ROLE: {
      QUERY: "system:role:list",
      ADD: "system:role:add",
      EDIT: "system:role:edit",
      DELETE: "system:role:remove",
      DATA_PERM: "system:role:edit",
      AUTH_USER: "system:role:edit",
    },
    // 部门管理
    DEPT: {
      QUERY: "system:dept:list",
      ADD: "system:dept:add",
      EDIT: "system:dept:edit",
      DELETE: "system:dept:remove",
    },
    // 字典管理
    DICT: {
      QUERY: "system:dict:list",
      ADD: "system:dict:add",
      EDIT: "system:dict:add",
      DELETE: "system:dict:remove",
    },
    // 基础配置
    CONFIG: {
      SAVE: "system:config:update",
    },
    // 菜单管理
    MENU: {
      QUERY: "system:menu:list",
      ADD: "system:menu:add",
      EDIT: "system:menu:edit",
      DELETE: "system:menu:remove",
    },
    // 日志管理
    LOG: {
      // 登录日志
      LOGIN: {
        QUERY: "system:logininfor:list",
        DELETE: "system:logininfor:remove",
        UNLOCK: "system:logininfor:unlock",
      },
      // 操作日志
      OPERATION: {
        QUERY: "system:operlog:list",
        DELETE: "system:operlog:remove",
      },
    },

    // API 管理
    API: {
      QUERY: "sys:api:query",
      ADD: "sys:api:add",
      EDIT: "sys:api:edit",
      DELETE: "sys:api:del",
    },
    // 邮件服务配置
    EMAIL_SERVER: {
      QUERY: "system:emailServer:query",
      ADD: "system:emailServer:add",
      EDIT: "system:emailServer:edit",
      DELETE: "system:emailServer:remove",
    },
    // 邮件模板管理
    EMAIL_TEMPLATE: {
      QUERY: "system:emailTemplate:query",
      ADD: "system:emailTemplate:add",
      EDIT: "system:emailTemplate:edit",
      DELETE: "system:emailTemplate:remove",
    },
    // 邮件组管理
    MAILING_GROUP: {
      QUERY: "system:mailingGroup:query",
      ADD: "system:mailingGroup:add",
      EDIT: "system:mailingGroup:edit",
      DELETE: "system:mailingGroup:remove",
    },
  },

  // VPN访问行为统计分析
  VPN_VISIT: {
    // 统计分析
    STATISTICAL_ANALYSIS: {
      QUERY: "vpn_visit:statis:query",
    },
    // 代理节点
    PROXY: {
      QUERY: "vpn_visit:proxy:query",
      EXPORT: "vpn_visit:proxy:export",
    },
    // 工具
    TOOL: {
      QUERY: "vpn_visit:tool:query",
      EXPORT: "vpn_visit:tool:export",
    },

    // 访问行为监测
    VISIT_BEHAVIOR: {
      QUERY: "vpn_visit:visitBehavior:query",
      EXPORT: "vpn_visit:visitBehavior:export",
      DOWNLOAD: "vpn_visit:visitBehavior:download",
    },
  },
  // 封堵处置
  BLOCK: {
    COMMAND: {
      QUERY: "block:command:query",
      ADD: "block:command:add",
      DELETE: "block:command:delete",
    },
    // 日志
    LOG: {
      QUERY: "block:log:query",
    },
  },
  // 通联行为分析
  COMMUNICATION_ANALYSIS: {
    // 用户
    USER: {
      QUERY: "vpnCommunicationAlert:communicationAnalysis:user:query",
      DELETE: "vpnCommunicationAlert:communicationAnalysis:user:remove",
    },

    // VPN
    VPN: {
      QUERY: "vpnCommunicationAlert:communicationAnalysis:vpn:query",
      DELETE: "vpnCommunicationAlert:communicationAnalysis:vpn:remove",
    },
  },

  // 资产管理
  ASSET: {
    QUERY: "asset:query",
    ADD: "asset:add",
    EDIT: "asset:edit",
    DELETE: "asset:remove",
    UPLOAD: "asset:upload",
  },

  // 报表管理
  REPORT: {
    // 报表管理
    MANAGE: {
      QUERY: "report:manage:query",
      ADD: "report:manage:add",
      EDIT: "report:manage:edit",
      DELETE: "report:manage:remove",
      UPLOAD: "report:manage:upload",
      PREVIEW: "report:manage:preview",
      EXPORT: "report:manage:export",
    },
    // 报表配置
    CONFIG: {
      QUERY: "report:config:query",
      ADD: "report:config:add",
      EDIT: "report:config:edit",
      DELETE: "report:config:remove",
      UPLOAD: "report:config:upload",
    },
  },

  // 通信告警
  COMMUNICATION_ALERT: {
    // 告警管理
    ALERT: {
      QUERY: "vpnCommunicationAlert:alert:query",
      EXPORT: "vpnCommunicationAlert:alert:export",
    },
    // 告警规则管理
    ALERT_RULE: {
      QUERY: "vpnCommunicationAlert:alertRule:query",
      EDIT: "vpnCommunicationAlert:alertRule:edit",
    },
    // 告警发送策略管理
    ALERT_SEND_POLICY: {
      QUERY: "vpnCommunicationAlert:alertSendPolicy:query",
      ADD: "vpnCommunicationAlert:alertSendPolicy:add",
      EDIT: "vpnCommunicationAlert:alertSendPolicy:edit",
      DELETE: "vpnCommunicationAlert:alertSendPolicy:remove",
      COPY: "vpnCommunicationAlert:alertSendPolicy:copy",
    },
    // 黑/白名单管理
    BLACK_WHITE_LIST: {
      QUERY: "vpnCommunicationAlert:blackWhiteList:query",
      ADD: "vpnCommunicationAlert:blackWhiteList:add",
      DELETE: "vpnCommunicationAlert:blackWhiteList:remove",
      UPLOAD: "vpnCommunicationAlert:blackWhiteList:upload",
      DOWNLOAD: "vpnCommunicationAlert:blackWhiteList:download",
      EDIT: "vpnCommunicationAlert:blackWhiteList:edit",
    },
  },

  // 黑资产测绘
  BLACK_ASSET_MAPPING: {
    // 关系图谱
    RELATIONSHIP_GRAPH: {
      QUERY: "blackAssetMapping:relationshipGraph:query",
      ADD: "blackAssetMapping:relationshipGraph:add",
      DELETE: "blackAssetMapping:relationshipGraph:remove",
    },
    // 三方黑资产情报库
    THIRD_PARTY_INTELLIGENCE: {
      QUERY: "blackAssetMapping:thirdPartyIntelligence:query",
      ADD: "blackAssetMapping:thirdPartyIntelligence:add",
      EDIT: "blackAssetMapping:thirdPartyIntelligence:edit",
      DELETE: "blackAssetMapping:thirdPartyIntelligence:remove",
      UPLOAD: "blackAssetMapping:thirdPartyIntelligence:upload",
      DOWNLOAD: "blackAssetMapping:thirdPartyIntelligence:download",
    },
    // 资产研判
    ASSET_JUDGMENT: {
      QUERY: "blackAssetMapping:assetJudgment:query",
      JUDGE: "blackAssetMapping:assetJudgment:judge",
      EXPORT: "blackAssetMapping:assetJudgment:export",
      REPORT: "blackAssetMapping:assetJudgment:report",
    },
  },
} as const;
