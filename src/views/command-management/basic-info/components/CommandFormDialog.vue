<template>
  <AppDrawer
    v-model="visible"
    :title="isEdit ? '编辑基础信息指令' : '新增基础信息指令'"
    :meta="drawerMeta"
    tip="报文根节点 baseihipInfo · 支持多机房(houseIdInfo)与多地址段(ipSegInfo)"
    size="760px"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-position="top"
      class="command-form"
    >
      <div class="fgroup">
        <SubTitle title="基础信息" class="sub-title" />
        <div class="fgrid">
          <el-row>
            <el-col :span="12">
              <el-form-item label="版本号" prop="version">
                <el-input v-model="form.version" placeholder="如 3.2" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="指令来源" prop="source">
                <el-select v-model="form.source" placeholder="请选择指令来源">
                  <el-option
                    v-for="item in COMMAND_SOURCE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="上报省份" prop="provinceId">
                <el-select
                  v-model="form.provinceId"
                  clearable
                  filterable
                  placeholder="请选择上报省份"
                >
                  <el-option
                    v-for="item in PROVINCE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <div class="field-hint">选填</div>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="操作类型" prop="operationType">
                <el-select
                  v-model="form.operationType"
                  placeholder="请选择操作类型"
                >
                  <el-option
                    v-for="item in OPERATION_TYPE_OPTIONS"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="IDC/ISP经营者ID" prop="idcId">
                <el-input
                  v-model="form.idcId"
                  maxlength="128"
                  placeholder="如 BJ-IDC-001"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="运营商标识" prop="yysbs">
                <el-input
                  v-model="form.yysbs"
                  maxlength="4"
                  placeholder="4 位大写标识，如 YD"
                  @input="handleYysbsInput"
                />
                <div class="field-hint">选填，大写字母</div>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>

      <div class="fgroup">
        <SubTitle title="机房ID信息（houseIdInfo）" class="sub-title">
          <template #btn>
            <el-button
              link
              type="primary"
              :disabled="form.houses.length >= MAX_HOUSE_COUNT"
              @click="handleAddHouse"
            >
              添加机房
            </el-button>
          </template>
        </SubTitle>
        <div class="fgrid">
          <div
            v-for="(house, houseIndex) in form.houses"
            :key="houseIndex"
            class="rule-item"
          >
            <div class="rule-item__header">
              <span class="rule-item__title">机房 {{ houseIndex + 1 }}</span>
              <el-button
                v-if="form.houses.length > 1"
                link
                type="danger"
                @click="handleRemoveHouse(houseIndex)"
              >
                删除
              </el-button>
            </div>
            <el-row>
              <el-col :span="12">
                <el-form-item
                  label="机房ID"
                  :prop="`houses.${houseIndex}.houseId`"
                  :rules="houseIdRules"
                >
                  <el-input
                    v-model="house.houseId"
                    placeholder="长整型，如 4403001"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item
                  label="机房名称"
                  :prop="`houses.${houseIndex}.houseName`"
                  :rules="houseNameRules"
                >
                  <el-input
                    v-model="house.houseName"
                    maxlength="128"
                    placeholder="如 深圳南山A机房"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <div class="seg-block">
                  <div class="rule-item__header seg-block__header">
                    <span class="rule-item__title">
                      IP地址段（ipSegInfo · {{ house.ipSegs.length }} 段）
                    </span>
                    <el-button
                      link
                      type="primary"
                      :disabled="house.ipSegs.length >= MAX_SEG_COUNT"
                      @click="handleAddSeg(houseIndex)"
                    >
                      添加地址段
                    </el-button>
                  </div>
                  <div
                    v-for="(seg, segIndex) in house.ipSegs"
                    :key="segIndex"
                    class="seg-item"
                  >
                    <div class="rule-item__header">
                      <span class="rule-item__title seg-item__title">
                        地址段 {{ segIndex + 1 }}
                      </span>
                      <el-button
                        v-if="house.ipSegs.length > 1"
                        link
                        type="danger"
                        @click="handleRemoveSeg(houseIndex, segIndex)"
                      >
                        删除
                      </el-button>
                    </div>
                    <el-row>
                      <el-col :span="12">
                        <el-form-item
                          label="段序号(id)"
                          :prop="`houses.${houseIndex}.ipSegs.${segIndex}.id`"
                          :rules="segIdRules"
                        >
                          <el-input
                            v-model="seg.id"
                            placeholder="机房内唯一, 如 1"
                          />
                        </el-form-item>
                      </el-col>
                      <el-col :span="12">
                        <el-form-item
                          label="起始IP"
                          :prop="`houses.${houseIndex}.ipSegs.${segIndex}.startIp`"
                          :rules="ipRules"
                        >
                          <el-input
                            v-model="seg.startIp"
                            maxlength="64"
                            placeholder="如 1.1.1.1"
                          />
                        </el-form-item>
                      </el-col>
                      <el-col :span="12">
                        <el-form-item
                          label="终止IP"
                          :prop="`houses.${houseIndex}.ipSegs.${segIndex}.endIp`"
                          :rules="ipRules"
                        >
                          <el-input
                            v-model="seg.endIp"
                            maxlength="64"
                            placeholder="如 1.1.1.9"
                          />
                        </el-form-item>
                      </el-col>
                      <el-col :span="12">
                        <el-form-item
                          label="使用方式"
                          :prop="`houses.${houseIndex}.ipSegs.${segIndex}.type`"
                          :rules="segTypeRules"
                        >
                          <el-select
                            v-model="seg.type"
                            placeholder="请选择使用方式"
                          >
                            <el-option
                              v-for="item in IP_SEG_TYPE_OPTIONS"
                              :key="item.value"
                              :label="item.label"
                              :value="item.value"
                            />
                          </el-select>
                        </el-form-item>
                      </el-col>
                    </el-row>
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取 消</el-button>
      <el-button
        type="primary"
        :loading="loading || submitting"
        @click="handleSubmit"
      >
        {{ isEdit ? "保 存" : "下 发" }}
      </el-button>
    </template>
  </AppDrawer>
