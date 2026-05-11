import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Boxes,
  CheckCircle2,
  Clock3,
  Edit3,
  Eye,
  Film,
  ImagePlus,
  Play,
  Save,
  Scissors,
  Search,
  Tags,
  Trash2,
  UploadCloud,
  Video,
  X,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import {
  highlightTagOptions,
  knowledgeTagOptions,
  materials,
  sourceVideos,
} from '../data/mockData';

function formatTime(seconds) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const min = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
  const sec = String(safeSeconds % 60).padStart(2, '0');
  return `${min}:${sec}`;
}

function formatHeat(num) {
  if (num >= 10000) return `${(num / 10000).toFixed(1)}w`;
  return String(num || 0);
}

function getMaterialNames(ids = []) {
  return ids
    .map((id) => materials.find((item) => item.id === id)?.name)
    .filter(Boolean);
}

function getTagClass(tag) {
  if (tag.includes('国家') || tag.includes('中考')) return 'tag-blue';
  if (tag.includes('力学') || tag.includes('光学') || tag.includes('电学')) return 'tag-indigo';
  if (tag.includes('低成本') || tag.includes('创新')) return 'tag-green';
  if (tag.includes('易错')) return 'tag-orange';
  if (tag.includes('互动') || tag.includes('改进')) return 'tag-purple';
  return 'tag-blue';
}
const contentPageSizeOptions = [5, 8, 10];
function buildInitialLongVideos() {
  return sourceVideos.map((item) => ({
    ...item,
    status: item.status || '已入库',
    createdAt: item.createdAt || '2026-05-11',
  }));
}

function buildInitialShortVideos() {
  return sourceVideos.map((video) => {
    const clip = video.suggestedClips?.[0] || { start: 0, end: 90 };

    return {
      id: video.id,
      sourceId: video.id,
      title: video.subjectTitle,
      sourceTitle: video.title,
      teacher: video.teacher,
      school: video.school,
      knowledgeTag: video.knowledgeTag,
      type: video.type,
      highlightTags: video.highlightTags || [],
      materialIds: video.defaultMaterialIds || [],
      start: clip.start,
      end: clip.end,
      coverUrl: video.shortCoverUrl || video.coverUrl,
      status: '已发布',
      createdAt: '2026-05-11',
      heat: video.id === 1 ? 23800 : video.id === 2 ? 18600 : 15420,
    };
  });
}

