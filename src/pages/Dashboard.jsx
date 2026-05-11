import {
  BarChart3,
  Boxes,
  ClipboardList,
  FileText,
  PlaySquare,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import {
  funnelData,
  leads,
  lessons,
  materials,
  trendData,
} from '../data/mockData';

export default function Dashboard() {
  const publishedLessons = lessons.filter((item) => item.status === '已发布');
  const waitingLeads = leads.filter((item) => item.status === '待处理');

  return (
    <div className="page-wrap">
      <div className="page-head">
        <div>
          <h2>运营驾驶舱</h2>
          <p>查看平台内容、器材、线索和采购转化的整体运营情况</p>
        </div>
        <button className="primary-btn">生成今日运营简报</button>
      </div>

      <div className="stat-grid">
        <StatCard
          title="已发布研习切片"
          value={publishedLessons.length}
          desc="较上周新增 8 条"
          trend="+18%"
          icon={PlaySquare}
        />
        <StatCard
          title="实验器材入库"
          value={materials.length}
          desc="覆盖力学、电学、光学"
          trend="+12%"
          icon={Boxes}
        />
        <StatCard
          title="本周试用申请"
          value="286"
          desc="高意向老师持续增长"
          trend="+24%"
          icon={ClipboardList}
        />
        <StatCard
          title="采购意向单"
          value="96"
          desc="预估金额 ¥128,600"
          trend="+31%"
          icon={FileText}
        />
      </div>

      <div className="dashboard-grid">
        <div className="panel large">
          <div className="panel-head">
            <div>
              <h3>本周访问与转化趋势</h3>
              <p>浏览、试用申请、采购意向单变化</p>
            </div>
            <TrendingUp size={18} />
          </div>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="viewsColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="views"
                  name="课例浏览"
                  stroke="#2563eb"
                  fill="url(#viewsColor)"
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="applies"
                  name="试用申请"
                  stroke="#0d9488"
                  fill="#0d948822"
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>商业转化漏斗</h3>
              <p>从看课到采购的转化链路</p>
            </div>
            <BarChart3 size={18} />
          </div>

          <div className="chart-box">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={funnelData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis type="category" dataKey="name" width={86} />
                <Tooltip />
                <Bar dataKey="value" fill="#1d4ed8" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="three-grid">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>热门研习课例</h3>
              <p>按播放热度排序</p>
            </div>
          </div>

          <div className="rank-list">
            {lessons
              .slice()
              .sort((a, b) => b.heat - a.heat)
              .slice(0, 5)
              .map((item, index) => (
                <div className="rank-item" key={item.id}>
                  <div className="rank-index">{index + 1}</div>
                  <div className="rank-main">
                    <h4>{item.title}</h4>
                    <p>
                      {item.grade} · {item.category}
                    </p>
                  </div>
                  <div className="rank-value">{item.heat.toLocaleString()}</div>
                </div>
              ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>热门实验器材</h3>
              <p>按试用申请排序</p>
            </div>
          </div>

          <div className="rank-list">
            {materials
              .slice()
              .sort((a, b) => b.applyCount - a.applyCount)
              .slice(0, 5)
              .map((item, index) => (
                <div className="rank-item" key={item.id}>
                  <div className="rank-index blue">{index + 1}</div>
                  <div className="rank-main">
                    <h4>{item.name}</h4>
                    <p>{item.category} · {item.brand}</p>
                  </div>
                  <div className="rank-value">{item.applyCount}</div>
                </div>
              ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <div>
              <h3>待处理线索</h3>
              <p>需要运营人员尽快跟进</p>
            </div>
          </div>

          <div className="lead-mini-list">
            {waitingLeads.length === 0 ? (
              <div className="empty">暂无待处理线索</div>
            ) : (
              waitingLeads.map((item) => (
                <div className="lead-mini-card" key={item.id}>
                  <div>
                    <h4>
                      {item.teacherName} · {item.school}
                    </h4>
                    <p>
                      {item.type} · {item.region}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}