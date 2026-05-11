import { useMemo, useState } from 'react';
import {
  Boxes,
  CheckCircle2,
  Edit3,
  Eye,
  FileText,
  FlaskConical,
  ImagePlus,
  PackagePlus,
  Search,
  ShoppingCart,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import { lessons, materials as initialMaterials } from '../data/mockData';

const categoryOptions = [
  '全部分类',
  '力学实验',
  '电学实验',
  '光学实验',
  '通用器材',
  '低成本教具',
];

const statusOptions = ['全部状态', '正常', '停用'];

const sortOptions = [
  { label: '默认排序', value: 'default' },
  { label: '库存从高到低', value: 'stock_desc' },
  { label: '库存从低到高', value: 'stock_asc' },
  { label: '单价从高到低', value: 'price_desc' },
  { label: '单价从低到高', value: 'price_asc' },
  { label: '查看次数从高到低', value: 'view_desc' },
  { label: '试用申请从高到低', value: 'apply_desc' },
  { label: '采购意向从高到低', value: 'purchase_desc' },
  { label: '关联课例从多到少', value: 'lesson_desc' },
];

const pageSizeOptions = [5, 8, 10];
const materialImageMap = {
  1: '/covers/pressure_short.png',
  2: '/covers/pressure.png',
  3: '/covers/pressure_short.png',
  4: '/covers/resistor.png',
  5: '/covers/resistor_short.png',
  6: '/covers/lens.png',
  7: '/covers/lens_short.png',
  8: '/covers/pressure_short.png',
};
function normalizeStatus(status) {
  if (status === '已停用' || status === '停用') return '停用';
  return '正常';
}

function getRelatedLessons(materialId) {
  return lessons.filter((lesson) => lesson.materialIds?.includes(materialId));
}

function formatNumber(num) {
  return Number(num || 0).toLocaleString();
}

function getCategoryClass(category) {
  if (category.includes('力学')) return 'equipment-v2-category blue';
  if (category.includes('电学')) return 'equipment-v2-category orange';
  if (category.includes('光学')) return 'equipment-v2-category purple';
  if (category.includes('低成本')) return 'equipment-v2-category green';
  return 'equipment-v2-category gray';
}

function buildInitialEquipmentList() {
  return initialMaterials.map((item) => ({
    ...item,
    imageUrl: item.imageUrl || materialImageMap[item.id] || '/covers/pressure.png',
    status: normalizeStatus(item.status),
    desc:
      item.desc ||
      `适用于初中物理${item.category}教学场景，可配合平台研习课例完成课堂演示、学生观察与实验探究。`,
    usage:
      item.usage ||
      '用于课堂演示、学生分组实验、公开课展示和教研活动。',
    supplierPhone: item.supplierPhone || '400-800-2026',
  }));
}

export default function EquipmentManage() {
  const [equipmentList, setEquipmentList] = useState(buildInitialEquipmentList);
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('全部分类');
  const [status, setStatus] = useState('全部状态');
  const [sortType, setSortType] = useState('default');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [detailEquipment, setDetailEquipment] = useState(null);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [notice, setNotice] = useState('');

  const totalView = equipmentList.reduce(
    (sum, item) => sum + Number(item.viewCount || 0),
    0
  );

  const totalApply = equipmentList.reduce(
    (sum, item) => sum + Number(item.applyCount || 0),
    0
  );

  const totalPurchase = equipmentList.reduce(
    (sum, item) => sum + Number(item.purchaseCount || 0),
    0
  );

  const filteredAndSortedList = useMemo(() => {
    const filtered = equipmentList.filter((item) => {
      const itemStatus = normalizeStatus(item.status);

      const text = [
        item.name,
        item.brand,
        item.category,
        item.desc,
        item.usage,
        itemStatus,
      ].join('');

      const matchKeyword = text.includes(keyword);
      const matchCategory = category === '全部分类' || item.category === category;
      const matchStatus = status === '全部状态' || itemStatus === status;

      return matchKeyword && matchCategory && matchStatus;
    });

    const sorted = [...filtered];

    sorted.sort((a, b) => {
      if (sortType === 'stock_desc') {
        return Number(b.stock || 0) - Number(a.stock || 0);
      }

      if (sortType === 'stock_asc') {
        return Number(a.stock || 0) - Number(b.stock || 0);
      }

      if (sortType === 'price_desc') {
        return Number(b.price || 0) - Number(a.price || 0);
      }

      if (sortType === 'price_asc') {
        return Number(a.price || 0) - Number(b.price || 0);
      }

      if (sortType === 'view_desc') {
        return Number(b.viewCount || 0) - Number(a.viewCount || 0);
      }

      if (sortType === 'apply_desc') {
        return Number(b.applyCount || 0) - Number(a.applyCount || 0);
      }

      if (sortType === 'purchase_desc') {
        return Number(b.purchaseCount || 0) - Number(a.purchaseCount || 0);
      }

      if (sortType === 'lesson_desc') {
        return getRelatedLessons(b.id).length - getRelatedLessons(a.id).length;
      }

      return Number(a.id || 0) - Number(b.id || 0);
    });

    return sorted;
  }, [equipmentList, keyword, category, status, sortType]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedList.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const currentPageList = filteredAndSortedList.slice(
    startIndex,
    startIndex + pageSize
  );

  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(''), 2200);
  };

  const resetPage = () => {
    setCurrentPage(1);
  };

  const handleSaveEquipment = (data) => {
    const cleanData = {
      ...data,
      status: normalizeStatus(data.status),
    };

    delete cleanData.__isEdit;

    setEquipmentList((prev) => {
      const exists = prev.some((item) => item.id === cleanData.id);

      if (exists) {
        return prev.map((item) => (item.id === cleanData.id ? cleanData : item));
      }

      return [cleanData, ...prev];
    });

    setEditingEquipment(null);
    setShowModal(false);
    showNotice(data.__isEdit ? '器材信息已更新' : '器材已新增入库');
  };

  const handleDeleteEquipment = (item) => {
    const ok = window.confirm(`确认删除器材「${item.name}」吗？`);
    if (!ok) return;

    setEquipmentList((prev) => prev.filter((eq) => eq.id !== item.id));

    if (detailEquipment?.id === item.id) {
      setDetailEquipment(null);
    }

    showNotice('器材已删除');
  };

  const handleOpenCreate = () => {
    setEditingEquipment(null);
    setShowModal(true);
  };

  const handleOpenEdit = (item) => {
    setEditingEquipment(item);
    setShowModal(true);
  };

  const handleKeywordChange = (value) => {
    setKeyword(value);
    resetPage();
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    resetPage();
  };

  const handleStatusChange = (value) => {
    setStatus(value);
    resetPage();
  };

  const handleSortChange = (value) => {
    setSortType(value);
    resetPage();
  };

  const handlePageSizeChange = (value) => {
    setPageSize(Number(value));
    setCurrentPage(1);
  };

  return (
    <div className="page-wrap equipment-v2-page">
      <div className="page-head">
        <div>
          <h2>实验器材库</h2>
          <p>管理器材基础信息、库存单价、试用申请、采购意向和关联课例</p>
        </div>

        <button className="primary-btn with-icon" onClick={handleOpenCreate}>
          <PackagePlus size={17} />
          新增器材
        </button>
      </div>

      {notice && <EquipmentToast message={notice} />}

      <div className="equipment-v2-stats">
        <div className="equipment-v2-stat-card">
          <Boxes size={22} />
          <div>
            <span>器材总数</span>
            <strong>{equipmentList.length}</strong>
          </div>
        </div>

        <div className="equipment-v2-stat-card">
          <Eye size={22} />
          <div>
            <span>查看次数</span>
            <strong>{formatNumber(totalView)}</strong>
          </div>
        </div>

        <div className="equipment-v2-stat-card">
          <FlaskConical size={22} />
          <div>
            <span>试用申请</span>
            <strong>{formatNumber(totalApply)}</strong>
          </div>
        </div>

        <div className="equipment-v2-stat-card">
          <ShoppingCart size={22} />
          <div>
            <span>采购意向</span>
            <strong>{formatNumber(totalPurchase)}</strong>
          </div>
        </div>
      </div>

      <section className="panel equipment-v2-panel">
        <div className="equipment-v2-toolbar">
          <div className="admin-search equipment-v2-search">
            <Search size={16} />
            <input
              value={keyword}
              onChange={(e) => handleKeywordChange(e.target.value)}
              placeholder="搜索器材名称、品牌、分类、用途..."
            />
          </div>

          <div className="equipment-v2-controls">
            <select
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value)}
            >
              {categoryOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              {statusOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <select
              value={sortType}
              onChange={(e) => handleSortChange(e.target.value)}
            >
              {sortOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <select
              value={pageSize}
              onChange={(e) => handlePageSizeChange(e.target.value)}
            >
              {pageSizeOptions.map((item) => (
                <option key={item} value={item}>
                  每页 {item} 条
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="equipment-v2-table-wrap">
          <table className="equipment-v2-table">
            <thead>
              <tr>
                <th>器材信息</th>
                <th>分类</th>
                <th>品牌厂家</th>
                <th>库存</th>
                <th>单价</th>
                <th>查看</th>
                <th>试用</th>
                <th>采购</th>
                <th>关联课例</th>
                <th>状态</th>
                <th className="operation-th">操作</th>
              </tr>
            </thead>

            <tbody>
              {currentPageList.map((item) => {
                const relatedLessons = getRelatedLessons(item.id);

                return (
                  <tr key={item.id} onDoubleClick={() => setDetailEquipment(item)}>
                    <td>
                      <div className="equipment-v2-name-cell">
                        <div className="equipment-v2-image">
  {item.imageUrl ? (
    <img src={item.imageUrl} alt={item.name} />
  ) : (
    <FlaskConical size={24} />
  )}
</div>

                        <div>
                          <h4>{item.name}</h4>
                          <p>{item.desc}</p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={getCategoryClass(item.category)}>
                        {item.category}
                      </span>
                    </td>

                    <td>
                      <div className="equipment-v2-brand">
                        <strong>{item.brand}</strong>
                        <span>{item.supplierPhone}</span>
                      </div>
                    </td>

                    <td>
                      <strong>{formatNumber(item.stock)}</strong>
                    </td>

                    <td>
                      <strong>¥{formatNumber(item.price)}</strong>
                    </td>

                    <td>
                      <div className="metric-pill view">
                        <Eye size={14} />
                        {formatNumber(item.viewCount)}
                      </div>
                    </td>

                    <td>
                      <div className="metric-pill apply">
                        <FlaskConical size={14} />
                        {formatNumber(item.applyCount)}
                      </div>
                    </td>

                    <td>
                      <div className="metric-pill purchase">
                        <ShoppingCart size={14} />
                        {formatNumber(item.purchaseCount)}
                      </div>
                    </td>

                    <td>
                      <div className="equipment-v2-lesson-count">
                        <Tags size={14} />
                        {relatedLessons.length}
                      </div>
                    </td>

                    <td>
                      <span
                        className={
                          normalizeStatus(item.status) === '停用'
                            ? 'equipment-v2-status disabled'
                            : 'equipment-v2-status'
                        }
                      >
                        {normalizeStatus(item.status)}
                      </span>
                    </td>

                    <td className="operation-td">
  <div className="equipment-v2-actions colored compact-actions">
    <button
      type="button"
      className="detail"
      title="查看详情"
      onClick={() => setDetailEquipment(item)}
    >
      <Eye size={14} />
    </button>

    <button
      type="button"
      className="edit"
      title="编辑"
      onClick={() => handleOpenEdit(item)}
    >
      <Edit3 size={14} />
    </button>

    <button
      type="button"
      className="delete"
      title="删除"
      onClick={() => handleDeleteEquipment(item)}
    >
      <Trash2 size={14} />
    </button>
  </div>
</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {currentPageList.length === 0 && (
            <div className="table-empty">暂无匹配器材，可以调整筛选条件或新增器材。</div>
          )}
        </div>

        <div className="equipment-v2-pagination">
          <div>
            共 {filteredAndSortedList.length} 条，当前第 {safeCurrentPage} / {totalPages} 页
          </div>

          <div className="pagination-actions">
            <button
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage(1)}
            >
              首页
            </button>

            <button
              type="button"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
            >
              上一页
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .filter((page) => {
                if (totalPages <= 5) return true;
                return Math.abs(page - safeCurrentPage) <= 2;
              })
              .map((page) => (
                <button
                  key={page}
                  type="button"
                  className={page === safeCurrentPage ? 'active' : ''}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}

            <button
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
            >
              下一页
            </button>

            <button
              type="button"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
            >
              尾页
            </button>
          </div>
        </div>
      </section>

      {detailEquipment && (
        <EquipmentDetailModal
          equipment={detailEquipment}
          onClose={() => setDetailEquipment(null)}
        />
      )}

      {showModal && (
        <EquipmentModal
          initialData={editingEquipment}
          onClose={() => {
            setShowModal(false);
            setEditingEquipment(null);
          }}
          onSave={handleSaveEquipment}
        />
      )}
    </div>
  );
}

function EquipmentDetailModal({ equipment, onClose }) {
  const relatedLessons = getRelatedLessons(equipment.id);

  return (
    <div className="modal-mask">
      <div className="equipment-v2-detail-modal">
        <div className="modal-head">
          <div>
            <h3>{equipment.name}</h3>
            <p>{equipment.brand} · {equipment.category}</p>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="equipment-v2-detail-body">
          <div className="equipment-detail-cover">
  {equipment.imageUrl ? (
    <img src={equipment.imageUrl} alt={equipment.name} />
  ) : (
    <FlaskConical size={42} />
  )}
</div>
          <div className="equipment-v2-detail-metrics">
            <div>
              <span>查看次数</span>
              <strong>{formatNumber(equipment.viewCount)}</strong>
            </div>

            <div>
              <span>试用申请</span>
              <strong>{formatNumber(equipment.applyCount)}</strong>
            </div>

            <div>
              <span>采购意向</span>
              <strong>{formatNumber(equipment.purchaseCount)}</strong>
            </div>

            <div>
              <span>关联课例</span>
              <strong>{relatedLessons.length}</strong>
            </div>
          </div>

          <div className="equipment-v2-detail-grid">
            <div>
              <span>库存数量</span>
              <strong>{formatNumber(equipment.stock)}</strong>
            </div>

            <div>
              <span>单价</span>
              <strong>¥{formatNumber(equipment.price)}</strong>
            </div>

            <div>
              <span>状态</span>
              <strong>{normalizeStatus(equipment.status)}</strong>
            </div>

            <div>
              <span>联系电话</span>
              <strong>{equipment.supplierPhone}</strong>
            </div>
          </div>

          <div className="equipment-v2-detail-section">
            <h4>器材介绍</h4>
            <p>{equipment.desc}</p>
          </div>

          <div className="equipment-v2-detail-section">
            <h4>教学使用场景</h4>
            <p>{equipment.usage}</p>
          </div>

          <div className="equipment-v2-detail-section">
            <h4>关联研习课例</h4>

            {relatedLessons.length > 0 ? (
              <div className="equipment-v2-related-list">
                {relatedLessons.map((lesson) => (
                  <div key={lesson.id} className="equipment-v2-related-item">
                    <strong>{lesson.title}</strong>
                    <span>
                      {lesson.teacher} · {lesson.grade} · {lesson.category}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-mini">暂无关联课例</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function EquipmentModal({ initialData, onClose, onSave }) {
  const isEdit = Boolean(initialData);

  const defaultForm = {
    id: Date.now(),
    name: '',
    brand: '',
    category: '力学实验',
    stock: 100,
    price: 99,
    viewCount: 0,
    applyCount: 0,
    purchaseCount: 0,
    status: '正常',
    desc: '',
    usage: '',
    supplierPhone: '400-800-2026',
    imageUrl: '',
  };

  const [form, setForm] = useState(
    initialData
      ? {
          ...defaultForm,
          ...initialData,
          status: normalizeStatus(initialData.status),
        }
      : defaultForm
  );

  const [error, setError] = useState('');
  const handleImageFile = (file) => {
  if (!file) return;

  const url = URL.createObjectURL(file);
  setForm((prev) => ({
    ...prev,
    imageUrl: url,
  }));
};
  const handleSave = () => {
    if (!form.name || !form.brand || !form.category) {
      setError('请填写器材名称、品牌厂家和器材分类。');
      return;
    }

    onSave({
      ...form,
      status: normalizeStatus(form.status),
      stock: Number(form.stock) || 0,
      price: Number(form.price) || 0,
      viewCount: Number(form.viewCount) || 0,
      applyCount: Number(form.applyCount) || 0,
      purchaseCount: Number(form.purchaseCount) || 0,
      __isEdit: isEdit,
    });
  };

  return (
    <div className="modal-mask">
      <div className="equipment-v2-edit-modal">
        <div className="modal-head">
          <div>
            <h3>{isEdit ? '编辑实验器材' : '新增实验器材'}</h3>
            <p>器材信息会作为“器材关联标签”的来源，用于小程序端配套器材展示</p>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="equipment-v2-edit-body">
          <div className="publish-form">
            <label className="equipment-image-uploader">
  <input
    type="file"
    accept="image/*"
    hidden
    onChange={(e) => handleImageFile(e.target.files?.[0])}
  />

  {form.imageUrl ? (
    <img src={form.imageUrl} alt="器材图片" />
  ) : (
    <div className="equipment-image-empty">
      <ImagePlus size={28} />
      <span>上传器材图片</span>
    </div>
  )}

  <div className="equipment-image-mask">
    <ImagePlus size={18} />
    更换图片
  </div>
</label>
            <label>
              器材名称
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="例如：微小压强计"
              />
            </label>

            <div className="form-two">
              <label>
                品牌厂家
                <input
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  placeholder="例如：启明教学仪器"
                />
              </label>

              <label>
                器材分类
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categoryOptions
                    .filter((item) => item !== '全部分类')
                    .map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                </select>
              </label>
            </div>

            <div className="form-two">
              <label>
                库存数量
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                />
              </label>

              <label>
                单价
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                />
              </label>
            </div>

            <div className="form-two">
              <label>
                查看次数
                <input
                  type="number"
                  value={form.viewCount}
                  onChange={(e) => setForm({ ...form, viewCount: e.target.value })}
                />
              </label>

              <label>
                试用申请
                <input
                  type="number"
                  value={form.applyCount}
                  onChange={(e) => setForm({ ...form, applyCount: e.target.value })}
                />
              </label>
            </div>

            <div className="form-two">
              <label>
                采购意向
                <input
                  type="number"
                  value={form.purchaseCount}
                  onChange={(e) =>
                    setForm({ ...form, purchaseCount: e.target.value })
                  }
                />
              </label>

              <label>
                状态
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>正常</option>
                  <option>停用</option>
                </select>
              </label>
            </div>

            <label>
              厂家联系电话
              <input
                value={form.supplierPhone}
                onChange={(e) =>
                  setForm({ ...form, supplierPhone: e.target.value })
                }
              />
            </label>

            <label>
              器材介绍
              <textarea
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
                placeholder="介绍器材的功能、特点和适用实验"
              />
            </label>

            <label>
              教学使用场景
              <textarea
                value={form.usage}
                onChange={(e) => setForm({ ...form, usage: e.target.value })}
                placeholder="例如：适用于课堂演示、分组实验、公开课展示"
              />
            </label>

            {error && <div className="form-error">{error}</div>}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="ghost-btn" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="primary-btn with-icon"
            onClick={handleSave}
          >
            <FileText size={16} />
            {isEdit ? '保存修改' : '确认入库'}
          </button>
        </div>
      </div>
    </div>
  );
}

function EquipmentToast({ message }) {
  return (
    <div className="admin-toast">
      <CheckCircle2 size={18} />
      <span>{message}</span>
    </div>
  );
}