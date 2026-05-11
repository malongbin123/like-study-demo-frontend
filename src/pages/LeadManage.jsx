import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Eye,
  FileText,
  FlaskConical,
  PackageCheck,
  PhoneCall,
  Search,
  ShoppingCart,
  Tags,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { lessons, materials } from '../data/mockData';

const typeOptions = ['全部类型', '免费试用', '采购意向单'];
const statusOptions = ['全部状态', '待处理', '已沟通', '样品已发货', '已达成合作', '已关闭'];
const pageSizeOptions = [5, 8, 10];

const sortOptions = [
  { label: '默认排序', value: 'default' },
  { label: '最新提交优先', value: 'time_desc' },
  { label: '采购金额从高到低', value: 'amount_desc' },
  { label: '器材数量从多到少', value: 'material_desc' },
];

const statusFlow = ['待处理', '已沟通', '样品已发货', '已达成合作'];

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

function getLesson(lessonId) {
  return lessons.find((item) => item.id === lessonId);
}

function getMaterialList(materialIds = []) {
  return materialIds
    .map((id) => materials.find((item) => item.id === id))
    .filter(Boolean);
}

function getMaterialNames(materialIds = []) {
  return getMaterialList(materialIds).map((item) => item.name).join('、');
}

function getMaterialImage(item) {
  return item?.imageUrl || materialImageMap[item?.id] || '/covers/pressure.png';
}

function calcAmount(lead) {
  if (lead.amount) return Number(lead.amount);

  return getMaterialList(lead.materialIds).reduce((sum, item) => {
    const count = Number(item.count || 1);
    return sum + Number(item.price || 0) * count;
  }, 0);
}

function formatAmount(num) {
  return `¥${Number(num || 0).toLocaleString()}`;
}

function getStatusClass(status) {
  if (status === '待处理') return 'lead-status pending';
  if (status === '已沟通') return 'lead-status contacted';
  if (status === '样品已发货') return 'lead-status shipped';
  if (status === '已达成合作') return 'lead-status done';
  if (status === '已关闭') return 'lead-status closed';
  return 'lead-status';
}

function getTypeClass(type) {
  if (type === '免费试用') return 'lead-type trial';
  if (type === '采购意向单') return 'lead-type purchase';
  return 'lead-type';
}

function getRecordStatusText(status) {
  if (status === '待处理') return '等待处理';
  if (status === '已沟通') return '处理中';
  if (status === '样品已发货') return '样品已发货';
  if (status === '已达成合作') return '已完成';
  if (status === '已关闭') return '已关闭';
  return status;
}

function getRecordStatusClass(status) {
  if (status === '待处理') return 'pending';
  if (status === '已沟通') return 'processing';
  if (status === '样品已发货') return 'shipped';
  if (status === '已达成合作') return 'completed';
  if (status === '已关闭') return 'closed';
  return 'pending';
}

