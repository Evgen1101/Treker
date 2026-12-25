/* NordFlow Tasks — экраны приложения */
(function (global) {
  'use strict';
  const NF = (global.NF = global.NF || {});
  const U = NF.utils;
  const S = NF.store;
  const UI = NF.ui;
  const esc = U.escapeHtml;
  const icon = U.icon;

  function pageTitle(route) {
    const map = {
      dashboard: 'Главная', 'my-tasks': 'Мои задачи', projects: 'Проекты',
      project: 'Проект', task: 'Задача', team: 'Команда',
      notifications: 'Уведомления', settings: 'Настройки профиля', users: 'Управление пользователями'
    };
    return (map[route.name] || 'NordFlow Tasks') + ' · NordFlow Tasks';
  }

  // ---------- Авторизация ----------
  function login() {
    const demos = [
      { label: 'Анна Волкова · администратор', email: 'anna.volkova@nordflow.io' },
      { label: 'Максим Орлов · руководитель', email: 'maxim.orlov@nordflow.io' },
      { label: 'Илья Морозов · сотрудник', email: 'ilya.morozov@nordflow.io' }
    ];
    return '<div class="login-page">' +
      '<div class="login-hero" style="background-image:linear-gradient(135deg,rgba(11,46,79,.94),rgba(0,80,105,.72)),url(\'assets/coverhero.png\')">' +
        '<div class="login-hero-inner">' +
          '<div class="login-brand"><img src="assets/logomain.png" alt="NordFlow"><span class="login-product">Tasks</span></div>' +
          '<div class="login-hero-copy">' +
            '<div class="eyebrow">ВНУТРЕННИЙ СЕРВИС КОМПАНИИ</div>' +
            '<h1>Технологии без хаоса.<br>Дизайн без лишнего.</h1>' +
            '<p>Все проекты, задачи и сроки команды NordFlow — в одном потоке. Проще, чем кажется.</p>' +
          '</div>' +
          '<div class="login-hero-foot">NordFlow · 2026 &nbsp;·&nbsp; nordflow.io</div>' +
        '</div>' +
      '</div>' +
      '<div class="login-panel">' +
        '<div class="login-card">' +
          '<div class="login-mobile-brand"><img src="assets/logoicon.png" alt=""><span>NordFlow <em>Tasks</em></span></div>' +
          '<div class="eyebrow eyebrow-dark">ДОБРО ПОЖАЛОВАТЬ</div>' +
          '<h2>Вход в NordFlow Tasks</h2>' +
          '<p class="login-sub">Введите корпоративную почту и пароль</p>' +
          '<div id="login-error" class="form-error" hidden></div>' +
          '<form id="login-form" novalidate>' +
            '<label class="field"><span class="field-label">Электронная почта</span>' +
              '<input type="email" name="email" placeholder="name@nordflow.io" autocomplete="username" required></label>' +
            '<label class="field"><span class="field-label">Пароль</span>' +
              '<span class="password-wrap"><input type="password" name="password" placeholder="••••••••" autocomplete="current-password" required>' +
              '<button type="button" class="password-toggle" data-action="toggle-password" aria-label="Показать пароль">' + icon('eye', 18) + '</button></span></label>' +
            '<button type="submit" class="btn btn-primary btn-block">Войти</button>' +
          '</form>' +
          '<div class="demo-box">' +
            '<div class="demo-title">Демо-доступ <span>пароль: <code>nordflow</code></span></div>' +
            '<div class="demo-list">' + demos.map(function (d) {
              return '<button type="button" class="demo-chip" data-action="demo-login" data-email="' + esc(d.email) + '">' + esc(d.label) + '</button>';
            }).join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  // ---------- Каркас ----------
  function navLink(routeName, label, iconName, active, badge) {
    return '<a class="nav-item' + (active ? ' active' : '') + '" href="#/' + routeName + '" data-nav="' + routeName + '">' +
      icon(iconName, 19) + '<span>' + esc(label) + '</span>' +
      (badge ? '<span class="nav-badge">' + badge + '</span>' : '') + '</a>';
  }

  function sidebar(route, me) {
    const unread = S.unreadCount(me);
    const admin = S.isAdmin(me);
    return '<aside class="sidebar" id="sidebar">' +
      '<div class="sidebar-brand">' +
        '<img src="assets/logoicon.png" alt="" class="brand-icon">' +
        '<div class="brand-text"><strong>NordFlow</strong><span>Tasks</span></div>' +
        '<button type="button" class="icon-btn sidebar-close" data-action="toggle-sidebar" aria-label="Закрыть меню">' + icon('close', 20) + '</button>' +
      '</div>' +
      '<nav class="sidebar-nav">' +
        navLink('dashboard', 'Главная', 'home', route.name === 'dashboard') +
        navLink('my-tasks', 'Мои задачи', 'tasks', route.name === 'my-tasks') +
        navLink('projects', 'Проекты', 'projects', route.name === 'projects' || route.name === 'project' || route.name === 'task') +
        navLink('team', 'Команда', 'team', route.name === 'team') +
        navLink('notifications', 'Уведомления', 'bell', route.name === 'notifications', unread) +
        (admin ? '<div class="nav-divider"></div>' + navLink('users', 'Управление пользователями', 'users', route.name === 'users') : '') +
      '</nav>' +
      '<div class="sidebar-bottom">' +
        '<a class="sidebar-profile" href="#/settings">' + U.avatar(me, 38) +
          '<div><strong>' + esc(U.fullName(me)) + '</strong><small>' + esc(U.ROLE[me.role]) + '</small></div>' +
        '</a>' +
        '<button type="button" class="icon-btn" data-action="logout" title="Выйти из аккаунта" aria-label="Выйти">' + icon('logout', 19) + '</button>' +
      '</div>' +
    '</aside>';
  }

  function topbar(route, me) {
    const unread = S.unreadCount(me);
    return '<header class="topbar">' +
      '<button type="button" class="icon-btn menu-btn" data-action="toggle-sidebar" aria-label="Открыть меню">' + icon('menu', 22) + '</button>' +
      '<div class="topbar-search">' +
        icon('search', 18) +
        '<input id="global-search" type="search" placeholder="Поиск проектов, задач и сотрудников…" autocomplete="off" aria-label="Глобальный поиск">' +
        '<div id="search-results" class="search-results" hidden></div>' +
      '</div>' +
      '<div class="topbar-actions">' +
        '<button type="button" class="icon-btn theme-btn" data-action="toggle-theme" title="Сменить тему">' + icon(S.state.theme === 'dark' ? 'sun' : 'moon', 19) + '</button>' +
        '<div class="bell-wrap">' +
          '<button type="button" class="icon-btn bell-btn" data-action="toggle-bell" title="Уведомления">' + icon('bell', 20) +
            (unread ? '<span class="bell-dot">' + (unread > 9 ? '9+' : unread) + '</span>' : '') + '</button>' +
          '<div id="bell-dropdown" class="bell-dropdown" hidden></div>' +
        '</div>' +
        '<a class="topbar-user" href="#/settings" title="Настройки профиля">' + U.avatar(me, 34) + '</a>' +
      '</div>' +
    '</header>';
  }

  function pageHead(title, subtitle, actions, breadcrumb) {
    return '<div class="page-head">' +
      (breadcrumb ? '<div class="breadcrumb">' + breadcrumb + '</div>' : '') +
      '<div class="page-head-row">' +
        '<div><h1>' + esc(title) + '</h1>' + (subtitle ? '<p class="page-sub">' + esc(subtitle) + '</p>' : '') + '</div>' +
        (actions ? '<div class="page-actions">' + actions + '</div>' : '') +
      '</div>' +
    '</div>';
  }

  function kpiCard(label, value, iconName, tone, sub) {
    return '<div class="kpi-card tone-' + (tone || 'default') + '">' +
      '<div class="kpi-top"><span>' + esc(label) + '</span><span class="kpi-icon">' + icon(iconName, 20) + '</span></div>' +
      '<div class="kpi-value">' + value + '</div>' +
      (sub ? '<div class="kpi-sub">' + esc(sub) + '</div>' : '') +
    '</div>';
  }

  function emptyState(title, text, iconName) {
    return '<div class="empty-state"><div class="empty-icon">' + icon(iconName || 'tasks', 28) + '</div>' +
      '<h3>' + esc(title) + '</h3><p>' + esc(text || '') + '</p></div>';
  }

  // ---------- Главная ----------
  function dashboard(me) {
    const myTasks = S.visibleTasks(me).filter(function (t) { return t.executorId === me.id; });
    const active = myTasks.filter(function (t) { return t.status !== 'done'; });
    const overdue = active.filter(function (t) { return U.isOverdue(t); });
    const thisWeek = active.filter(function (t) { return U.isDueThisWeek(t.dueDate); });
    const upcoming = active.slice().sort(function (a, b) { return (a.dueDate || '9999').localeCompare(b.dueDate || '9999'); }).slice(0, 6);
    const myProjects = S.visibleProjects(me).filter(function (p) { return p.status !== 'archived'; });
    const updates = S.recentUpdates(me, 6);
    const hour = new Date().getHours();
    const greet = hour < 6 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
    const todayStr = U.formatDateFull(U.toISO(new Date()));

    let managerBlock = '';
    if (S.isPM(me) || S.isAdmin(me)) {
      const managed = S.state.projects.filter(function (p) { return p.status !== 'archived' && (me.role === 'admin' || p.managerId === me.id); });
      const teamTasks = S.state.tasks.filter(function (t) {
        return managed.some(function (p) { return p.id === t.projectId; });
      });
      const teamActive = teamTasks.filter(function (t) { return t.status !== 'done'; });
      const byStatus = U.STATUS_ORDER.map(function (k) {
        return { key: k, count: teamTasks.filter(function (t) { return t.status === k; }).length };
      });
      const total = teamTasks.length || 1;
      const members = [];
      managed.forEach(function (p) {
        (p.memberIds || []).forEach(function (uid) { if (members.indexOf(uid) === -1 && uid !== me.id) members.push(uid); });
      });
      const teamStats = members.slice(0, 6).map(function (uid) {
        const st = S.userStats(S.user(uid));
        return { user: S.user(uid), stats: st };
      }).sort(function (a, b) { return b.stats.active - a.stats.active; });

      managerBlock = '<section class="card team-summary">' +
        '<div class="card-head"><h3>Сводка по задачам команды</h3><span class="card-head-note">' + managed.length + ' ' + U.plural(managed.length, 'проект', 'проекта', 'проектов') + ' под управлением</span></div>' +
        '<div class="status-distribution">' + byStatus.map(function (s) {
          return '<div class="dist-item"><span class="dist-dot" style="background:' + U.STATUS[s.key].color + '"></span>' +
            '<span>' + esc(U.STATUS[s.key].label) + '</span><strong>' + s.count + '</strong></div>';
        }).join('') + '</div>' +
        '<div class="progress-bar">' + byStatus.map(function (s) {
          return '<span style="width:' + (s.count / total * 100) + '%;background:' + U.STATUS[s.key].color + '"></span>';
        }).join('') + '</div>' +
        '<div class="team-mini-list">' + teamStats.map(function (row) {
          return '<div class="team-mini-row">' + U.avatar(row.user, 26) + '<span>' + esc(U.fullName(row.user)) + '</span>' +
            '<span class="muted-xs">' + row.stats.active + ' активн. · ' + row.stats.overdue + ' проср.</span></div>';
        }).join('') + '</div>' +
        '<div class="card-foot-note">Всего в команде: ' + teamActive.length + ' активных задач, ' +
          teamActive.filter(function (t) { return U.isOverdue(t); }).length + ' просрочено</div>' +
      '</section>';
    }

    return pageHead(greet + ', ' + me.firstName + '!', todayStr,
      '<a class="btn btn-primary" href="#/my-tasks">' + icon('tasks', 17) + ' Мои задачи</a>') +
      '<div class="kpi-grid">' +
        kpiCard('Активные задачи', active.length, 'tasks', 'teal', 'Назначены вам') +
        kpiCard('Просроченные', overdue.length, 'alert', 'red', overdue.length ? 'Требуют внимания' : 'Всё по срокам') +
        kpiCard('На этой неделе', thisWeek.length, 'calendar', 'blue', 'Дедлайн до конца недели') +
        kpiCard('Мои проекты', myProjects.length, 'projects', 'sun', 'Доступно сейчас') +
      '</div>' +
      '<div class="dashboard-grid">' +
        '<div class="dash-col">' +
          '<section class="card">' +
            '<div class="card-head"><h3>Ближайшие дедлайны</h3><a class="link" href="#/my-tasks">Все задачи →</a></div>' +
            (upcoming.length ? '<div class="deadline-list">' + upcoming.map(function (t) {
              return '<a class="deadline-row' + (U.isOverdue(t) ? ' is-overdue' : '') + '" href="#/task/' + esc(t.id) + '">' +
                '<div class="deadline-main"><span class="task-id">' + esc(t.id) + '</span><strong>' + esc(t.title) + '</strong></div>' +
                UI.dueBadge(t) + '</a>';
            }).join('') + '</div>' : emptyState('Нет ближайших дедлайнов', 'Все задачи выполнены или сроки не заданы', 'check')) +
          '</section>' +
          '<section class="card">' +
            '<div class="card-head"><h3>Мои проекты</h3><a class="link" href="#/projects">Все проекты →</a></div>' +
            (myProjects.length ? '<div class="my-projects-list">' + myProjects.slice(0, 4).map(function (p) {
              const st = S.projectStats(p);
              return '<a class="mini-project" href="#/project/' + esc(p.id) + '">' +
                '<span class="project-initials sm" style="background:' + U.avatarColor({ id: p.id }) + '">' + esc(p.name.slice(0, 2).toUpperCase()) + '</span>' +
                '<div class="mini-project-info"><strong>' + esc(p.name) + '</strong><small>' + st.open + ' открытых · ' + (p.memberIds || []).length + ' участников · до ' + U.formatDate(p.endDate) + '</small></div>' +
                UI.projectStatusBadge(p.status) + '</a>';
            }).join('') + '</div>' : emptyState('Проектов пока нет', 'Обратитесь к администратору', 'projects')) +
          '</section>' +
        '</div>' +
        '<div class="dash-col">' +
          managerBlock +
          '<section class="card">' +
            '<div class="card-head"><h3>Последние обновления в проектах</h3></div>' +
            (updates.length ? '<div class="updates-list">' + updates.map(function (it) {
              const actor = S.user(it.actorId);
              return '<a class="update-row" href="#/task/' + esc(it.taskId) + '">' +
                U.avatar(actor, 30) +
                '<div class="update-body"><p><strong>' + esc(U.fullName(actor)) + '</strong> · ' + esc(it.text) + '</p>' +
                '<small>' + U.formatDateTime(it.createdAt) + '</small></div></a>';
            }).join('') + '</div>' : emptyState('Обновлений пока нет', '', 'clock')) +
          '</section>' +
        '</div>' +
      '</div>';
  }

  // ---------- Фильтры и таблица задач ----------
  function matchesFilters(t, f) {
    if (f.q && t.title.toLowerCase().indexOf(f.q.toLowerCase()) === -1 && t.id.toLowerCase().indexOf(f.q.toLowerCase()) === -1) return false;
    if (f.status && t.status !== f.status) return false;
    if (f.projectId && t.projectId !== f.projectId) return false;
    if (f.priority && t.priority !== f.priority) return false;
    if (f.executorId && t.executorId !== f.executorId) return false;
    if (f.overdue && !U.isOverdue(t)) return false;
    if (f.due === 'today' && U.daysUntil(t.dueDate) !== 0) return false;
    if (f.due === 'week' && !U.isDueThisWeek(t.dueDate)) return false;
    if (f.due === 'month') {
      const diff = U.daysUntil(t.dueDate);
      if (diff == null || diff < 0 || diff > 30) return false;
    }
    if (f.due === 'none' && t.dueDate) return false;
    return true;
  }

  function selectFilter(name, label, options, value, dataAttr) {
    return '<label class="filter-field"><span>' + esc(label) + '</span><select ' + (dataAttr || 'data-filter="' + name + '"') + '>' +
      options.map(function (o) {
        return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(value || '') ? ' selected' : '') + '>' + esc(o.label) + '</option>';
      }).join('') + '</select></label>';
  }

  function filterOptions(kind) {
    const me = S.currentUser();
    const projects = S.visibleProjects(me);
    return {
      status: [{ value: '', label: 'Все статусы' }].concat(U.STATUS_ORDER.map(function (k) { return { value: k, label: U.STATUS[k].label }; })),
      project: [{ value: '', label: 'Все проекты' }].concat(projects.map(function (p) { return { value: p.id, label: p.name }; })),
      priority: [{ value: '', label: 'Все приоритеты' }].concat(U.PRIORITY_ORDER.map(function (k) { return { value: k, label: U.PRIORITY[k].label }; })),
      due: [{ value: '', label: 'Любой срок' }, { value: 'today', label: 'Сегодня' }, { value: 'week', label: 'На этой неделе' }, { value: 'month', label: 'В ближайший месяц' }, { value: 'none', label: 'Без срока' }],
      executor: [{ value: '', label: 'Все исполнители' }].concat(S.state.users.map(function (u) { return { value: u.id, label: U.fullName(u) }; })),
      kind: kind
    };
  }

  function taskTable(tasks, opts) {
    const o = opts || {};
    if (!tasks.length) return emptyState('Задачи не найдены', 'Попробуйте изменить фильтры или поисковый запрос', 'filter');
    return '<div class="task-table-wrap"><table class="task-table"><thead><tr>' +
      '<th>ID</th><th>Название</th>' +
      (o.showProject !== false ? '<th>Проект</th>' : '') +
      '<th>Статус</th><th>Приоритет</th><th>Срок</th><th>Исполнитель</th>' +
      (o.showAssigner ? '<th>Постановщик</th>' : '') +
      '</tr></thead><tbody>' +
      tasks.map(function (t) {
        const p = S.project(t.projectId);
        return '<tr class="' + (U.isOverdue(t) ? 'row-overdue' : '') + '" data-action="open-task" data-task-id="' + esc(t.id) + '">' +
          '<td class="cell-id">' + esc(t.id) + '</td>' +
          '<td class="cell-title"><strong>' + esc(t.title) + '</strong>' +
            (UI.commentCount(t.id) || (t.attachments || []).length ? '<span class="row-counters">' +
              (UI.commentCount(t.id) ? '<span>' + icon('comment', 13) + UI.commentCount(t.id) + '</span>' : '') +
              ((t.attachments || []).length ? '<span>' + icon('paperclip', 13) + (t.attachments || []).length + '</span>' : '') + '</span>' : '') +
          '</td>' +
          (o.showProject !== false ? '<td class="cell-project">' + (p ? esc(p.name) : '—') + '</td>' : '') +
          '<td data-stop>' + UI.statusSelect(t, o.context) + '</td>' +
          '<td>' + UI.priorityBadge(t.priority) + '</td>' +
          '<td>' + UI.dueBadge(t) + '</td>' +
          '<td>' + UI.userChip(t.executorId, 24) + '</td>' +
          (o.showAssigner ? '<td>' + esc(U.fullName(S.user(t.assignerId))) + '</td>' : '') +
        '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="mobile-task-list">' + tasks.map(function (t) {
        return '<div class="mobile-task-card' + (U.isOverdue(t) ? ' is-overdue' : '') + '" data-action="open-task" data-task-id="' + esc(t.id) + '">' +
          '<div class="task-card-top"><span class="task-id">' + esc(t.id) + '</span>' + UI.priorityBadge(t.priority) + '</div>' +
          '<h4>' + esc(t.title) + '</h4>' +
          (o.showProject !== false && S.project(t.projectId) ? '<div class="muted-xs">' + esc(S.project(t.projectId).name) + '</div>' : '') +
          '<div class="task-card-meta"><div class="task-card-assignee">' + U.avatar(S.user(t.executorId), 24) + '<span>' + esc(U.fullName(S.user(t.executorId))) + '</span></div>' + UI.dueBadge(t) + '</div>' +
          '<div class="task-card-footer"><div data-stop>' + UI.statusSelect(t, o.context) + '</div>' +
            '<div class="task-card-counters">' +
              (UI.commentCount(t.id) ? '<span>' + icon('comment', 14) + UI.commentCount(t.id) + '</span>' : '') +
              ((t.attachments || []).length ? '<span>' + icon('paperclip', 14) + (t.attachments || []).length + '</span>' : '') +
            '</div></div>' +
          (o.showAssigner ? '<div class="muted-xs" style="margin-top:6px">Постановщик: ' + esc(U.fullName(S.user(t.assignerId))) + '</div>' : '') +
        '</div>';
      }).join('') + '</div>';
  }

  function boardHTML(tasks, opts) {
    const o = opts || {};
    const me = S.currentUser();
    return '<div class="kanban">' + U.STATUS_ORDER.map(function (st) {
      const list = tasks.filter(function (t) { return t.status === st; })
        .sort(function (a, b) {
          const ao = U.isOverdue(a) ? 0 : 1, bo = U.isOverdue(b) ? 0 : 1;
          if (ao !== bo) return ao - bo;
          return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
        });
      const canDrop = !o.readonly && S.canEditTaskStatus(me, { executorId: '' });
      return '<div class="kanban-col" data-status="' + st + '">' +
        '<div class="kanban-col-head"><span class="col-dot" style="background:' + U.STATUS[st].color + '"></span>' +
          '<h3>' + esc(U.STATUS[st].label) + '</h3><span class="col-count">' + list.length + '</span></div>' +
        '<div class="kanban-body" data-drop-status="' + st + '">' +
          list.map(function (t) {
            return UI.taskCard(t, {
              draggable: !o.readonly && S.canEditTaskStatus(me, t),
              showProject: !!o.showProject,
              showStatus: !!o.mobileStatus,
              context: o.context
            });
          }).join('') +
          (!list.length ? '<div class="col-empty">Перетащите задачу сюда</div>' : '') +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  // ---------- Мои задачи ----------
  function myTasks(me) {
    const f = NF.app.filters.my;
    const opts = filterOptions('my');
    const tasks = S.visibleTasks(me).filter(function (t) {
      return t.executorId === me.id && matchesFilters(t, f);
    }).sort(function (a, b) {
      const ao = U.isOverdue(a) ? 0 : (a.status === 'done' ? 2 : 1);
      const bo = U.isOverdue(b) ? 0 : (b.status === 'done' ? 2 : 1);
      if (ao !== bo) return ao - bo;
      return (a.dueDate || '9999').localeCompare(b.dueDate || '9999');
    });

    const filters = '<div class="filter-bar">' +
      '<label class="filter-field filter-search">' + icon('search', 16) +
        '<input type="search" data-filter="q" value="' + esc(f.q || '') + '" placeholder="Поиск по названию"></label>' +
      selectFilter('status', 'Статус', opts.status, f.status) +
      selectFilter('projectId', 'Проект', opts.project, f.projectId) +
      selectFilter('priority', 'Приоритет', opts.priority, f.priority) +
      selectFilter('due', 'Срок', opts.due, f.due) +
      '<label class="check-inline"><input type="checkbox" data-filter="overdue"' + (f.overdue ? ' checked' : '') + '> Только просроченные</label>' +
      '<button type="button" class="btn btn-ghost btn-sm" data-action="reset-my-filters">Сбросить</button>' +
    '</div>';

    const toggle = '<div class="view-toggle">' +
      '<button type="button" class="' + (NF.app.filters.myView === 'list' ? 'active' : '') + '" data-action="my-view" data-view="list">' + icon('list', 16) + ' Список</button>' +
      '<button type="button" class="' + (NF.app.filters.myView === 'board' ? 'active' : '') + '" data-action="my-view" data-view="board">' + icon('board', 16) + ' Доска</button>' +
    '</div>';

    return pageHead('Мои задачи', 'Задачи, где вы назначены исполнителем', toggle) +
      filters +
      '<div class="results-count">Показано: <strong>' + tasks.length + '</strong></div>' +
      (NF.app.filters.myView === 'board'
        ? boardHTML(tasks, { context: 'my', showProject: true, mobileStatus: true })
        : taskTable(tasks, { showProject: true, showAssigner: true, context: 'my' }));
  }

  // ---------- Проекты ----------
  function projects(me) {
    const f = NF.app.filters.projects;
    let list = S.visibleProjects(me);
    if (f.status) list = list.filter(function (p) { return p.status === f.status; });
    if (!f.showArchived) list = list.filter(function (p) { return p.status !== 'archived'; });
    if (f.q) list = list.filter(function (p) {
      return p.name.toLowerCase().indexOf(f.q.toLowerCase()) !== -1 || (p.description || '').toLowerCase().indexOf(f.q.toLowerCase()) !== -1;
    });

    const actions = S.canCreateProject(me) ? '<button type="button" class="btn btn-primary" data-action="create-project">' + icon('plus', 17) + ' Создать проект</button>' : '';
    const bar = '<div class="filter-bar">' +
      '<label class="filter-field filter-search">' + icon('search', 16) +
        '<input type="search" data-project-filter="q" value="' + esc(f.q || '') + '" placeholder="Поиск проектов"></label>' +
      selectFilter('status', 'Статус', [{ value: '', label: 'Все статусы' }].concat(U.PROJECT_STATUS_ORDER.map(function (k) { return { value: k, label: U.PROJECT_STATUS[k].label }; })), f.status, 'data-project-filter="status"') +
      '<label class="check-inline"><input type="checkbox" data-project-filter="showArchived"' + (f.showArchived ? ' checked' : '') + '> Показать архивные</label>' +
    '</div>';

    return pageHead('Проекты', 'Проекты, к которым у вас есть доступ', actions) + bar +
      (list.length ? '<div class="projects-grid">' + list.map(function (p) { return UI.projectCard(p); }).join('') + '</div>'
        : emptyState('Проекты не найдены', 'Измените фильтры или создайте новый проект', 'projects'));
  }

  // ---------- Страница проекта ----------
  function projectPage(route, me) {
    const p = S.project(route.params.id);
    if (!p || !S.canAccessProject(me, p)) {
      return pageHead('Нет доступа', 'Проект не найден или у вас нет прав на просмотр') +
        emptyState('Проект недоступен', 'Вернитесь к списку проектов', 'archive') +
        '<div class="center-cta"><a class="btn btn-primary" href="#/projects">К проектам</a></div>';
    }
    const tab = route.params.tab || 'board';
    const st = S.projectStats(p);
    const canCreate = S.canCreateTask(me, p);
    const canEdit = S.canEditProject(me);
    const canManage = S.canManageProject(me, p);

    const actions = (canCreate ? '<button type="button" class="btn btn-primary" data-action="create-task" data-project-id="' + esc(p.id) + '">' + icon('plus', 17) + ' Создать задачу</button>' : '') +
      (canEdit ? '<button type="button" class="btn btn-secondary" data-action="edit-project" data-project-id="' + esc(p.id) + '">' + icon('edit', 16) + ' Редактировать</button>' : '') +
      (canEdit && p.status !== 'archived' ? '<button type="button" class="btn btn-ghost" data-action="archive-project" data-project-id="' + esc(p.id) + '">' + icon('archive', 16) + ' В архив</button>' : '');

    const crumb = '<a href="#/projects">Проекты</a> ' + icon('chevron', 13) + ' <span>' + esc(p.name) + '</span>';
    let body = '';
    if (tab === 'board') {
      const tasks = S.visibleTasks(me).filter(function (t) { return t.projectId === p.id; });
      const canDragAny = S.isAdmin(me) || S.isPM(me) || tasks.some(function (t) { return S.canEditTaskStatus(me, t); });
      body = '<div class="project-board-head">' +
        '<div class="chip-row">' + U.STATUS_ORDER.map(function (k) {
          return '<span class="stat-chip"><span class="col-dot" style="background:' + U.STATUS[k].color + '"></span>' +
            esc(U.STATUS[k].label) + ': <strong>' + tasks.filter(function (t) { return t.status === k; }).length + '</strong></span>';
        }).join('') + '</div>' +
        '<div class="board-hint">' + icon('info', 15) + ' Перетаскивайте карточки между колонками, чтобы менять статус</div>' +
      '</div>' + boardHTML(tasks, { context: 'project', readonly: !canDragAny, mobileStatus: true });
    } else if (tab === 'list') {
      const f = NF.app.filters.projectTasks;
      const opts = filterOptions('project');
      const tasks = S.visibleTasks(me).filter(function (t) { return t.projectId === p.id && matchesFilters(t, f); });
      body = '<div class="filter-bar">' +
        '<label class="filter-field filter-search">' + icon('search', 16) + '<input type="search" data-ptask-filter="q" value="' + esc(f.q || '') + '" placeholder="Поиск задач"></label>' +
        selectFilter('status', 'Статус', opts.status, f.status, 'data-ptask-filter="status"') +
        selectFilter('priority', 'Приоритет', opts.priority, f.priority, 'data-ptask-filter="priority"') +
        selectFilter('executorId', 'Исполнитель', opts.executor, f.executorId, 'data-ptask-filter="executorId"') +
        '<label class="check-inline"><input type="checkbox" data-ptask-filter="overdue"' + (f.overdue ? ' checked' : '') + '> Просроченные</label>' +
      '</div>' + taskTable(tasks, { showProject: false, showAssigner: true, context: 'project' });
    } else if (tab === 'members') {
      body = '<div class="card members-card">' +
        '<div class="card-head"><h3>Участники проекта</h3>' +
          (canManage ? '<button type="button" class="btn btn-secondary btn-sm" data-action="add-members" data-project-id="' + esc(p.id) + '">' + icon('plus', 15) + ' Добавить участника</button>' : '') +
        '</div>' +
        '<div class="member-list">' + (p.memberIds || []).map(function (uid) {
          const u = S.user(uid);
          if (!u) return '';
          const us = S.userStats(u);
          const isMgr = p.managerId === uid;
          return '<div class="member-row">' + U.avatar(u, 40) +
            '<div class="member-info"><strong>' + esc(U.fullName(u)) + (isMgr ? ' <span class="role-tag">Руководитель</span>' : '') + '</strong>' +
              '<small>' + esc(u.position) + ' · ' + esc(u.email) + '</small></div>' +
            '<div class="member-metrics"><span>' + us.active + ' активных</span><span class="' + (us.overdue ? 'text-danger' : 'muted-xs') + '">' + us.overdue + ' просрочено</span></div>' +
            (canManage && !isMgr ? '<button type="button" class="icon-btn danger-hover" data-action="remove-member" data-project-id="' + esc(p.id) + '" data-user-id="' + esc(uid) + '" title="Убрать из проекта">' + icon('close', 16) + '</button>' : '') +
          '</div>';
        }).join('') + '</div>' +
      '</div>' +
      (canViewOrManageTeam(me) ? '<div class="card"><div class="card-head"><h3>Загрузка команды</h3></div><div class="workload-list">' +
        (p.memberIds || []).map(function (uid) { return workloadRow(S.user(uid)); }).filter(Boolean).join('') +
      '</div></div>' : '');
    } else {
      const byStatus = U.STATUS_ORDER.map(function (k) {
        return { key: k, count: S.tasksForProject(p.id).filter(function (t) { return t.status === k; }).length };
      });
      const total = st.total || 1;
      body = '<div class="info-grid">' +
        '<section class="card"><div class="card-head"><h3>О проекте</h3></div>' +
          '<p class="project-full-desc">' + esc(p.description || 'Описание не указано') + '</p>' +
          '<dl class="props-list">' +
            prop('Руководитель', U.fullName(S.user(p.managerId))) +
            prop('Статус', U.PROJECT_STATUS[p.status] ? U.PROJECT_STATUS[p.status].label : '—') +
            prop('Дата начала', U.formatDateFull(p.startDate)) +
            prop('Плановое завершение', U.formatDateFull(p.endDate)) +
            prop('Создание задач участниками', p.allowMemberTasks ? 'Разрешено' : 'Только руководитель и администратор') +
            prop('Создан', U.formatDateTime(p.createdAt)) +
          '</dl>' +
        '</section>' +
        '<section class="card"><div class="card-head"><h3>Показатели</h3></div>' +
          '<div class="kpi-mini-grid">' +
            '<div><strong>' + st.total + '</strong><span>Всего задач</span></div>' +
            '<div><strong>' + st.open + '</strong><span>Открытых</span></div>' +
            '<div><strong>' + st.done + '</strong><span>Выполнено</span></div>' +
            '<div class="' + (st.overdue ? 'text-danger' : '') + '"><strong>' + st.overdue + '</strong><span>Просрочено</span></div>' +
          '</div>' +
          '<div class="progress-bar">' + byStatus.map(function (s) {
            return '<span style="width:' + (s.count / total * 100) + '%;background:' + U.STATUS[s.key].color + '"></span>';
          }).join('') + '</div>' +
          '<div class="dist-list">' + byStatus.map(function (s) {
            return '<div class="dist-item"><span class="dist-dot" style="background:' + U.STATUS[s.key].color + '"></span><span>' + esc(U.STATUS[s.key].label) + '</span><strong>' + s.count + '</strong></div>';
          }).join('') + '</div>' +
        '</section>' +
      '</div>';
    }

    const tabs = [['board', 'Доска'], ['list', 'Список задач'], ['members', 'Участники'], ['info', 'Информация о проекте']];
    return pageHead(p.name, p.description && p.description.length > 130 ? p.description.slice(0, 130) + '…' : (p.description || ''), actions, crumb) +
      '<div class="project-meta-strip">' + UI.projectStatusBadge(p.status) +
        '<span>' + U.icon('calendar', 15) + ' до ' + U.formatDate(p.endDate) + '</span>' +
        '<span>' + U.icon('tasks', 15) + ' ' + st.open + ' открытых</span>' +
        '<span>' + U.icon('team', 15) + ' ' + (p.memberIds || []).length + ' участников</span>' +
        (st.overdue ? '<span class="text-danger">' + U.icon('alert', 15) + ' ' + st.overdue + ' просрочено</span>' : '') +
      '</div>' +
      '<div class="tabs">' + tabs.map(function (t) {
        return '<a class="tab' + (tab === t[0] ? ' active' : '') + '" href="#/project/' + esc(p.id) + '/' + t[0] + '">' + esc(t[1]) + '</a>';
      }).join('') + '</div>' + body;
  }

  function prop(label, value) {
    return '<div class="prop-row"><dt>' + esc(label) + '</dt><dd>' + esc(value) + '</dd></div>';
  }

  function canViewOrManageTeam(me) { return S.isAdmin(me) || S.isPM(me); }

  function workloadRow(u) {
    if (!u) return '';
    const st = S.userStats(u);
    const tone = st.load >= 80 ? 'high' : st.load >= 50 ? 'mid' : 'low';
    return '<div class="workload-row">' + U.avatar(u, 30) + '<span>' + esc(U.fullName(u)) + '</span>' +
      '<div class="workload-track"><span class="workload-fill tone-' + tone + '" style="width:' + st.load + '%"></span></div>' +
      '<strong>' + st.load + '%</strong></div>';
  }

  // ---------- Страница задачи ----------
  function taskPage(route, me) {
    const t = S.task(route.params.id);
    if (!t) return pageHead('Задача не найдена') + emptyState('Задача не найдена', 'Возможно, она была удалена', 'tasks') +
      '<div class="center-cta"><a class="btn btn-primary" href="#/my-tasks">К задачам</a></div>';
    const p = S.project(t.projectId);
    if (!S.canAccessProject(me, p)) return pageHead('Нет доступа') + emptyState('Задача недоступна', 'У вас нет доступа к проекту этой задачи', 'archive');
    const fullEdit = S.canEditTaskFull(me, t);
    const canStatus = S.canEditTaskStatus(me, t);
    const canAttach = S.canAddAttachment(me, t);
    const comments = S.commentsFor(t.id);
    const history = S.historyFor(t.id);
    const crumb = '<a href="#/projects">Проекты</a> ' + icon('chevron', 13) +
      ' <a href="#/project/' + esc(p.id) + '">' + esc(p.name) + '</a> ' + icon('chevron', 13) + ' <span>' + esc(t.id) + '</span>';
    const actions = (fullEdit ? '<button type="button" class="btn btn-secondary" data-action="edit-task" data-task-id="' + esc(t.id) + '">' + icon('edit', 16) + ' Редактировать</button>' : '') +
      (fullEdit ? '<button type="button" class="btn btn-ghost danger-hover" data-action="delete-task" data-task-id="' + esc(t.id) + '">' + icon('trash', 16) + '</button>' : '');

    const statusControl = canStatus
      ? '<select class="inline-status status-lg" data-action="quick-status" data-task-id="' + esc(t.id) + '" data-context="task">' +
          U.STATUS_ORDER.map(function (k) { return '<option value="' + k + '"' + (k === t.status ? ' selected' : '') + '>' + esc(U.STATUS[k].label) + '</option>'; }).join('') + '</select>'
      : UI.statusBadge(t.status);

    return pageHead(t.title, t.id + ' · ' + p.name, actions, crumb) +
      '<div class="task-detail-grid">' +
        '<div class="task-main">' +
          (U.isOverdue(t) ? '<div class="overdue-banner">' + icon('alert', 18) + ' Задача просрочена — срок истёк ' + Math.abs(U.daysUntil(t.dueDate)) + ' ' + U.plural(Math.abs(U.daysUntil(t.dueDate)), 'день', 'дня', 'дней') + ' назад</div>' : '') +
          '<section class="card">' +
            '<div class="card-head"><h3>Описание</h3><div class="head-badges">' + UI.priorityBadge(t.priority) + statusControl + '</div></div>' +
            '<div class="description-text">' + (t.description ? esc(t.description).replace(/\n/g, '<br>') : '<span class="muted">Описание не добавлено</span>') + '</div>' +
            (t.tags && t.tags.length ? '<div class="tag-list">' + t.tags.map(function (tag) { return '<span class="tag">#' + esc(tag) + '</span>'; }).join('') + '</div>' : '') +
          '</section>' +
          '<section class="card">' +
            '<div class="card-head"><h3>Вложения</h3><span class="card-head-note">' + (t.attachments || []).length + '</span></div>' +
            ((t.attachments || []).length ? '<div class="attachment-list">' + t.attachments.map(function (a) {
              if (a.type === 'file') {
                return '<a class="attachment" href="' + esc(a.data || '#') + '" download="' + esc(a.name) + '">' +
                  icon('paperclip', 16) + '<span>' + esc(a.name) + '</span><small>' + Math.round((a.size || 0) / 1024) + ' КБ</small></a>';
              }
              return '<a class="attachment" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer">' +
                icon('link', 16) + '<span>' + esc(a.name) + '</span>' + icon('chevron', 14) + '</a>';
            }).join('') + '</div>' : '<p class="muted">Вложений пока нет</p>') +
            (canAttach ? '<form class="attach-form" data-action="quick-attach" data-task-id="' + esc(t.id) + '">' +
              '<input type="url" name="url" placeholder="Ссылка (https://…)" required>' +
              '<input type="text" name="name" placeholder="Название (необязательно)">' +
              '<button type="submit" class="btn btn-secondary btn-sm">' + icon('plus', 15) + ' Добавить ссылку</button>' +
            '</form>' : '') +
          '</section>' +
          '<section class="card">' +
            '<div class="card-head"><h3>Комментарии</h3><span class="card-head-note">' + comments.length + '</span></div>' +
            (comments.length ? '<div class="comment-list">' + comments.map(function (c) {
              const author = S.user(c.authorId);
              const canEdit = S.canEditComment(me, c);
              const canDel = S.canDeleteComment(me, c);
              return '<div class="comment" data-comment-id="' + esc(c.id) + '">' + U.avatar(author, 36) +
                '<div class="comment-body">' +
                  '<div class="comment-head"><strong>' + esc(U.fullName(author)) + '</strong>' +
                    '<small>' + U.formatDateTime(c.createdAt) + (c.updatedAt ? ' · изменён' : '') + '</small></div>' +
                  '<div class="comment-text">' + esc(c.text) + '</div>' +
                  ((canEdit || canDel) ? '<div class="comment-actions">' +
                    (canEdit ? '<button type="button" data-action="edit-comment" data-comment-id="' + esc(c.id) + '">Редактировать</button>' : '') +
                    (canDel ? '<button type="button" class="danger-hover" data-action="delete-comment" data-comment-id="' + esc(c.id) + '">Удалить</button>' : '') +
                  '</div>' : '') +
                '</div></div>';
            }).join('') + '</div>' : '<p class="muted">Комментариев пока нет</p>') +
            '<form class="comment-form" data-action="add-comment" data-task-id="' + esc(t.id) + '">' +
              U.avatar(me, 36) +
              '<textarea name="text" rows="2" placeholder="Написать комментарий…" required></textarea>' +
              '<button type="submit" class="btn btn-primary btn-sm">Отправить</button>' +
            '</form>' +
          '</section>' +
          '<section class="card">' +
            '<div class="card-head"><h3>История изменений</h3></div>' +
            (history.length ? '<div class="history-list">' + history.map(function (h) {
              return '<div class="history-row">' + U.avatar(S.user(h.actorId), 26) +
                '<div><strong>' + esc(U.fullName(S.user(h.actorId))) + '</strong> ' + esc(S.historyLabel(h)) +
                '<small>' + U.formatDateTime(h.createdAt) + '</small></div></div>';
            }).join('') + '</div>' : '<p class="muted">Изменений пока нет</p>') +
          '</section>' +
        '</div>' +
        '<aside class="task-sidebar">' +
          '<section class="card props-card">' +
            '<div class="card-head"><h3>Свойства</h3></div>' +
            '<dl class="props-list">' +
              prop('Идентификатор', t.id) +
              prop('Проект', p.name) +
              prop('Исполнитель', U.fullName(S.user(t.executorId))) +
              prop('Постановщик', U.fullName(S.user(t.assignerId))) +
              prop('Приоритет', U.PRIORITY[t.priority] ? U.PRIORITY[t.priority].label : '—') +
              prop('Дата создания', U.formatDateFull(t.createdAt)) +
              prop('Дедлайн', U.formatDateFull(t.dueDate)) +
              prop('Статус', U.STATUS[t.status] ? U.STATUS[t.status].label : '—') +
            '</dl>' +
            '<div class="props-avatar-row">' + U.avatar(S.user(t.executorId), 32) +
              '<div><small>Исполнитель</small><strong>' + esc(U.fullName(S.user(t.executorId))) + '</strong></div></div>' +
          '</section>' +
        '</aside>' +
      '</div>';
  }

  // ---------- Команда ----------
  function team(route, me) {
    const f = NF.app.filters.team;
    let users = S.state.users.filter(function (u) {
      return !f.q || (U.fullName(u).toLowerCase().indexOf(f.q.toLowerCase()) !== -1) ||
        (u.position || '').toLowerCase().indexOf(f.q.toLowerCase()) !== -1;
    });
    users.sort(function (a, b) {
      const sa = S.userStats(a), sb = S.userStats(b);
      return sb.active - sa.active;
    });
    const showTasks = S.canViewEmployeeTasks(me);
    return pageHead('Команда', 'Сотрудники компании и их текущая загрузка',
      '<label class="filter-field filter-search">' + icon('search', 16) +
        '<input type="search" data-team-filter="q" value="' + esc(f.q || '') + '" placeholder="Поиск сотрудников"></label>') +
      '<div class="team-grid">' + users.map(function (u) {
        const st = S.userStats(u);
        const tone = st.load >= 80 ? 'high' : st.load >= 50 ? 'mid' : 'low';
        return '<article class="card person-card">' +
          '<div class="person-head">' + U.avatar(u, 54) +
            '<div><h3>' + esc(U.fullName(u)) + '</h3><p>' + esc(u.position || 'Сотрудник') + '</p></div>' +
          '</div>' +
          '<div class="person-email">' + icon('info', 14) + esc(u.email) + '</div>' +
          '<div class="person-stats">' +
            '<div><strong>' + st.active + '</strong><span>активных задач</span></div>' +
            '<div class="' + (st.overdue ? 'text-danger' : '') + '"><strong>' + st.overdue + '</strong><span>просрочено</span></div>' +
          '</div>' +
          '<div class="workload-label"><span>Текущая загрузка</span><strong>' + st.load + '%</strong></div>' +
          '<div class="workload-track"><span class="workload-fill tone-' + tone + '" style="width:' + st.load + '%"></span></div>' +
          (showTasks ? '<button type="button" class="btn btn-secondary btn-sm btn-block person-tasks-btn" data-action="person-tasks" data-user-id="' + esc(u.id) + '">Активные задачи</button>' : '') +
        '</article>';
      }).join('') + '</div>';
  }

  function personTasksModal(userId) {
    const u = S.user(userId);
    if (!u) return;
    const tasks = S.state.tasks.filter(function (t) { return t.executorId === userId && t.status !== 'done'; });
    const html = '<div class="person-modal-head">' + U.avatar(u, 48) +
      '<div><strong>' + esc(U.fullName(u)) + '</strong><small>' + esc(u.position) + ' · ' + esc(u.email) + '</small></div></div>' +
      (tasks.length ? '<div class="person-modal-tasks">' + tasks.map(function (t) {
        return '<a class="deadline-row" href="#/task/' + esc(t.id) + '" data-action="close-modal">' +
          '<div class="deadline-main"><span class="task-id">' + esc(t.id) + '</span><strong>' + esc(t.title) + '</strong>' +
          '<small>' + esc(S.project(t.projectId) ? S.project(t.projectId).name : '') + '</small></div>' +
          UI.dueBadge(t) + '</a>';
      }).join('') + '</div>' : emptyState('Нет активных задач', 'Все задачи выполнены', 'check'));
    UI.modal(html, { title: 'Активные задачи сотрудника', size: 'modal-lg' });
  }

  // ---------- Уведомления ----------
  function notificationRow(n) {
    const cls = 'notif-row' + (n.read ? '' : ' unread');
    const target = n.taskId ? '#/task/' + esc(n.taskId) : (n.projectId ? '#/project/' + esc(n.projectId) : '#/notifications');
    return '<a class="' + cls + '" href="' + target + '" data-action="read-notification" data-notification-id="' + esc(n.id) + '">' +
      '<span class="notif-icon type-' + esc(n.type) + '">' + icon(
        n.type === 'comment' ? 'comment' : n.type === 'overdue' || n.type === 'deadline' ? 'clock' : n.type === 'status' ? 'board' : n.type === 'project' ? 'projects' : 'bell', 18) +
      '</span>' +
      '<div class="notif-body"><strong>' + esc(n.title) + '</strong><p>' + esc(n.text) + '</p><small>' + U.formatDateTime(n.createdAt) + '</small></div>' +
      (!n.read ? '<span class="unread-dot"></span>' : '') +
    '</a>';
  }

  function notifications(me) {
    const all = S.notificationsFor(me);
    const onlyUnread = NF.app.filters.notifUnread;
    const list = onlyUnread ? all.filter(function (n) { return !n.read; }) : all;
    return pageHead('Уведомления', 'Все события по вашим задачам и проектам',
      (S.unreadCount(me) ? '<button type="button" class="btn btn-secondary" data-action="read-all-notifications">' + icon('check', 16) + ' Отметить все прочитанными</button>' : '')) +
      '<div class="view-toggle">' +
        '<button type="button" class="' + (!onlyUnread ? 'active' : '') + '" data-action="notif-view" data-unread="0">Все (' + all.length + ')</button>' +
        '<button type="button" class="' + (onlyUnread ? 'active' : '') + '" data-action="notif-view" data-unread="1">Непрочитанные (' + S.unreadCount(me) + ')</button>' +
      '</div>' +
      '<div class="card notif-list">' +
        (list.length ? list.map(notificationRow).join('') : emptyState('Уведомлений нет', 'Здесь появятся события по вашим задачам', 'bell')) +
      '</div>';
  }

  function bellDropdown(me) {
    const list = S.notificationsFor(me).slice(0, 6);
    return '<div class="bell-drop-head"><strong>Уведомления</strong>' +
      (S.unreadCount(me) ? '<button type="button" data-action="read-all-notifications">Прочитать все</button>' : '') + '</div>' +
      (list.length ? list.map(notificationRow).join('') : '<div class="bell-empty">Новых уведомлений нет</div>') +
      '<a class="bell-drop-foot" href="#/notifications">Все уведомления →</a>';
  }

  // ---------- Глобальный поиск ----------
  function globalSearch(query) {
    const q = String(query || '').trim().toLowerCase();
    if (q.length < 2) return '';
    const me = S.currentUser();
    const projects = S.visibleProjects(me).filter(function (p) {
      return p.name.toLowerCase().indexOf(q) !== -1 || (p.description || '').toLowerCase().indexOf(q) !== -1;
    }).slice(0, 5);
    const tasks = S.visibleTasks(me).filter(function (t) {
      return t.title.toLowerCase().indexOf(q) !== -1 || t.id.toLowerCase().indexOf(q) !== -1 ||
        (t.tags || []).some(function (tag) { return tag.toLowerCase().indexOf(q) !== -1; });
    }).slice(0, 7);
    const people = S.state.users.filter(function (u) {
      return U.fullName(u).toLowerCase().indexOf(q) !== -1 || (u.position || '').toLowerCase().indexOf(q) !== -1 ||
        u.email.toLowerCase().indexOf(q) !== -1;
    }).slice(0, 5);
    if (!projects.length && !tasks.length && !people.length) {
      return '<div class="search-empty">Ничего не найдено по запросу «' + esc(query) + '»</div>';
    }
    let html = '';
    if (people.length) html += '<div class="search-group"><div class="search-group-title">Сотрудники</div>' +
      people.map(function (u) { return '<a class="search-item" href="#/team">' + U.avatar(u, 28) +
        '<span><strong>' + esc(U.fullName(u)) + '</strong><small>' + esc(u.position) + '</small></span></a>'; }).join('') + '</div>';
    if (projects.length) html += '<div class="search-group"><div class="search-group-title">Проекты</div>' +
      projects.map(function (p) { return '<a class="search-item" href="#/project/' + esc(p.id) + '">' + icon('projects', 17) +
        '<span><strong>' + esc(p.name) + '</strong><small>' + esc(U.PROJECT_STATUS[p.status].label) + '</small></span></a>'; }).join('') + '</div>';
    if (tasks.length) html += '<div class="search-group"><div class="search-group-title">Задачи</div>' +
      tasks.map(function (t) { return '<a class="search-item" href="#/task/' + esc(t.id) + '"><span class="task-id">' + esc(t.id) + '</span>' +
        '<span><strong>' + esc(t.title) + '</strong><small>' + esc(U.STATUS[t.status].label) + ' · ' + esc(U.fullName(S.user(t.executorId))) + '</small></span></a>'; }).join('') + '</div>';
    return html;
  }

  // ---------- Настройки профиля ----------
  function settings(me) {
    return pageHead('Настройки профиля', 'Личные данные, безопасность и внешний вид') +
      '<div class="settings-grid">' +
        '<section class="card">' +
          '<div class="card-head"><h3>Личные данные</h3></div>' +
          '<form class="form" data-action="save-profile">' +
            '<div class="avatar-upload-row">' + U.avatar(me, 68) +
              '<div><strong>Фотография профиля</strong><p class="muted-xs">JPG или PNG, до 400 КБ</p>' +
                '<input type="file" id="profile-photo" accept="image/*" class="file-input"></div>' +
            '</div>' +
            '<div class="form-grid-2">' +
              '<label class="field"><span class="field-label">Имя <em>*</em></span><input name="firstName" value="' + esc(me.firstName) + '" required></label>' +
              '<label class="field"><span class="field-label">Фамилия <em>*</em></span><input name="lastName" value="' + esc(me.lastName) + '" required></label>' +
            '</div>' +
            '<label class="field"><span class="field-label">Должность</span><input name="position" value="' + esc(me.position || '') + '"></label>' +
            '<label class="field"><span class="field-label">Электронная почта</span><input name="email" value="' + esc(me.email) + '" readonly><span class="field-hint">Почту и роль может изменять только администратор</span></label>' +
            '<label class="field"><span class="field-label">Роль</span><input value="' + esc(U.ROLE[me.role]) + '" readonly></label>' +
            '<div class="form-actions"><button type="submit" class="btn btn-primary">Сохранить данные</button></div>' +
          '</form>' +
        '</section>' +
        '<div class="settings-col">' +
          '<section class="card">' +
            '<div class="card-head"><h3>Тема интерфейса</h3></div>' +
            '<div class="theme-options">' +
              '<button type="button" class="theme-option' + (S.state.theme === 'light' ? ' active' : '') + '" data-action="set-theme" data-theme="light">' + icon('sun', 22) + '<span>Светлая</span></button>' +
              '<button type="button" class="theme-option' + (S.state.theme === 'dark' ? ' active' : '') + '" data-action="set-theme" data-theme="dark">' + icon('moon', 22) + '<span>Тёмная</span></button>' +
            '</div>' +
          '</section>' +
          '<section class="card">' +
            '<div class="card-head"><h3>Смена пароля</h3></div>' +
            '<form class="form" data-action="change-password">' +
              '<label class="field"><span class="field-label">Текущий пароль</span><input type="password" name="current" required></label>' +
              '<label class="field"><span class="field-label">Новый пароль</span><input type="password" name="newPass" minlength="4" required></label>' +
              '<label class="field"><span class="field-label">Повторите новый пароль</span><input type="password" name="repeat" minlength="4" required></label>' +
              '<div id="password-error" class="form-error" hidden></div>' +
              '<div class="form-actions"><button type="submit" class="btn btn-secondary">Обновить пароль</button></div>' +
            '</form>' +
          '</section>' +
          '<section class="card">' +
            '<div class="card-head"><h3>Демонстрационные данные</h3></div>' +
            '<p class="muted">Можно сбросить все изменения к исходному демо-набору: 8 сотрудников, 3 проекта и 32 задачи.</p>' +
            '<button type="button" class="btn btn-ghost danger-hover" data-action="reset-demo">' + icon('archive', 16) + ' Сбросить демо-данные</button>' +
          '</section>' +
        '</div>' +
      '</div>';
  }

  // ---------- Управление пользователями ----------
  function users(me) {
    const f = NF.app.filters.users;
    let list = S.state.users.filter(function (u) {
      if (f.role && u.role !== f.role) return false;
      if (f.q && (U.fullName(u).toLowerCase().indexOf(f.q.toLowerCase()) === -1 && u.email.toLowerCase().indexOf(f.q.toLowerCase()) === -1)) return false;
      return true;
    });
    return pageHead('Управление пользователями', 'Сотрудники, роли и доступ к сервису',
      '<button type="button" class="btn btn-primary" data-action="create-user">' + icon('plus', 17) + ' Добавить пользователя</button>') +
      '<div class="filter-bar">' +
        '<label class="filter-field filter-search">' + icon('search', 16) + '<input type="search" data-users-filter="q" value="' + esc(f.q || '') + '" placeholder="Имя или почта"></label>' +
        selectFilter('role', 'Роль', [{ value: '', label: 'Все роли' }].concat(Object.keys(U.ROLE).map(function (k) { return { value: k, label: U.ROLE[k] }; })), f.role, 'data-users-filter="role"') +
      '</div>' +
      '<div class="card users-table-wrap"><table class="task-table users-table"><thead><tr>' +
        '<th>Сотрудник</th><th>Должность</th><th>Электронная почта</th><th>Роль</th><th>Задачи</th><th></th>' +
      '</tr></thead><tbody>' +
      list.map(function (u) {
        const st = S.userStats(u);
        return '<tr>' +
          '<td><div class="user-cell">' + U.avatar(u, 34) + '<strong>' + esc(U.fullName(u)) + '</strong></div></td>' +
          '<td>' + esc(u.position || '—') + '</td>' +
          '<td>' + esc(u.email) + '</td>' +
          '<td><span class="role-pill role-' + esc(u.role) + '">' + esc(U.ROLE[u.role]) + '</span></td>' +
          '<td>' + st.active + ' активн. / ' + st.overdue + ' проср.</td>' +
          '<td class="cell-actions">' +
            '<button type="button" class="icon-btn" data-action="edit-user" data-user-id="' + esc(u.id) + '" title="Редактировать">' + icon('edit', 16) + '</button>' +
            (u.id !== me.id ? '<button type="button" class="icon-btn danger-hover" data-action="delete-user" data-user-id="' + esc(u.id) + '" title="Удалить">' + icon('trash', 16) + '</button>' : '') +
          '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<div class="mobile-user-list">' + list.map(function (u) {
        const st = S.userStats(u);
        return '<div class="card mobile-user-card">' +
          '<div class="person-head">' + U.avatar(u, 42) + '<div><h3>' + esc(U.fullName(u)) + '</h3><p>' + esc(u.position) + '</p></div></div>' +
          '<div class="muted-xs">' + esc(u.email) + '</div>' +
          '<div class="role-pill role-' + esc(u.role) + '">' + esc(U.ROLE[u.role]) + '</div>' +
          '<div class="person-actions">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-action="edit-user" data-user-id="' + esc(u.id) + '">Редактировать</button>' +
            (u.id !== me.id ? '<button type="button" class="btn btn-ghost btn-sm danger-hover" data-action="delete-user" data-user-id="' + esc(u.id) + '">Удалить</button>' : '') +
          '</div></div>';
      }).join('') + '</div>';
  }

  NF.views = {
    pageTitle: pageTitle, login: login, sidebar: sidebar, topbar: topbar,
    dashboard: dashboard, myTasks: myTasks, projects: projects, projectPage: projectPage,
    taskPage: taskPage, team: team, personTasksModal: personTasksModal,
    notifications: notifications, bellDropdown: bellDropdown, globalSearch: globalSearch,
    settings: settings, users: users, notificationRow: notificationRow
  };
})(window);
