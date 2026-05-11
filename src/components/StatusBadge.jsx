export default function StatusBadge({ status }) {
  const getClassName = () => {
    if (['已发布', '已达成合作', '正常', '重点推广', '高意向'].includes(status)) {
      return 'badge success';
    }

    if (['待审核', '待处理', '库存偏低', '中意向'].includes(status)) {
      return 'badge warning';
    }

    if (['草稿', '样品已发货', '新品'].includes(status)) {
      return 'badge blue';
    }

    if (['已沟通'].includes(status)) {
      return 'badge purple';
    }

    return 'badge';
  };

  return <span className={getClassName()}>{status}</span>;
}