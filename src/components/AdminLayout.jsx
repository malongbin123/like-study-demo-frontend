import { NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  Boxes,
  FlaskConical,
  LayoutDashboard,
  MessageSquareText,
  Search,
  Settings,
} from 'lucide-react';

const menus = [
  {
    path: '/admin/dashboard',
    label: '运营驾驶舱',
    icon: LayoutDashboard,
  },
  {
    path: '/admin/content',
    label: '研习内容加工台',
    icon: BookOpen,
  },
  {
    path: '/admin/equipment',
    label: '实验器材库',
    icon: Boxes,
  },
  {
    path: '/admin/leads',
    label: '需求线索中心',
    icon: MessageSquareText,
  },
];

export default function AdminLayout() {
  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="brand brand-refined">
  <div className="brand-refined-logo">
    <div className="brand-refined-icon">
      <FlaskConical size={24} strokeWidth={2.4} />
    </div>
    <div className="brand-refined-badge">理</div>
  </div>

  <div className="brand-refined-text">
    <div className="brand-refined-title">理课研习社</div>
    <div className="brand-refined-subtitle">实验研习运营后台</div>
  </div>
</div>

        <nav className="sidebar-menu">
          {menus.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? 'menu-item active' : 'menu-item'
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <Settings size={16} />
          <span>系统配置</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>理课研习社管理后台</h1>
            <p>内容生产、器材管理、线索转化一体化运营平台</p>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={16} />
              <input placeholder="搜索课例、器材、老师..." />
            </div>

            <div className="admin-user">
              <div className="avatar">运</div>
              <div>
                <div className="user-name">李运营</div>
                <div className="user-role">平台管理员</div>
              </div>
            </div>
          </div>
        </header>

        <section className="content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}