function buildInitialLeadList() {
  const lessonA = lessons[0];
  const lessonB = lessons[1] || lessons[0];
  const lessonC = lessons[2] || lessons[0];

  const materialIdsA = materials.slice(0, 3).map((item) => item.id);
  const materialIdsB = materials.slice(3, 5).map((item) => item.id);
  const materialIdsC = materials.slice(5, 8).map((item) => item.id);

  return [
    {
      id: 1,
      type: '免费试用',
      teacherName: '张老师',
      school: '南京市第九中学',
      phone: '138****8899',
      region: '江苏',
      lessonId: lessonA?.id,
      materialIds: materialIdsA,
      status: '待处理',
      followUser: '李运营',
      createdAt: '2026-05-11 09:30',
      amount: 0,
      remark: '希望申请一套课堂演示样品，用于下周八年级物理公开课展示。',
      handleTime: '',
      shipTime: '',
      completeTime: '',
      notes: [
        {
          id: '1-note-1',
          time: '2026-05-11 09:30',
          user: '系统',
          content: '老师在小程序端提交了免费试用申请。',
        },
      ],
    },
    {
      id: 2,
      type: '采购意向单',
      teacherName: '刘老师',
      school: '苏州实验中学',
      phone: '139****6621',
      region: '江苏',
      lessonId: lessonB?.id,
      materialIds: materialIdsB,
      status: '已沟通',
      followUser: '王运营',
      createdAt: '2026-05-10 15:20',
      amount: 3680,
      remark: '学校准备建设电学实验器材包，希望先根据课例生成采购清单。',
      handleTime: '2026-05-10 16:10',
      shipTime: '',
      completeTime: '',
      notes: [
        {
          id: '2-note-1',
          time: '2026-05-10 15:20',
          user: '系统',
          content: '老师在小程序端导出了采购意向单。',
        },
        {
          id: '2-note-2',
          time: '2026-05-10 16:10',
          user: '王运营',
          content: '已电话沟通，老师希望补充报价单和厂家资质。',
        },
      ],
    },
    {
      id: 3,
      type: '免费试用',
      teacherName: '陈老师',
      school: '杭州市育才中学',
      phone: '136****7710',
      region: '浙江',
      lessonId: lessonC?.id,
      materialIds: materialIdsC,
      status: '样品已发货',
      followUser: '李运营',
      createdAt: '2026-05-09 11:05',
      amount: 0,
      remark: '希望申请凸透镜成像实验相关器材，用于校内教研活动。',
      handleTime: '2026-05-09 14:30',
      shipTime: '2026-05-10 09:20',
      completeTime: '',
      notes: [
        {
          id: '3-note-1',
          time: '2026-05-09 11:05',
          user: '系统',
          content: '老师在小程序端提交了免费试用申请。',
        },
        {
          id: '3-note-2',
          time: '2026-05-09 14:30',
          user: '李运营',
          content: '已确认收件地址，样品已安排寄送。',
        },
      ],
    },
    {
      id: 4,
      type: '采购意向单',
      teacherName: '孙老师',
      school: '成都市实验中学',
      phone: '137****2031',
      region: '四川',
      lessonId: lessonA?.id,
      materialIds: [...materialIdsA, ...materialIdsC.slice(0, 1)],
      status: '待处理',
      followUser: '赵运营',
      createdAt: '2026-05-08 17:45',
      amount: 5200,
      remark: '学校准备采购一批力学和光学实验器材，希望平台协助整理采购清单。',
      handleTime: '',
      shipTime: '',
      completeTime: '',
      notes: [
        {
          id: '4-note-1',
          time: '2026-05-08 17:45',
          user: '系统',
          content: '老师在小程序端导出了采购意向单。',
        },
      ],
    },
  ];
}