</template>

<script setup lang="ts" name="BasicInfoCommandForm">
/**
 * 基础信息下发指令「新增 / 编辑」表单(接口规范 9.4.1.18)
 * 报文字段: idcId / provinceId / YYSBS / houseIdInfo(可重复) / houseId / houseName
 *           / ipSegInfo(可重复) / id / startIp / endIp / type
 * 接口字段: idcId / provinceId / yysbs / houses[] / houseId / houseName / ipSegs[]
 * 点「下发 / 保存」后由父组件调用后端接口。
 */
import type { FormInstance, FormRules } from "element-plus";
import {
  COMMAND_SOURCE_OPTIONS,
  DEFAULT_COMMAND_VERSION,
  DEFAULT_OPERATION_TYPE,
  IP_SEG_TYPE_OPTIONS,
  OPERATION_TYPE_OPTIONS,
} from "@/constant/command";
import { PROVINCE_OPTIONS } from "@/constant/province";
import SubTitle from "@/components/TableTitle/InfoTitle.vue";
import AppDrawer from "@/components/AppDrawer/index.vue";

/** 单个 IP 地址段(报文节点 ipSegInfo, 接口字段 ipSegs) */
export interface IpSegDraft {
  /** IP地址段序号, 机房内唯一(接口字段 id) */
  id: string;
  startIp: string;
  endIp: string;
  /** 0-静态 1-动态 2-保留 3-专线 */
  type: string;
}

/** 单个机房(报文节点 houseIdInfo, 接口字段 houses) */
export interface HouseInfoDraft {
  houseId: string;
  houseName: string;
  ipSegs: IpSegDraft[];
}

/** 下发给列表页的指令数据 */
export interface BasicInfoCommandDraft {
  version: string;
  provinceId: string;
  source: string;
  operationType: string;
  idcId: string;
  yysbs: string;
  houses: HouseInfoDraft[];
}

