/**
 * 严格树节点(父子不关联)加全选子节点功能
 */
export default (treeRef) => {
  // 检查节点的所有子节点是否全部选中
  const isAllChildrenChecked = (node) => {
    if (!node.children || node.children.length === 0) {
      return false;
    }
    const checkedKeys = treeRef.value?.getCheckedKeys() || [];
    const childKeys = getNodeAllChildKeys(node);
    if (childKeys.length === 0) return false;
    // 检查所有子节点是否都在选中列表中
    return childKeys.every((key) => checkedKeys.includes(key));
  };

  // 获取节点的所有子节点key（包括孙子节点）
  const getNodeAllChildKeys = (node) => {
    const keys = [];
    const collectKeys = (n) => {
      if (n.children) {
        n.children.forEach((child) => {
          keys.push(child.id);
          if (child.children && child.children.length > 0) {
            collectKeys(child);
          }
        });
      }
    };
    collectKeys(node);
    return keys;
  };

  // 处理全选/取消全选
  const selectAll = async (node, data, checked) => {
    const childKeys = getNodeAllChildKeys(data);
    const currentCheckedKeys = treeRef.value?.getCheckedKeys() || [];
    const currentHalfCheckedKeys = treeRef.value?.getHalfCheckedKeys() || [];
    let newCheckedKeys = [...currentCheckedKeys];
    let newHalfCheckedKeys = [...currentHalfCheckedKeys];
    if (checked) {
      // 全选：添加所有子节点到选中列表
      childKeys.forEach((key) => {
        if (!newCheckedKeys.includes(key)) {
          newCheckedKeys.push(key);
        }
        // 移除半选状态
        const halfIndex = newHalfCheckedKeys.indexOf(key);
        if (halfIndex > -1) {
          newHalfCheckedKeys.splice(halfIndex, 1);
        }
      });
    } else {
      // 取消全选：移除所有子节点
      childKeys.forEach((key) => {
        const index = newCheckedKeys.indexOf(key);
        if (index > -1) {
          newCheckedKeys.splice(index, 1);
        }
        const halfIndex = newHalfCheckedKeys.indexOf(key);
        if (halfIndex > -1) {
          newHalfCheckedKeys.splice(halfIndex, 1);
        }
      });
    }
    // 设置新的选中状态
    treeRef.value?.setCheckedKeys(newCheckedKeys);
    // 如果需要保持半选状态，可以设置
    if (newHalfCheckedKeys.length > 0) {
      treeRef.value?.setHalfCheckedKeys(newHalfCheckedKeys);
    }
    // 更新父节点的全选状态（如果需要）
    // await updateParentNodes(node)
  };

  return {
    isAllChildrenChecked,
    selectAll,
  };
};