export default function ContentManage() {
  const [activeTab, setActiveTab] = useState('source');
  const [keyword, setKeyword] = useState('');
  const [longVideos, setLongVideos] = useState(buildInitialLongVideos);
  const [shortVideos, setShortVideos] = useState(buildInitialShortVideos);
  const [editingSource, setEditingSource] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [longVideoEditData, setLongVideoEditData] = useState(null);
  const [shortVideoEditData, setShortVideoEditData] = useState(null);
  const [notice, setNotice] = useState('');
  const [longVideoPage, setLongVideoPage] = useState(1);
  const [shortVideoPage, setShortVideoPage] = useState(1);
  const [contentPageSize, setContentPageSize] = useState(5);

  const filteredLongVideos = useMemo(() => {
    return longVideos.filter((item) => {
      const text = [
        item.title,
        item.subjectTitle,
        item.teacher,
        item.school,
        item.knowledgeTag,
        item.type,
        item.status,
        ...item.highlightTags,
        ...getMaterialNames(item.defaultMaterialIds),
      ].join('');

      return text.includes(keyword);
    });
  }, [keyword, longVideos]);

  const filteredShortVideos = useMemo(() => {
    return shortVideos.filter((item) => {
      const text = [
        item.title,
        item.sourceTitle,
        item.teacher,
        item.school,
        item.knowledgeTag,
        item.type,
        item.status,
        ...item.highlightTags,
        ...getMaterialNames(item.materialIds),
      ].join('');

      return text.includes(keyword);
    });
  }, [keyword, shortVideos]);
  const longVideoTotalPages = Math.max(
  1,
  Math.ceil(filteredLongVideos.length / contentPageSize)
 );

 const shortVideoTotalPages = Math.max(
  1,
  Math.ceil(filteredShortVideos.length / contentPageSize)
 );

 const safeLongVideoPage = Math.min(longVideoPage, longVideoTotalPages);
 const safeShortVideoPage = Math.min(shortVideoPage, shortVideoTotalPages);

 const currentLongVideos = filteredLongVideos.slice(
  (safeLongVideoPage - 1) * contentPageSize,
  safeLongVideoPage * contentPageSize
 );

 const currentShortVideos = filteredShortVideos.slice(
  (safeShortVideoPage - 1) * contentPageSize,
  safeShortVideoPage * contentPageSize
 );

const activeTotal = activeTab === 'source'
  ? filteredLongVideos.length
  : filteredShortVideos.length;

const activeCurrentPage = activeTab === 'source'
  ? safeLongVideoPage
  : safeShortVideoPage;

const activeTotalPages = activeTab === 'source'
  ? longVideoTotalPages
  : shortVideoTotalPages;

const handlePageChange = (page) => {
  if (activeTab === 'source') {
    setLongVideoPage(page);
  } else {
    setShortVideoPage(page);
  }
 };
  const showNotice = (text) => {
    setNotice(text);
    setTimeout(() => setNotice(''), 2200);
  };

  const handleSaveLongVideo = (video) => {
    setLongVideos((prev) => {
      const exists = prev.some((item) => item.id === video.id);
      const cleanVideo = { ...video };
      delete cleanVideo.__isEdit;

      if (exists) {
        return prev.map((item) => (item.id === video.id ? cleanVideo : item));
      }

      return [cleanVideo, ...prev];
    });

    setUploadModalOpen(false);
    setLongVideoEditData(null);
    showNotice(video.__isEdit ? '长视频素材已更新' : '长视频素材上传成功');
  };

  const handleDeleteLongVideo = (video) => {
    const ok = window.confirm(
      `确认删除「${video.title}」吗？删除后，该长视频关联生成的短视频也会从演示数据中移除。`
    );
    if (!ok) return;

    setLongVideos((prev) => prev.filter((item) => item.id !== video.id));
    setShortVideos((prev) => prev.filter((item) => item.sourceId !== video.id));
    showNotice('长视频素材已删除');
  };

  const handlePublishShortVideo = (newVideo) => {
    setShortVideos((prev) => [newVideo, ...prev]);
    setActiveTab('short');
    setEditingSource(null);
    showNotice('短视频发布成功');
  };

  const handleUpdateShortVideo = (video) => {
    setShortVideos((prev) => prev.map((item) => (item.id === video.id ? video : item)));
    setShortVideoEditData(null);
    showNotice('短视频内容已更新');
  };

  const handleDeleteShortVideo = (video) => {
    const ok = window.confirm(`确认删除短视频「${video.title}」吗？`);
    if (!ok) return;

    setShortVideos((prev) => prev.filter((item) => item.id !== video.id));
    showNotice('短视频内容已删除');
  };
  const handleKeywordChange = (value) => {
  setKeyword(value);
  setLongVideoPage(1);
  setShortVideoPage(1);
  };
 const handlePageSizeChange = (value) => {
  setContentPageSize(Number(value));
  setLongVideoPage(1);
  setShortVideoPage(1);
 };
  return (
    <div className="page-wrap">
      <div className="page-head">
        <div>
          <h2>研习内容加工台</h2>
          <p>管理完整说课录像，并将其剪辑发布为 1-3 分钟研习短视频</p>
        </div>

        <button className="primary-btn with-icon" onClick={() => setUploadModalOpen(true)}>
          <UploadCloud size={17} />
          上传长视频素材
        </button>
      </div>

      {notice && <Toast message={notice} />}

      <div className="clip-stat-grid">
        <div className="clip-stat-card soft-blue">
          <Film size={24} />
          <div>
            <span>长视频素材</span>
            <strong>{longVideos.length}</strong>
          </div>
        </div>

        <div className="clip-stat-card soft-green">
          <Scissors size={24} />
          <div>
            <span>短视频内容</span>
            <strong>{shortVideos.length}</strong>
          </div>
        </div>

        <div className="clip-stat-card soft-purple">
          <Tags size={24} />
          <div>
            <span>知识点标签</span>
            <strong>{knowledgeTagOptions.length}</strong>
          </div>
        </div>

        <div className="clip-stat-card soft-orange">
          <Boxes size={24} />
          <div>
            <span>器材库标签</span>
            <strong>{materials.length}</strong>
          </div>
        </div>
      </div>

      <section className="panel content-library-panel">
        <div className="library-top">
  <div className="library-tabs">
    <button
      type="button"
      className={activeTab === 'source' ? 'library-tab active' : 'library-tab'}
      onClick={() => setActiveTab('source')}
    >
      <Film size={17} />
      长视频素材库
    </button>

    <button
      type="button"
      className={activeTab === 'short' ? 'library-tab active' : 'library-tab'}
      onClick={() => setActiveTab('short')}
    >
      <Video size={17} />
      短视频内容库
    </button>
  </div>

  <div className="library-tools">
    <div className="admin-search small">
      <Search size={16} />
      <input
        value={keyword}
        onChange={(e) => handleKeywordChange(e.target.value)}
        placeholder="搜索标题、教师、知识点、器材..."
      />
    </div>

    <select
      className="library-page-size"
      value={contentPageSize}
      onChange={(e) => handlePageSizeChange(e.target.value)}
    >
      {contentPageSizeOptions.map((item) => (
        <option key={item} value={item}>
          每页 {item} 条
        </option>
      ))}
    </select>
  </div>
</div>

        {activeTab === 'source' ? (
  <SourceVideoTable
    data={currentLongVideos}
    onClip={(video) => setEditingSource(video)}
    onEdit={(video) => setLongVideoEditData(video)}
    onDelete={handleDeleteLongVideo}
  />
) : (
  <ShortVideoTable
    data={currentShortVideos}
    onEdit={(video) => setShortVideoEditData(video)}
    onDelete={handleDeleteShortVideo}
  />
)}

<ContentPagination
  total={activeTotal}
  currentPage={activeCurrentPage}
  totalPages={activeTotalPages}
  onPageChange={handlePageChange}
/>
      </section>

      {uploadModalOpen && (
        <LongVideoModal
          onClose={() => setUploadModalOpen(false)}
          onSave={handleSaveLongVideo}
        />
      )}

      {longVideoEditData && (
        <LongVideoModal
          initialData={longVideoEditData}
          onClose={() => setLongVideoEditData(null)}
          onSave={handleSaveLongVideo}
        />
      )}

      {editingSource && (
        <ClipPublishModal
          source={editingSource}
          onClose={() => setEditingSource(null)}
          onPublish={handlePublishShortVideo}
        />
      )}

      {shortVideoEditData && (
        <ShortVideoEditModal
          video={shortVideoEditData}
          onClose={() => setShortVideoEditData(null)}
          onSave={handleUpdateShortVideo}
        />
      )}
    </div>
  );
}