const props = withDefaults(
  defineProps<{
    mode?: "create" | "edit";
    /** 编辑态回填数据(由列表行转换而来) */
    initial?: BasicInfoCommandDraft | null;
    /** 父组件提交中(接口请求期间禁用按钮) */
    loading?: boolean;
  }>(),
  { mode: "create", initial: null, loading: false }
);

const visible = defineModel<boolean>({ default: false });

const emit = defineEmits<{
  (e: "success", draft: BasicInfoCommandDraft): void;
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);

const isEdit = computed(() => props.mode === "edit");

/** 单条指令最多挂的机房数 / 每个机房最多挂的地址段数 */
const MAX_HOUSE_COUNT = 100;
const MAX_SEG_COUNT = 200;

const createSeg = (id = ""): IpSegDraft => ({
  id,
  startIp: "",
  endIp: "",
  type: "0",
});

const createHouse = (): HouseInfoDraft => ({
  houseId: "",
  houseName: "",
  ipSegs: [createSeg()],
});

const createForm = (): BasicInfoCommandDraft => ({
  version: DEFAULT_COMMAND_VERSION,
  provinceId: "",
  source: "",
  operationType: DEFAULT_OPERATION_TYPE,
  idcId: "",
  yysbs: "",
  houses: [createHouse()],
});

const form = reactive<BasicInfoCommandDraft>(createForm());

const drawerMeta = [
  { label: "指令类型", value: "基础信息下发指令" },
  { label: "校验", value: "必填项已校验" },
];

/** 规范要求运营商标识为大写字母 */
const handleYysbsInput = (value: string) => {
  form.yysbs = value.toUpperCase();
};

const validateNumberText = (
  label: string,
  options: { maxLength?: number; min?: number; max?: number; step?: number }
) => ({
  validator: (
    _rule: unknown,
    value: unknown,
    callback: (error?: Error) => void
  ) => {
    const text = String(value ?? "").trim();
    if (!text) return callback(new Error(`请填写${label}`));
    if (!/^\d+$/.test(text)) return callback(new Error(`${label}须为数字`));
    if (options.maxLength && text.length > options.maxLength) {
      return callback(
        new Error(`${label}长度不能超过 ${options.maxLength} 位`)
      );
    }
    const num = Number(text);
    if (options.min !== undefined && num < options.min) {
      return callback(new Error(`${label}不能小于 ${options.min}`));
    }
    if (options.max !== undefined && num > options.max) {
      return callback(new Error(`${label}不能大于 ${options.max}`));
    }
    return callback();
  },
  trigger: "blur" as const,
});

const rules: FormRules = {
  version: [{ required: true, message: "请输入版本号", trigger: "blur" }],
  source: [{ required: true, message: "请选择指令来源", trigger: "change" }],
  operationType: [
    { required: true, message: "请选择操作类型", trigger: "change" },
  ],
  idcId: [
    { required: true, message: "请填写 IDC/ISP经营者ID", trigger: "blur" },
  ],
  yysbs: [
    {
      pattern: /^[A-Z]{0,4}$/,
      message: "运营商标识为不超过 4 位的大写字母",
      trigger: "blur",
    },
  ],
};