export default function LeadManage() {
  const [leadList, setLeadList] = useState(buildInitialLeadList);
  const [keyword, setKeyword] = useState('');
  const [type, setType] = useState('全部类型');
  const [status, setStatus] = useState('全部状态');
  const [sortType, setSortType] = useState('default');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const [detailLead, setDetailLead] = useState(null);
  const [progressLead, setProgressLead] = useState(null);
  const [notice, setNotice] = useState('');

  const filteredAndSortedList = useMemo(() => {
    const filtered = leadList.filter((item) => {
      const lesson = getLesson(item.lessonId);

      const text = [
        item.type,
        item.teacherName,
        item.school,
        item.phone,
        item.region,
        item.status,
        item.followUser,
        lesson?.title,
        getMaterialNames(item.materialIds),
        item.remark,
      ].join('');

      const matchKeyword = text.includes(keyword);
      const matchType = type === '全部类型' || item.type === type;
      const matchStatus = status === '全部状态' || item.status === status;

      return matchKeyword && matchType && matchStatus;
    });

    const sorted = [...filtered];

    sorted.sort((a, b) => {
      if (sortType === 'time_desc') {
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      }

      if (sortType === 'amount_desc') {
        return calcAmount(b) - calcAmount(a);
      }

      if (sortType === 'material_desc') {
        return (b.materialIds?.length || 0) - (a.materialIds?.length || 0);
      }

      return Number(a.id || 0) - Number(b.id || 0);
    });

    return sorted;
  }, [leadList, keyword, type, status, sortType]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedList.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * pageSize;
  const currentPageList = filteredAndSortedList.slice(startIndex, startIndex + pageSize);

  const totalTrial = leadList.filter((item) => item.type === '免费试用').length;
  const totalPurchase = leadList.filter((item) => item.type === '采购意向单').length;
  const pendingCount = leadList.filter((item) => item.status === '待处理').length;
  const totalAmount = leadList.reduce((sum, item) => sum + calcAmount(item), 0);

  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(''), 2200);
  };

  const resetPage = () => setCurrentPage(1);

  const handleUpdateLead = (nextLead) => {
    setLeadList((prev) => prev.map((item) => (item.id === nextLead.id ? nextLead : item)));
    setProgressLead(null);
    showNotice('线索推进记录已保存');
  };

  const handleDeleteLead = (lead) => {
    const ok = window.confirm(`确认删除「${lead.teacherName} - ${lead.type}」这条线索吗？`);
    if (!ok) return;

    setLeadList((prev) => prev.filter((item) => item.id !== lead.id));

    if (detailLead?.id === lead.id) setDetailLead(null);
    if (progressLead?.id === lead.id) setProgressLead(null);

    showNotice('线索已删除');
  };

  return (
    <div className="page-wrap lead-page">
      <div className="page-head">
        <div>
          <h2>需求线索中心</h2>
          <p>接收小程序端免费试用申请和采购意向单，统一查看、推进和跟进老师需求</p>
        </div>
      </div>

      {notice && <LeadToast message={notice} />}

      <div className="lead-stat-grid">
        <div className="lead-stat-card">
          <ClipboardList size={22} />
          <div>
            <span>线索总数</span>
            <strong>{leadList.length}</strong>
          </div>
        </div>

        <div className="lead-stat-card">
          <PhoneCall size={22} />
          <div>
            <span>待处理线索</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="lead-stat-card">
          <FlaskConical size={22} />
          <div>
            <span>免费试用</span>
            <strong>{totalTrial}</strong>
          </div>
        </div>

        <div className="lead-stat-card">
          <FileText size={22} />
          <div>
            <span>采购意向</span>
            <strong>{totalPurchase} / {formatAmount(totalAmount)}</strong>
          </div>
        </div>
      </div>

      <section className="panel lead-panel">
        <div className="lead-toolbar">
          <div className="admin-search lead-search">
            <Search size={16} />
            <input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                resetPage();
              }}
              placeholder="搜索老师、学校、电话、课例、器材..."
            />
          </div>

          <div className="lead-controls">
            <select
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                resetPage();
              }}
            >
              {typeOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                resetPage();
              }}
            >
              {statusOptions.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>

            <select
              value={sortType}
              onChange={(e) => {
                setSortType(e.target.value);
                resetPage();
              }}
            >
              {sortOptions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              {pageSizeOptions.map((item) => (
                <option key={item} value={item}>
                  每页 {item} 条
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="lead-table-wrap">
          <table className="lead-table">
            <thead>
              <tr>
                <th>线索信息</th>
                <th>需求类型</th>
                <th>来源课例</th>
                <th>关联器材</th>
                <th>预估金额</th>
                <th>跟进人</th>
                <th>提交时间</th>
                <th>状态</th>
                <th className="operation-th">操作</th>
              </tr>
            </thead>

            <tbody>
              {currentPageList.map((item) => {
                const lesson = getLesson(item.lessonId);
                const materialCount = item.materialIds?.length || 0;

                return (
                  <tr key={item.id} onDoubleClick={() => setDetailLead(item)}>
                    <td>
                      <div className="lead-user-cell">
                        <div className="lead-avatar">
                          <UserRound size={22} />
                        </div>

                        <div>
                          <h4>{item.teacherName}</h4>
                          <p>{item.school}</p>
                          <span>{item.phone} · {item.region}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={getTypeClass(item.type)}>{item.type}</span>
                    </td>

                    <td>
                      <div className="lead-lesson-cell">
                        <strong>{lesson?.title || '未知课例'}</strong>
                        <span>{lesson?.grade} · {lesson?.category}</span>
                      </div>
                    </td>

                    <td>
                      <div className="lead-material-cell">
                        <PackageCheck size={14} />
                        <span>{materialCount} 件</span>
                      </div>
                    </td>

                    <td>
                      <strong>{item.type === '采购意向单' ? formatAmount(calcAmount(item)) : '—'}</strong>
                    </td>

                    <td>{item.followUser}</td>

                    <td>
                      <span className="lead-time">{item.createdAt}</span>
                    </td>

                    <td>
                      <span className={getStatusClass(item.status)}>{item.status}</span>
                    </td>

                    <td className="operation-td">
                      <div className="lead-actions">
                        <button
                          type="button"
                          className="detail"
                          title="查看小程序端详情"
                          onClick={() => setDetailLead(item)}
                        >
                          <Eye size={14} />
                          详情
                        </button>

                        <button
                          type="button"
                          className="next"
                          title="推进线索"
                          onClick={() => setProgressLead(item)}
                        >
                          <CheckCircle2 size={14} />
                          推进
                        </button>

                        <button
                          type="button"
                          className="delete"
                          title="删除"
                          onClick={() => handleDeleteLead(item)}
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
            <div className="table-empty">暂无匹配线索，可以调整筛选条件。</div>
          )}
        </div>

        <LeadPagination
          total={filteredAndSortedList.length}
          currentPage={safeCurrentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </section>

      {detailLead && (
        <LeadDetailModal lead={detailLead} onClose={() => setDetailLead(null)} />
      )}

      {progressLead && (
        <LeadProgressModal
          lead={progressLead}
          onClose={() => setProgressLead(null)}
          onSave={handleUpdateLead}
        />
      )}
    </div>
  );
}

function LeadDetailModal({ lead, onClose }) {
  const lesson = getLesson(lead.lessonId);
  const materialList = getMaterialList(lead.materialIds);

  return (
    <div className="modal-mask">
      <div className="lead-application-modal single">
        <div className="modal-head">
          <div>
            <h3>{lead.type === '免费试用' ? '免费试用申请详情' : '采购意向单详情'}</h3>
            <p>{lead.teacherName} · {lead.school} · {lead.phone}</p>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="lead-application-body single">
          {lead.type === '免费试用' ? (
            <ApplicationRecordReplica lead={lead} lesson={lesson} materialList={materialList} />
          ) : (
            <PurchasePageReplica lead={lead} lesson={lesson} materialList={materialList} />
          )}
        </div>
      </div>
    </div>
  );
}

function ApplicationRecordReplica({ lead, lesson, materialList }) {
  const statusText = getRecordStatusText(lead.status);
  const statusCls = getRecordStatusClass(lead.status);

  return (
    <div className="mini-record-page clean">
      

      <div className="record-card">
        <div className="record-card-head">
          <h2>{lesson?.title || '未知课例'}</h2>
          <div>
            <span>申请时间：{lead.createdAt || '—'}</span>
            <em className={`record-status ${statusCls}`}>{statusText}</em>
          </div>
        </div>

        <RecordRow label="申请人姓名" value={lead.teacherName} />
        <RecordRow label="所在学校" value={lead.school} />
        <RecordRow label="联系电话" value={lead.phone} />
        <RecordRow label="所在地区" value={lead.region} />

        {lead.remark && (
          <div className="record-remark">
            <span>备注</span>
            <p>{lead.remark}</p>
          </div>
        )}
      </div>

      <div className="record-card">
        <h3 className="record-section-title">申请器材清单</h3>

        <div className="record-material-list">
          {materialList.map((item) => (
            <div key={item.id} className="record-material-item with-image">
              <div className="record-material-img">
                <img src={getMaterialImage(item)} alt={item.name} />
              </div>

              <div className="record-material-info">
                <h4>{item.name}</h4>
                <p>{item.usage || item.category || item.brand}</p>
              </div>

              <span>×{item.count || 1}</span>
            </div>
          ))}
        </div>

        <div className="record-total-row">
          <span>总计器材</span>
          <strong>{materialList.length}件</strong>
        </div>
      </div>
    </div>
  );
}

function PurchasePageReplica({ lead, lesson, materialList }) {
  return (
    <div className="purchase-replica-page clean">
      

      

      <div className="purchase-replica-card">
        <div className="purchase-lesson-head">
          <h2>{lesson?.title || '未知课例'}</h2>
          <p>
            {lesson?.grade} · {(lesson?.tags || [lesson?.category])
              .filter(Boolean)
              .slice(0, 3)
              .join(' · ')}
          </p>
        </div>

        <h3 className="purchase-list-title">
          <Tags size={14} />
          采购清单摘要
        </h3>

        <div className="purchase-material-summary">
          {materialList.map((item) => (
            <div key={item.id} className="purchase-material-summary-item with-image">
              <div className="purchase-material-img">
                <img src={getMaterialImage(item)} alt={item.name} />
              </div>

              <div>
                <p>{item.name}</p>
                <span>{item.usage || item.category || item.brand}</span>
              </div>

              <strong>×{item.count || 1}</strong>
            </div>
          ))}
        </div>

        <div className="purchase-total-summary">
          <span>总计</span>
          <strong>{materialList.length} 件器材</strong>
        </div>
      </div>

      <div className="purchase-replica-card purchase-school-card">
        <h3>提交信息</h3>

        <div className="purchase-school-row">
          <span>申请学校</span>
          <strong>{lead.school}</strong>
        </div>

        <div className="purchase-school-row">
          <span>申请教师</span>
          <strong>{lead.teacherName}</strong>
        </div>

        <div className="purchase-school-row">
          <span>联系电话</span>
          <strong>{lead.phone}</strong>
        </div>

        <div className="purchase-school-row">
          <span>所在地区</span>
          <strong>{lead.region}</strong>
        </div>

        {lead.remark && (
          <div className="purchase-school-remark">
            <span>备注</span>
            <p>{lead.remark}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function LeadProgressModal({ lead, onClose, onSave }) {
  const [nextStatus, setNextStatus] = useState(lead.status || '待处理');
  const [note, setNote] = useState('');
  const [followUser, setFollowUser] = useState(lead.followUser || '李运营');
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!note.trim()) {
      setError('请填写本次沟通备注。');
      return;
    }

    const now = new Date().toLocaleString();

    const nextLead = {
      ...lead,
      status: nextStatus,
      followUser,
      handleTime: lead.handleTime || (nextStatus === '已沟通' ? now : lead.handleTime),
      shipTime: lead.shipTime || (nextStatus === '样品已发货' ? now : lead.shipTime),
      completeTime: lead.completeTime || (nextStatus === '已达成合作' ? now : lead.completeTime),
      notes: [
        ...(lead.notes || []),
        {
          id: Date.now(),
          time: now,
          user: followUser,
          content: `状态更新为「${nextStatus}」：${note.trim()}`,
        },
      ],
    };

    onSave(nextLead);
  };

  return (
    <div className="modal-mask">
      <div className="lead-progress-modal">
        <div className="modal-head">
          <div>
            <h3>推进线索</h3>
            <p>每次修改进度时，都需要记录本次沟通备注</p>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="lead-progress-body">
          <div className="progress-lead-summary">
            <div>
              <h4>{lead.teacherName} · {lead.type}</h4>
              <p>{lead.school} · {lead.phone}</p>
            </div>

            <span className={getStatusClass(lead.status)}>{lead.status}</span>
          </div>

          <div className="lead-status-flow">
            {statusFlow.map((item, index) => {
              const activeIndex = statusFlow.indexOf(nextStatus);
              const isActive = index <= activeIndex;

              return (
                <button
                  type="button"
                  key={item}
                  className={isActive ? 'flow-step active' : 'flow-step'}
                  onClick={() => setNextStatus(item)}
                >
                  <span>{index + 1}</span>
                  <strong>{item}</strong>
                </button>
              );
            })}
          </div>

          <div className="lead-form-grid progress-form">
            <label>
              本次状态
              <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
                {statusOptions
                  .filter((item) => item !== '全部状态')
                  .map((item) => (
                    <option key={item}>{item}</option>
                  ))}
              </select>
            </label>

            <label>
              跟进人
              <input value={followUser} onChange={(e) => setFollowUser(e.target.value)} />
            </label>
          </div>

          <div className="lead-progress-note">
            <label>
              本次沟通备注
              <textarea
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setError('');
                }}
                placeholder="例如：已电话联系老师，确认样品寄送地址；老师希望下周公开课前收到器材。"
              />
            </label>
          </div>

          <div className="lead-detail-section">
            <h4>历史跟进记录</h4>

            <div className="lead-note-list">
              {(lead.notes || []).map((item) => (
                <div key={item.id} className="lead-note-item">
                  <div>
                    <strong>{item.user}</strong>
                    <span>{item.time}</span>
                  </div>
                  <p>{item.content}</p>
                </div>
              ))}
            </div>
          </div>

          {error && <div className="form-error">{error}</div>}
        </div>

        <div className="modal-footer">
          <button type="button" className="ghost-btn" onClick={onClose}>
            取消
          </button>

          <button type="button" className="primary-btn with-icon" onClick={handleSave}>
            <CheckCircle2 size={16} />
            保存推进记录
          </button>
        </div>
      </div>
    </div>
  );
}

function RecordRow({ label, value }) {
  return (
    <div className="record-row">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

function LeadPagination({ total, currentPage, totalPages, onPageChange }) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter((page) => {
    if (totalPages <= 5) return true;
    return Math.abs(page - currentPage) <= 2;
  });

  return (
    <div className="lead-pagination">
      <div>
        共 {total} 条，当前第 {currentPage} / {totalPages} 页
      </div>

      <div className="pagination-actions">
        <button type="button" disabled={currentPage <= 1} onClick={() => onPageChange(1)}>
          首页
        </button>

        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        >
          上一页
        </button>

        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className={page === currentPage ? 'active' : ''}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        >
          下一页
        </button>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(totalPages)}
        >
          尾页
        </button>
      </div>
    </div>
  );
}

function LeadToast({ message }) {
  return (
    <div className="admin-toast">
      <CheckCircle2 size={18} />
      <span>{message}</span>
    </div>
  );
}