function SourceVideoTable({ data, onClip, onEdit, onDelete }) {
  return (
    <div className="library-table-wrap">
      <table className="admin-table admin-resource-table">
        <thead>
          <tr>
            <th>长视频素材</th>
            <th>默认短片标题</th>
            <th>知识点标签</th>
            <th>亮点标签</th>
            <th>默认关联器材</th>
            <th>时长</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="source-table-cell">
                  {item.coverUrl ? (
                    <img src={item.coverUrl} alt={item.title} />
                  ) : (
                    <div className="cover-placeholder">
                      <Film size={22} />
                    </div>
                  )}

                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.teacher} · {item.school}</p>
                  </div>
                </div>
              </td>

              <td>
                <strong>{item.subjectTitle}</strong>
              </td>

              <td>
                <span className="knowledge-pill">{item.knowledgeTag}</span>
              </td>

              <td>
                <div className="tag-wrap">
                  {(item.highlightTags || []).map((tag) => (
                    <span key={tag} className={`mini-tag ${getTagClass(tag)}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </td>

              <td>
                <div className="material-cell">
                  <Boxes size={14} />
                  {(item.defaultMaterialIds || []).length} 件
                </div>
              </td>

              <td>
                <strong>{item.durationText}</strong>
              </td>

              <td>
                <StatusBadge status={item.status} />
              </td>

              <td>
                <div className="table-actions">
                  <button
                    type="button"
                    className="table-action-btn primary-action"
                    onClick={() => onClip(item)}
                  >
                    <Scissors size={15} />
                    剪辑发布
                  </button>

                  <button
                    type="button"
                    className="icon-action-btn edit"
                    onClick={() => onEdit(item)}
                  >
                    <Edit3 size={15} />
                  </button>

                  <button
                    type="button"
                    className="icon-action-btn danger"
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && <div className="table-empty">暂无匹配的长视频素材</div>}
    </div>
  );
}

function ShortVideoTable({ data, onEdit, onDelete }) {
  return (
    <div className="library-table-wrap">
      <table className="admin-table admin-resource-table">
        <thead>
          <tr>
            <th>短视频内容</th>
            <th>来源长视频</th>
            <th>剪辑时间段</th>
            <th>知识点标签</th>
            <th>亮点标签</th>
            <th>器材关联</th>
            <th>热度</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>

        <tbody>
          {data.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="published-clip-cell">
                  {item.coverUrl ? (
                    <img src={item.coverUrl} alt={item.title} />
                  ) : (
                    <div className="short-cover-placeholder">
                      <Video size={20} />
                    </div>
                  )}

                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.teacher} · {item.school}</p>
                  </div>
                </div>
              </td>

              <td>
                <span className="source-name-text">{item.sourceTitle}</span>
              </td>

              <td>
                <strong>
                  {formatTime(item.start)} - {formatTime(item.end)}
                </strong>
              </td>

              <td>
                <span className="knowledge-pill">{item.knowledgeTag}</span>
              </td>

              <td>
                <div className="tag-wrap">
                  {(item.highlightTags || []).map((tag) => (
                    <span key={tag} className={`mini-tag ${getTagClass(tag)}`}>
                      {tag}
                    </span>
                  ))}
                </div>
              </td>

              <td>
                <div className="material-cell">
                  <Boxes size={14} />
                  {(item.materialIds || []).length} 件
                </div>
              </td>

              <td>
                <div className="heat-cell">
                  <Eye size={14} />
                  {formatHeat(item.heat)}
                </div>
              </td>

              <td>
                <StatusBadge status={item.status} />
              </td>

              <td>
                <div className="table-actions">
                  <button
                    type="button"
                    className="icon-action-btn edit"
                    onClick={() => onEdit(item)}
                  >
                    <Edit3 size={15} />
                  </button>

                  <button
                    type="button"
                    className="icon-action-btn danger"
                    onClick={() => onDelete(item)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {data.length === 0 && <div className="table-empty">暂无匹配的短视频内容</div>}
    </div>
  );
}

function LongVideoModal({ initialData, onClose, onSave }) {
  const isEdit = Boolean(initialData);

  const emptyForm = {
    id: Date.now(),
    key: `upload_${Date.now()}`,
    title: '',
    subjectTitle: '',
    teacher: '',
    school: '',
    videoUrl: '',
    coverUrl: '',
    shortCoverUrl: '',
    durationText: '00:00',
    grade: '八年级下册',
    knowledge: '压强与浮力',
    knowledgeTag: knowledgeTagOptions[0] || '',
    type: '名师创新实验',
    highlightTags: [],
    defaultMaterialIds: [],
    status: '已入库',
    createdAt: new Date().toLocaleDateString(),
  };

  const [form, setForm] = useState(
    initialData
      ? {
          ...emptyForm,
          ...initialData,
          defaultMaterialIds: initialData.defaultMaterialIds || [],
          highlightTags: initialData.highlightTags || [],
        }
      : emptyForm
  );
  const [videoFileName, setVideoFileName] = useState('');
  const [coverFileName, setCoverFileName] = useState('');
  const [error, setError] = useState('');

  const handleVideoFile = (file) => {
    if (!file) return;

    const url = URL.createObjectURL(file);
    setVideoFileName(file.name);
    setForm((prev) => ({
      ...prev,
      videoUrl: url,
      title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
    }));

    const tempVideo = document.createElement('video');
    tempVideo.preload = 'metadata';
    tempVideo.src = url;

    tempVideo.onloadedmetadata = () => {
      setForm((prev) => ({
        ...prev,
        durationText: formatTime(tempVideo.duration),
      }));
    };
  };

  const handleCoverFile = (file) => {
    if (!file) return;

    const url = URL.createObjectURL(file);
    setCoverFileName(file.name);
    setForm((prev) => ({
      ...prev,
      coverUrl: url,
      shortCoverUrl: prev.shortCoverUrl || url,
    }));
  };

  const toggleHighlightTag = (tag) => {
    setForm((prev) => {
      const exists = prev.highlightTags.includes(tag);
      return {
        ...prev,
        highlightTags: exists
          ? prev.highlightTags.filter((item) => item !== tag)
          : [...prev.highlightTags, tag],
      };
    });
  };

  const toggleMaterial = (id) => {
    setForm((prev) => {
      const exists = prev.defaultMaterialIds.includes(id);
      return {
        ...prev,
        defaultMaterialIds: exists
          ? prev.defaultMaterialIds.filter((item) => item !== id)
          : [...prev.defaultMaterialIds, id],
      };
    });
  };

  const handleSave = () => {
    if (!form.videoUrl) {
      setError('请先选择一个长视频文件。');
      return;
    }

    if (!form.title || !form.subjectTitle || !form.teacher || !form.school) {
      setError('请填写完整的视频标题、默认短片标题、教师和学校信息。');
      return;
    }

    onSave({
      ...form,
      __isEdit: isEdit,
      shortCoverUrl: form.shortCoverUrl || form.coverUrl,
    });
  };

  return (
    <div className="modal-mask">
      <div className="resource-modal">
        <div className="modal-head">
          <div>
            <h3>{isEdit ? '编辑长视频素材' : '上传长视频素材'}</h3>
            <p>长视频作为剪辑来源，后续可以生成多个 1-3 分钟研习短视频</p>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="resource-modal-body">
          <section className="upload-side">
            <label className="file-drop-zone">
              <input
                type="file"
                accept="video/*"
                hidden
                onChange={(e) => handleVideoFile(e.target.files?.[0])}
              />
              <UploadCloud size={38} />
              <strong>{videoFileName || (form.videoUrl ? '已选择长视频文件' : '选择长视频文件')}</strong>
              <span>支持 mp4 / mov / webm，本 demo 使用浏览器本地预览</span>
            </label>

            {form.videoUrl && (
              <video
                className="upload-preview-video"
                src={form.videoUrl}
                controls
                poster={form.coverUrl}
              />
            )}

            <label className="cover-upload-zone">
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(e) => handleCoverFile(e.target.files?.[0])}
              />
              {form.coverUrl ? (
                <img src={form.coverUrl} alt="封面预览" />
              ) : (
                <div>
                  <ImagePlus size={28} />
                  <span>上传长视频封面</span>
                </div>
              )}
            </label>

            {coverFileName && <p className="upload-file-name">封面：{coverFileName}</p>}

            <div className="upload-demo-tip">
              说明：当前是纯前端演示模式，上传的视频和图片只在本次页面会话中可用，刷新后不会持久保存。
            </div>
          </section>

          <section className="form-side">
            <div className="publish-form">
              <label>
                长视频素材标题
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="例如：大气压强实验完整说课视频"
                />
              </label>

              <label>
                默认短片标题
                <input
                  value={form.subjectTitle}
                  onChange={(e) => setForm({ ...form, subjectTitle: e.target.value })}
                  placeholder="例如：巧妙利用矿泉水瓶展示大气压强"
                />
              </label>

              <div className="form-two">
                <label>
                  主讲教师
                  <input
                    value={form.teacher}
                    onChange={(e) => setForm({ ...form, teacher: e.target.value })}
                    placeholder="例如：王老师"
                  />
                </label>

                <label>
                  学校
                  <input
                    value={form.school}
                    onChange={(e) => setForm({ ...form, school: e.target.value })}
                    placeholder="例如：南京市第九中学"
                  />
                </label>
              </div>

              <div className="form-two">
                <label>
                  视频时长
                  <input
                    value={form.durationText}
                    onChange={(e) => setForm({ ...form, durationText: e.target.value })}
                  />
                </label>

                <label>
                  状态
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                  >
                    <option>已入库</option>
                    <option>待处理</option>
                    <option>已下架</option>
                  </select>
                </label>
              </div>

              <label>
                知识点标签
                <select
                  value={form.knowledgeTag}
                  onChange={(e) => setForm({ ...form, knowledgeTag: e.target.value })}
                >
                  {knowledgeTagOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                内容类型
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option>名师创新实验</option>
                  <option>中考必做实验</option>
                  <option>低成本自制教具</option>
                </select>
              </label>

              <TagSelector selected={form.highlightTags} onToggle={toggleHighlightTag} />

              <MaterialSelector
                selected={form.defaultMaterialIds}
                onToggle={toggleMaterial}
                title="默认器材关联标签"
              />

              {error && <div className="form-error">{error}</div>}
            </div>
          </section>
        </div>

        <div className="modal-footer">
          <button type="button" className="ghost-btn" onClick={onClose}>
            取消
          </button>
          <button type="button" className="primary-btn with-icon" onClick={handleSave}>
            <Save size={16} />
            {isEdit ? '保存修改' : '确认上传'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ClipPublishModal({ source, onClose, onPublish }) {
  const videoRef = useRef(null);
  const initializedRef = useRef(false);

  const [clipStart, setClipStart] = useState(0);
  const [clipEnd, setClipEnd] = useState(10);
  const [duration, setDuration] = useState(0);
  const [playhead, setPlayhead] = useState(0);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [clipGenerated, setClipGenerated] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    title: source.subjectTitle,
    teacher: source.teacher,
    school: source.school,
    knowledgeTag: source.knowledgeTag,
    type: source.type,
    highlightTags: source.highlightTags || [],
    materialIds: source.defaultMaterialIds || [],
    status: '已发布',
  });

  useEffect(() => {
    initializedRef.current = false;
    setClipStart(0);
    setClipEnd(10);
    setDuration(0);
    setPlayhead(0);
    setIsPreviewing(false);
    setClipGenerated(false);
    setError('');
  }, [source.id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const initByRealDuration = () => {
      const realDuration = Number.isFinite(video.duration) ? video.duration : 0;

      if (realDuration <= 0) return;

      setDuration(realDuration);

      if (!initializedRef.current) {
        const defaultEnd = Math.min(90, realDuration);
        setClipStart(0);
        setClipEnd(defaultEnd);
        setPlayhead(0);
        video.currentTime = 0;
        initializedRef.current = true;
      }
    };

    const handleTimeUpdate = () => {
      const current = video.currentTime || 0;
      setPlayhead(current);

      if (isPreviewing && current >= clipEnd) {
        video.pause();
        setIsPreviewing(false);
        video.currentTime = clipEnd;
        setPlayhead(clipEnd);
      }
    };

    const handlePause = () => {
      if (isPreviewing) {
        setIsPreviewing(false);
      }
    };

    video.addEventListener('loadedmetadata', initByRealDuration);
    video.addEventListener('durationchange', initByRealDuration);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('pause', handlePause);

    if (video.readyState >= 1) {
      initByRealDuration();
    }

    return () => {
      video.removeEventListener('loadedmetadata', initByRealDuration);
      video.removeEventListener('durationchange', initByRealDuration);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('pause', handlePause);
    };
  }, [clipEnd, isPreviewing, source.videoUrl]);

  const selectedMaterialList = materials.filter((item) => form.materialIds.includes(item.id));

  const getSafeDuration = () => {
    const video = videoRef.current;
    if (duration > 0) return duration;
    if (video && Number.isFinite(video.duration) && video.duration > 0) return video.duration;
    return 1;
  };

  const normalizeRange = (start, end) => {
    const maxDuration = getSafeDuration();
    const safeStart = Math.max(0, Math.min(start, maxDuration - 1));
    const safeEnd = Math.max(safeStart + 1, Math.min(end, maxDuration));

    return {
      start: safeStart,
      end: safeEnd,
    };
  };

  const seekTo = (time) => {
    const video = videoRef.current;
    const maxDuration = getSafeDuration();
    const safeTime = Math.max(0, Math.min(time, maxDuration));

    setPlayhead(safeTime);

    if (video) {
      video.currentTime = safeTime;
    }
  };

  const setCurrentAsStart = () => {
    const range = normalizeRange(playhead, clipEnd);
    setClipStart(range.start);
    setClipEnd(range.end);
    setClipGenerated(false);
    setError('');
  };

  const setCurrentAsEnd = () => {
    const range = normalizeRange(clipStart, playhead);
    setClipStart(range.start);
    setClipEnd(range.end);
    setClipGenerated(false);
    setError('');
  };

  const updateStartByTimeline = (time) => {
    const range = normalizeRange(time, clipEnd);
    setClipStart(range.start);
    setClipEnd(range.end);
    setClipGenerated(false);
    setError('');
  };

  const updateEndByTimeline = (time) => {
    const range = normalizeRange(clipStart, time);
    setClipStart(range.start);
    setClipEnd(range.end);
    setClipGenerated(false);
    setError('');
  };

  const handlePreviewClip = async () => {
    const video = videoRef.current;
    if (!video) return;

    const maxDuration = getSafeDuration();
    const range = normalizeRange(clipStart, clipEnd);

    if (range.end <= range.start || maxDuration <= 1) {
      setError('视频时长读取异常，请确认视频文件可以正常播放。');
      return;
    }

    setClipStart(range.start);
    setClipEnd(range.end);
    setError('');

    video.pause();
    video.currentTime = range.start;
    setPlayhead(range.start);
    setIsPreviewing(true);

    try {
      await video.play();
    } catch {
      setIsPreviewing(false);
      setError('浏览器阻止了自动播放，请先点击视频播放器播放一次。');
    }
  };

  const handleGenerateClip = () => {
  const video = videoRef.current;

  const currentDuration =
    duration > 0
      ? duration
      : video && Number.isFinite(video.duration) && video.duration > 0
        ? video.duration
        : Math.max(clipEnd, 1);

  const safeStart = Math.max(0, Math.min(clipStart, currentDuration - 1));
  const safeEnd = Math.max(safeStart + 1, Math.min(clipEnd, currentDuration));

  if (safeEnd <= safeStart) {
    setError('剪辑区间异常，请重新设置入点和出点。');
    return;
  }

  if (video) {
    video.pause();
    video.currentTime = safeStart;
  }

  setDuration(currentDuration);
  setClipStart(safeStart);
  setClipEnd(safeEnd);
  setPlayhead(safeStart);
  setIsPreviewing(false);
  setError('');
  setClipGenerated(true);
};

  const toggleHighlightTag = (tag) => {
    setForm((prev) => {
      const exists = prev.highlightTags.includes(tag);

      return {
        ...prev,
        highlightTags: exists
          ? prev.highlightTags.filter((item) => item !== tag)
          : [...prev.highlightTags, tag],
      };
    });
  };

  const toggleMaterial = (id) => {
    setForm((prev) => {
      const exists = prev.materialIds.includes(id);

      return {
        ...prev,
        materialIds: exists
          ? prev.materialIds.filter((item) => item !== id)
          : [...prev.materialIds, id],
      };
    });
  };

  const handlePublish = () => {
    if (!clipGenerated) return;

    const range = normalizeRange(clipStart, clipEnd);

    const newVideo = {
      id: Date.now(),
      sourceId: source.id,
      title: form.title,
      sourceTitle: source.title,
      teacher: form.teacher,
      school: form.school,
      knowledgeTag: form.knowledgeTag,
      type: form.type,
      highlightTags: form.highlightTags,
      materialIds: form.materialIds,
      start: range.start,
      end: range.end,
      coverUrl: source.shortCoverUrl || source.coverUrl,
      status: form.status,
      createdAt: new Date().toLocaleDateString(),
      heat: 0,
    };

    onPublish(newVideo);
  };

  return (
    <div className="modal-mask">
      <div className="clip-publish-modal">
        <div className="modal-head">
          <div>
            <h3>短视频剪辑与发布</h3>
            <p>通过时间轴设置入点和出点，并配置知识点标签与器材关联标签</p>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="clip-modal-body">
          <section className="clip-modal-left">
            <div className="clip-source-title">
              <Film size={18} />
              <div>
                <strong>{source.title}</strong>
                <span>{source.teacher} · {source.school}</span>
              </div>
            </div>

            <div className="video-editor-box">
              <video
                ref={videoRef}
                className="editor-video"
                controls
                poster={source.coverUrl}
                src={source.videoUrl}
              />

              <div className="timeline-editor refined">
                <div className="timeline-top-cards">
                  <div className="time-card">
                    <span>视频总时长</span>
                    <strong>{duration > 0 ? formatTime(duration) : '读取中'}</strong>
                  </div>

                  <div className="time-card">
                    <span>入点 / 出点</span>
                    <strong>
                      {formatTime(clipStart)} - {formatTime(clipEnd)}
                    </strong>
                  </div>

                  <div className="time-card">
                    <span>切片时长</span>
                    <strong>{formatTime(clipEnd - clipStart)}</strong>
                  </div>
                </div>

                <ClipTimeline
                  duration={duration}
                  playhead={playhead}
                  start={clipStart}
                  end={clipEnd}
                  onSeek={seekTo}
                  onChangeStart={updateStartByTimeline}
                  onChangeEnd={updateEndByTimeline}
                />

                <div className="timeline-action-row refined-actions">
                  <button type="button" className="ghost-btn with-icon" onClick={setCurrentAsStart}>
                    设为入点
                  </button>

                  <button type="button" className="ghost-btn with-icon" onClick={setCurrentAsEnd}>
                    设为出点
                  </button>

                  <button type="button" className="ghost-btn with-icon" onClick={handlePreviewClip}>
                    <Play size={16} />
                    {isPreviewing ? '正在预览' : '预览切片'}
                  </button>
                  <button
  type="button"
  className={clipGenerated ? 'primary-btn with-icon generate-clip-btn generated' : 'primary-btn with-icon generate-clip-btn'}
  onClick={(event) => {
    event.preventDefault();
    event.stopPropagation();
    handleGenerateClip();
  }}
>
  {clipGenerated ? <CheckCircle2 size={16} /> : <Scissors size={16} />}
  {clipGenerated ? '已生成切片' : '生成研习切片'}
</button>
                </div>
              </div>
            </div>
            {clipGenerated && (
  <div className="clip-success-card">
    <div className="clip-success-icon">
      <CheckCircle2 size={26} />
    </div>

    <div className="clip-success-main">
      <h4>研习切片生成成功</h4>
      <p>
        已从完整说课视频中截取一段研习短视频，下一步可配置知识点标签、亮点标签和器材关联标签。
      </p>

      <div className="clip-success-meta">
        <div>
          <span>入点</span>
          <strong>{formatTime(clipStart)}</strong>
        </div>

        <div>
          <span>出点</span>
          <strong>{formatTime(clipEnd)}</strong>
        </div>

        <div>
          <span>切片时长</span>
          <strong>{formatTime(clipEnd - clipStart)}</strong>
        </div>
      </div>
    </div>
  </div>
)}
            <div className="manual-clip-tip">
              <strong>剪辑说明</strong>
              <p>
                当前 demo 使用前端播放器模拟剪辑。真实项目中，前端提交入点和出点，
                后端通过 FFmpeg 生成实际短视频文件。
              </p>
            </div>
          </section>

          <section className="clip-modal-right">
            <div className="publish-form">
              <label>
                短视频标题
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>

              <div className="form-two">
                <label>
                  主讲教师
                  <input
                    value={form.teacher}
                    onChange={(e) => setForm({ ...form, teacher: e.target.value })}
                  />
                </label>

                <label>
                  学校
                  <input
                    value={form.school}
                    onChange={(e) => setForm({ ...form, school: e.target.value })}
                  />
                </label>
              </div>

              <label>
                知识点标签
                <select
                  value={form.knowledgeTag}
                  onChange={(e) => setForm({ ...form, knowledgeTag: e.target.value })}
                >
                  {knowledgeTagOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>

              <div className="form-two">
                <label>
                  内容类型
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                    <option>名师创新实验</option>
                    <option>中考必做实验</option>
                    <option>低成本自制教具</option>
                  </select>
                </label>

                <label>
                  发布状态
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option>已发布</option>
                    <option>待发布</option>
                    <option>已下架</option>
                  </select>
                </label>
              </div>

              <TagSelector selected={form.highlightTags} onToggle={toggleHighlightTag} />

              <MaterialSelector selected={form.materialIds} onToggle={toggleMaterial} title="器材关联标签" />

              <div className="selected-material-summary">
                <strong>已关联器材</strong>
                <p>{selectedMaterialList.map((item) => item.name).join('、') || '暂未选择'}</p>
              </div>

              {error && <div className="form-error">{error}</div>}

              <div className={clipGenerated ? 'clip-generated-tip success' : 'clip-generated-tip'}>
                {clipGenerated
                  ? `研习切片已生成：${formatTime(clipStart)} - ${formatTime(clipEnd)}，可以发布到短视频内容库。`
                  : '请先点击“生成研习切片”，模拟生成 1-3 分钟短视频。'}
              </div>

              <button
                type="button"
                className="publish-submit-btn"
                onClick={handlePublish}
                disabled={!clipGenerated}
              >
                <CheckCircle2 size={18} />
                发布短视频
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ShortVideoEditModal({ video, onClose, onSave }) {
  const [form, setForm] = useState({
    ...video,
    highlightTags: video.highlightTags || [],
    materialIds: video.materialIds || [],
  });

  const toggleHighlightTag = (tag) => {
    setForm((prev) => {
      const exists = prev.highlightTags.includes(tag);

      return {
        ...prev,
        highlightTags: exists
          ? prev.highlightTags.filter((item) => item !== tag)
          : [...prev.highlightTags, tag],
      };
    });
  };

  const toggleMaterial = (id) => {
    setForm((prev) => {
      const exists = prev.materialIds.includes(id);

      return {
        ...prev,
        materialIds: exists
          ? prev.materialIds.filter((item) => item !== id)
          : [...prev.materialIds, id],
      };
    });
  };

  return (
    <div className="modal-mask">
      <div className="short-edit-modal">
        <div className="modal-head">
          <div>
            <h3>编辑短视频内容</h3>
            <p>修改短视频标题、标签、器材关联和发布状态</p>
          </div>

          <button type="button" className="icon-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="short-edit-body">
          <div className="publish-form">
            <label>
              短视频标题
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>

            <div className="form-two">
              <label>
                主讲教师
                <input value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} />
              </label>

              <label>
                学校
                <input value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} />
              </label>
            </div>

            <label>
              知识点标签
              <select value={form.knowledgeTag} onChange={(e) => setForm({ ...form, knowledgeTag: e.target.value })}>
                {knowledgeTagOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <div className="form-two">
              <label>
                内容类型
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option>名师创新实验</option>
                  <option>中考必做实验</option>
                  <option>低成本自制教具</option>
                </select>
              </label>

              <label>
                状态
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option>已发布</option>
                  <option>待发布</option>
                  <option>已下架</option>
                </select>
              </label>
            </div>

            <TagSelector selected={form.highlightTags} onToggle={toggleHighlightTag} />

            <MaterialSelector selected={form.materialIds} onToggle={toggleMaterial} title="器材关联标签" />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="ghost-btn" onClick={onClose}>
            取消
          </button>
          <button type="button" className="primary-btn with-icon" onClick={() => onSave(form)}>
            <Save size={16} />
            保存修改
          </button>
        </div>
      </div>
    </div>
  );
}

function TagSelector({ selected, onToggle }) {
  return (
    <div className="tag-config-block">
      <div className="config-title">亮点标签</div>

      <div className="highlight-tag-grid">
        {highlightTagOptions.map((tag) => (
          <button
            key={tag}
            type="button"
            className={selected.includes(tag) ? `highlight-tag active ${getTagClass(tag)}` : 'highlight-tag'}
            onClick={() => onToggle(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
    </div>
  );
}

function MaterialSelector({ selected, onToggle, title }) {
  return (
    <div className="tag-config-block">
      <div className="config-title">
        {title}
        <span>该标签会决定小程序端“本课研习配套器材”的展示内容</span>
      </div>

      <div className="material-tag-list">
        {materials.map((item) => (
          <label
            key={item.id}
            className={selected.includes(item.id) ? 'material-tag-card active' : 'material-tag-card'}
          >
            <input
              type="checkbox"
              checked={selected.includes(item.id)}
              onChange={() => onToggle(item.id)}
            />
            <div>
              <strong>{item.name}</strong>
              <p>{item.category} · {item.brand}</p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
}

function ClipTimeline({
  duration,
  playhead,
  start,
  end,
  onSeek,
  onChangeStart,
  onChangeEnd,
}) {
  const trackRef = useRef(null);
  const [dragType, setDragType] = useState(null);

  const safeDuration = duration > 0 ? duration : 1;

  const clampTime = (time) => {
    return Math.max(0, Math.min(time, safeDuration));
  };

  const toPercent = (time) => {
    return Math.max(0, Math.min(100, (clampTime(time) / safeDuration) * 100));
  };

  const getTimeByClientX = (clientX) => {
    const track = trackRef.current;
    if (!track) return 0;

    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));

    return ratio * safeDuration;
  };

  useEffect(() => {
    if (!dragType) return;

    const handlePointerMove = (event) => {
      event.preventDefault();
      const nextTime = getTimeByClientX(event.clientX);

      if (dragType === 'start') {
        onChangeStart(nextTime);
      }

      if (dragType === 'end') {
        onChangeEnd(nextTime);
      }
    };

    const handlePointerUp = () => {
      setDragType(null);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: false });
    window.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [dragType, safeDuration, onChangeStart, onChangeEnd]);

  const handleTrackClick = (event) => {
    if (event.target.closest('.timeline-handle')) return;

    const nextTime = getTimeByClientX(event.clientX);
    onSeek(nextTime);
  };

  return (
    <div className="clip-timeline-wrap">
      <div className="timeline-ruler refined-ruler">
        <span>{formatTime(0)}</span>
        <span>{formatTime(safeDuration / 4)}</span>
        <span>{formatTime(safeDuration / 2)}</span>
        <span>{formatTime((safeDuration * 3) / 4)}</span>
        <span>{formatTime(safeDuration)}</span>
      </div>

      <div ref={trackRef} className="clip-timeline-track" onClick={handleTrackClick}>
        <div
          className="timeline-selected-range"
          style={{
            left: `${toPercent(start)}%`,
            width: `${Math.max(0, toPercent(end) - toPercent(start))}%`,
          }}
        />

        <div className="timeline-playhead" style={{ left: `${toPercent(playhead)}%` }} />

        <button
          type="button"
          className="timeline-handle start"
          style={{ left: `${toPercent(start)}%` }}
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setDragType('start');
          }}
        >
          <span>入</span>
        </button>

        <button
          type="button"
          className="timeline-handle end"
          style={{ left: `${toPercent(end)}%` }}
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setDragType('end');
          }}
        >
          <span>出</span>
        </button>
      </div>

      <div className="timeline-help">
        点击时间轴可定位播放位置，拖动“入点 / 出点”手柄即可调整剪辑区间。
      </div>
    </div>
  );
}

function Toast({ message }) {
  return (
    <div className="admin-toast">
      <CheckCircle2 size={18} />
      <span>{message}</span>
    </div>
  );
}
function ContentPagination({ total, currentPage, totalPages, onPageChange }) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter((page) => {
    if (totalPages <= 5) return true;
    return Math.abs(page - currentPage) <= 2;
  });

  return (
    <div className="content-manage-pagination">
      <div>
        共 {total} 条，当前第 {currentPage} / {totalPages} 页
      </div>

      <div className="content-pagination-actions">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(1)}
        >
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