/** 机房 / 地址段逐行校验(动态 prop 需要逐项挂 rules) */
const houseIdRules = [validateNumberText("机房ID", { maxLength: 32 })];
const houseNameRules = [
  { required: true, message: "请填写机房名称", trigger: "blur" },
  { max: 128, message: "机房名称长度不能超过 128", trigger: "blur" },
];
/** 规范只约束必填与长度(64)，IP 合法性不在前端校验 */
const ipRules = [
  { required: true, message: "请填写 IP 地址", trigger: "blur" },
  { max: 64, message: "IP 地址长度不能超过 64", trigger: "blur" },
];
const segTypeRules = [
  { required: true, message: "请选择使用方式", trigger: "change" },
];
const segIdRules = [
  { required: true, message: "请填写段序号", trigger: "blur" },
  validateNumberText("段序号", { maxLength: 18, min: 1 }),
  {
    validator: (
      _rule: unknown,
      value: unknown,
      callback: (error?: Error) => void
    ) => {
      const text = String(value ?? "").trim();
      if (!text) return callback();
      const duplicated = form.houses.some((house) => {
        const hits = house.ipSegs.filter((seg) => seg.id.trim() === text);
        return hits.length > 1;
      });
      return duplicated
        ? callback(new Error("段序号在同一机房内不能重复"))
        : callback();
    },
    trigger: "blur" as const,
  },
];

const handleAddHouse = () => {
  if (form.houses.length >= MAX_HOUSE_COUNT) return;
  form.houses.push(createHouse());
};

const handleRemoveHouse = (index: number) => {
  if (form.houses.length <= 1) return;
  form.houses.splice(index, 1);
};

const handleAddSeg = (houseIndex: number) => {
  const house = form.houses[houseIndex];
  if (!house || house.ipSegs.length >= MAX_SEG_COUNT) return;
  house.ipSegs.push(createSeg());
};

const handleRemoveSeg = (houseIndex: number, segIndex: number) => {
  const house = form.houses[houseIndex];
  if (!house || house.ipSegs.length <= 1) return;
  house.ipSegs.splice(segIndex, 1);
};

const cloneDraft = (draft: BasicInfoCommandDraft): BasicInfoCommandDraft => ({
  version: draft.version,
  provinceId: draft.provinceId ?? "",
  source: draft.source ?? "",
  operationType: draft.operationType ?? DEFAULT_OPERATION_TYPE,
  idcId: draft.idcId ?? "",
  yysbs: draft.yysbs ?? "",
  houses: (draft.houses?.length ? draft.houses : [createHouse()]).map(
    (house) => ({
      houseId: house.houseId ?? "",
      houseName: house.houseName ?? "",
      ipSegs: (house.ipSegs?.length ? house.ipSegs : [createSeg()]).map(
        (seg) => ({
          id: seg.id ?? "",
          startIp: seg.startIp ?? "",
          endIp: seg.endIp ?? "",
          type: seg.type ?? "0",
        })
      ),
    })
  ),
});

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  submitting.value = true;
  try {
    emit("success", {
      ...form,
      provinceId: form.provinceId,
      houses: form.houses.map((house) => ({
        houseId: house.houseId.trim(),
        houseName: house.houseName.trim(),
        ipSegs: house.ipSegs.map((seg) => ({
          id: seg.id.trim(),
          startIp: seg.startIp.trim(),
          endIp: seg.endIp.trim(),
          type: seg.type,
        })),
      })),
    });
  } finally {
    submitting.value = false;
  }
};

watch(visible, (val: boolean) => {
  if (!val) return;
  const next =
    isEdit.value && props.initial ? cloneDraft(props.initial) : createForm();
  Object.assign(form, next);
  nextTick(() => {
    formRef.value?.clearValidate();
  });
});
</script>

<style scoped lang="scss">
@use "@/styles/command-form";

.command-form {
  /* 机房卡片内的地址段区块: 整行铺开, 内部再分两列 */
  .seg-block {
    grid-column: 1 / -1;
    padding: 10px 12px 12px;
    background: #f8fbff;
    border: 1px dashed #dbe6f2;
    border-radius: 8px;

    > .seg-block__header {
      margin-bottom: 10px;
    }

    .seg-item {
      padding: 8px 10px 10px;
      background: #fff;
      border: 1px solid #e9f0f8;
      border-radius: 7px;

      & + .seg-item {
        margin-top: 10px;
      }
    }

    :deep(.seg-item__title) {
      font-weight: 500;
      color: #5a7186;
    }

    :deep(.el-row) {
      gap: 10px 16px;
    }
  }
}
</style>
