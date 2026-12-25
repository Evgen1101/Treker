/* NordFlow Tasks — хранилище данных и бизнес-логика */
(function (global) {
  'use strict';
  const NF = (global.NF = global.NF || {});
  const U = NF.utils;
  const STORAGE_KEY = 'nordflow_tasks_state_v1';

  const store = {
    state: null,
    listeners: [],

    init: function () {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.version === 1 && Array.isArray(parsed.users) && parsed.users.length) {
            this.state = parsed;
          }
        }
      } catch (e) {
        console.warn('Не удалось прочитать сохранённые данные:', e);
      }
      if (!this.state) {
        this.state = NF.seed();
        this.save();
      }
      this.checkDeadlineNotifications();
      return this.state;
    },

    save: function () {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        return true;
      } catch (e) {
        console.error('Ошибка сохранения:', e);
        NF.toast && NF.toast('Не удалось сохранить данные: переполнено хранилище', 'error');
        return false;
      }
    },

    resetDemo: function () {
      this.state = NF.seed();
      this.checkDeadlineNotifications();
      this.save();
      this.emit();
    },

    emit: function () {
      this.listeners.forEach(function (fn) { fn(); });
    },

    subscribe: function (fn) { this.listeners.push(fn); },

    // --- Доступ к сущностям ---
    user: function (id) { return this.state.users.find(function (u) { return u.id === id; }) || null; },
    project: function (id) { return this.state.projects.find(function (p) { return p.id === id; }) || null; },
    task: function (id) { return this.state.tasks.find(function (t) { return t.id === id; }) || null; },
    comment: function (id) { return this.state.comments.find(function (c) { return c.id === id; }) || null; },
    currentUser: function () { return this.user(this.state.session); },

    commentsFor: function (taskId) {
      return this.state.comments.filter(function (c) { return c.taskId === taskId; })
        .sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
    },
    historyFor: function (taskId) {
      return this.state.histories.filter(function (h) { return h.taskId === taskId; })
        .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    },
    tasksForProject: function (projectId) {
      return this.state.tasks.filter(function (t) { return t.projectId === projectId; });
    },

    // --- Права доступа ---
    isAdmin: function (u) { return !!u && u.role === 'admin'; },
    isPM: function (u) { return !!u && u.role === 'pm'; },

    canAccessProject: function (u, p) {
      if (!u || !p) return false;
      if (u.role === 'admin') return true;
      return p.managerId === u.id || (p.memberIds || []).indexOf(u.id) !== -1;
    },

    visibleProjects: function (u) {
      const self = this;
      return this.state.projects.filter(function (p) { return self.canAccessProject(u, p); });
    },

    visibleTasks: function (u) {
      if (!u) return [];
      const self = this;
      const allowed = this.visibleProjects(u).map(function (p) { return p.id; });
      return this.state.tasks.filter(function (t) {
        if (allowed.indexOf(t.projectId) === -1) return false;
        if (u.role === 'admin' || u.role === 'pm') return true;
        return t.executorId === u.id || t.assignerId === u.id;
      });
    },

    canManageProject: function (u, p) {
      if (!u || !p) return false;
      return u.role === 'admin' || (u.role === 'pm' && p.managerId === u.id);
    },

    canCreateProject: function (u) { return this.isAdmin(u); },
    canEditProject: function (u) { return this.isAdmin(u); },
    canManageUsers: function (u) { return this.isAdmin(u); },
    canArchiveProject: function (u) { return this.isAdmin(u); },

    canCreateTask: function (u, p) {
      if (!u || !p || p.status === 'archived') return false;
      if (u.role === 'admin') return true;
      if (u.role === 'pm') return p.managerId === u.id || (p.memberIds || []).indexOf(u.id) !== -1;
      return this.canAccessProject(u, p) && !!p.allowMemberTasks;
    },

    canEditTaskFull: function (u, t) {
      if (!u || !t) return false;
      if (u.role === 'admin') return true;
      const p = this.project(t.projectId);
      if (u.role === 'pm') return p && (p.managerId === u.id || (p.memberIds || []).indexOf(u.id) !== -1);
      return false;
    },

    canEditTaskStatus: function (u, t) {
      if (!u || !t) return false;
      return t.executorId === u.id || this.canEditTaskFull(u, t);
    },

    canAddAttachment: function (u, t) {
      if (!u || !t) return false;
      return t.executorId === u.id || t.assignerId === u.id || this.canEditTaskFull(u, t);
    },

    canViewEmployeeTasks: function (u) { return this.isAdmin(u) || this.isPM(u); },

    canEditComment: function (u, c) { return !!u && !!c && c.authorId === u.id; },
    canDeleteComment: function (u, c) { return !!u && !!c && (c.authorId === u.id || u.role === 'admin'); },

    // --- Авторизация ---
    login: function (email, password) {
      const norm = String(email || '').trim().toLowerCase();
      const pass = String(password || '');
      const u = this.state.users.find(function (x) { return x.email.toLowerCase() === norm; });
      if (!u || u.password !== pass) return { ok: false, error: 'Неверная электронная почта или пароль' };
      this.state.session = u.id;
      this.save();
      return { ok: true, user: u };
    },

    logout: function () {
      this.state.session = null;
      this.save();
    },

    setTheme: function (theme) {
      this.state.theme = theme === 'dark' ? 'dark' : 'light';
      this.save();
      this.applyTheme();
    },

    applyTheme: function () {
      document.documentElement.setAttribute('data-theme', this.state.theme || 'light');
    },

    // --- Уведомления ---
    notify: function (userId, type, title, text, extras) {
      if (!userId || userId === 'deleted') return;
      const e = extras || {};
      this.state.notifications.unshift({
        id: U.uid('n'), userId: userId, type: type, title: title, text: text,
        taskId: e.taskId || null, projectId: e.projectId || null,
        dedupeKey: e.dedupeKey || null,
        createdAt: new Date().toISOString(), read: false
      });
      if (this.state.notifications.length > 300) this.state.notifications.length = 300;
    },

    notificationsFor: function (u) {
      if (!u) return [];
      return this.state.notifications.filter(function (n) { return n.userId === u.id; })
        .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    },

    unreadCount: function (u) {
      return this.notificationsFor(u).filter(function (n) { return !n.read; }).length;
    },

    markRead: function (id) {
      const n = this.state.notifications.find(function (x) { return x.id === id; });
      if (n && !n.read) { n.read = true; this.save(); }
    },

    markAllRead: function (u) {
      this.notificationsFor(u).forEach(function (n) { n.read = true; });
      this.save();
    },

    checkDeadlineNotifications: function () {
      const today = U.toISO(new Date());
      if (this.state.deadlineCheckDate === today) return;
      const self = this;
      this.state.tasks.forEach(function (t) {
        if (t.status === 'done' || !t.dueDate || !t.executorId) return;
        const diff = U.daysUntil(t.dueDate);
        let type = null, title = null, text = null;
        if (diff < 0) {
          type = 'overdue';
          title = 'Просрочена задача ' + t.id;
          text = '«' + t.title + '» — срок истёк ' + Math.abs(diff) + ' ' + U.plural(Math.abs(diff), 'день', 'дня', 'дней') + ' назад';
        } else if (diff <= 2) {
          type = 'deadline';
          title = 'Приближается дедлайн: ' + t.id;
          text = '«' + t.title + '» — ' + (diff === 0 ? 'сегодня' : 'через ' + diff + ' ' + U.plural(diff, 'день', 'дня', 'дней'));
        }
        if (!type) return;
        const key = 'dl:' + t.id + ':' + type + ':' + today;
        const exists = self.state.notifications.some(function (n) { return n.dedupeKey === key; });
        if (!exists) self.notify(t.executorId, type, title, text, { taskId: t.id, projectId: t.projectId, dedupeKey: key });
      });
      this.state.deadlineCheckDate = today;
      this.save();
    },

    // --- История ---
    recordHistory: function (taskId, actorId, field, oldVal, newVal) {
      if (String(oldVal) === String(newVal)) return;
      this.state.histories.push({
        id: U.uid('h'), taskId: taskId, actorId: actorId, field: field,
        oldValue: oldVal == null ? '' : String(oldVal),
        newValue: newVal == null ? '' : String(newVal),
        createdAt: new Date().toISOString()
      });
    },

    historyLabel: function (h) {
      const fieldNames = {
        status: 'статус', priority: 'приоритет', dueDate: 'срок', executorId: 'исполнитель',
        assignerId: 'постановщик', title: 'название', description: 'описание',
        projectId: 'проект', tags: 'теги', attachments: 'вложения'
      };
      const val = function (f, v) {
        if (f === 'status') return U.STATUS[v] ? U.STATUS[v].label : v;
        if (f === 'priority') return U.PRIORITY[v] ? U.PRIORITY[v].label : v;
        if (f === 'dueDate') return U.formatDate(v);
        if (f === 'executorId' || f === 'assignerId') return U.fullName(this.user(v));
        if (f === 'projectId') { const p = this.project(v); return p ? p.name : v; }
        return v || '—';
      }.bind(this);
      if (h.field === 'created') return 'создал задачу';
      return 'изменил ' + (fieldNames[h.field] || h.field) + ': «' + val(h.field, h.oldValue) + '» → «' + val(h.field, h.newValue) + '»';
    },

    // --- Задачи ---
    createTask: function (data, actor) {
      const id = U.nextTaskKey(this.state.tasks);
      const now = new Date().toISOString();
      const task = {
        id: id,
        title: String(data.title || '').trim(),
        description: String(data.description || '').trim(),
        projectId: data.projectId,
        status: data.status || 'backlog',
        executorId: data.executorId,
        assignerId: data.assignerId || actor.id,
        priority: data.priority || 'medium',
        createdAt: data.createdAt || now,
        dueDate: data.dueDate || '',
        tags: Array.isArray(data.tags) ? data.tags : [],
        attachments: Array.isArray(data.attachments) ? data.attachments : [],
        updatedAt: now
      };
      this.state.tasks.unshift(task);
      this.recordHistory(id, actor.id, 'created', '', id);
      const p = this.project(task.projectId);
      if (p) p.updatedAt = now;
      if (task.executorId && task.executorId !== actor.id) {
        this.notify(task.executorId, 'assigned', 'Новая задача: ' + id,
          U.fullName(actor) + ' назначил вам задачу «' + task.title + '»',
          { taskId: id, projectId: task.projectId });
      }
      this.save();
      return task;
    },

    updateTask: function (id, patch, actor) {
      const t = this.task(id);
      if (!t) return null;
      const now = new Date().toISOString();
      const fields = ['title', 'description', 'projectId', 'status', 'executorId', 'assignerId', 'priority', 'dueDate', 'tags', 'attachments'];
      const changed = {};
      fields.forEach(function (f) {
        if (!(f in patch)) return;
        const oldVal = Array.isArray(t[f]) ? t[f].slice() : (t[f] == null ? '' : t[f]);
        let newVal = patch[f];
        if (f === 'tags') newVal = Array.isArray(newVal) ? newVal.slice() : [];
        if (f === 'attachments') newVal = Array.isArray(newVal) ? newVal.slice() : [];
        if (JSON.stringify(oldVal) === JSON.stringify(newVal)) return;
        t[f] = newVal;
        changed[f] = { old: oldVal, next: newVal };
      });
      if (!Object.keys(changed).length) return t;
      t.updatedAt = now;
      Object.keys(changed).forEach(function (f) {
        this.recordHistory(id, actor.id, f, changed[f].old, changed[f].next);
      }.bind(this));
      const p = this.project(t.projectId);
      if (p) p.updatedAt = now;

      if (changed.executorId && changed.executorId.next) {
        this.notify(changed.executorId.next, 'assigned', 'Новая задача: ' + id,
          U.fullName(actor) + ' назначил вам задачу «' + t.title + '»',
          { taskId: id, projectId: t.projectId });
      }
      if (changed.dueDate) {
        if (t.executorId && t.executorId !== actor.id) {
          this.notify(t.executorId, 'dueDate', 'Изменён срок задачи ' + id,
            '«' + t.title + '»: ' + U.formatDate(changed.dueDate.old) + ' → ' + U.formatDate(changed.dueDate.next),
            { taskId: id, projectId: t.projectId });
        }
      }
      if (changed.status) {
        const targets = [t.executorId, t.assignerId].filter(function (x, i, arr) { return x && x !== actor.id && arr.indexOf(x) === i; });
        targets.forEach(function (uid) {
          this.notify(uid, 'status', 'Изменён статус: ' + id,
            U.fullName(actor) + ' перевёл «' + t.title + '» в «' + (U.STATUS[t.status] ? U.STATUS[t.status].label : t.status) + '»',
            { taskId: id, projectId: t.projectId });
        }.bind(this));
      }
      this.save();
      return t;
    },

    deleteTask: function (id) {
      const idx = this.state.tasks.findIndex(function (t) { return t.id === id; });
      if (idx === -1) return false;
      this.state.tasks.splice(idx, 1);
      this.state.comments = this.state.comments.filter(function (c) { return c.taskId !== id; });
      this.state.histories = this.state.histories.filter(function (h) { return h.taskId !== id; });
      this.save();
      return true;
    },

    // --- Комментарии ---
    addComment: function (taskId, text, actor) {
      const c = {
        id: U.uid('c'), taskId: taskId, authorId: actor.id,
        text: String(text || '').trim(), createdAt: new Date().toISOString()
      };
      this.state.comments.push(c);
      const t = this.task(taskId);
      if (t) {
        t.updatedAt = c.createdAt;
        const targets = [t.executorId, t.assignerId].filter(function (x, i, arr) { return x && x !== actor.id && arr.indexOf(x) === i; });
        const short = c.text.length > 90 ? c.text.slice(0, 90) + '…' : c.text;
        targets.forEach(function (uid) {
          this.notify(uid, 'comment', 'Новый комментарий в ' + taskId,
            U.fullName(actor) + ': «' + short + '»',
            { taskId: taskId, projectId: t.projectId });
        }.bind(this));
      }
      this.save();
      return c;
    },

    updateComment: function (id, text, actor) {
      const c = this.comment(id);
      if (!c || !this.canEditComment(actor, c)) return null;
      c.text = String(text || '').trim();
      c.updatedAt = new Date().toISOString();
      this.save();
      return c;
    },

    deleteComment: function (id, actor) {
      const c = this.comment(id);
      if (!c || !this.canDeleteComment(actor, c)) return false;
      this.state.comments = this.state.comments.filter(function (x) { return x.id !== id; });
      this.save();
      return true;
    },

    // --- Проекты ---
    createProject: function (data, actor) {
      const now = new Date().toISOString();
      const p = {
        id: U.uid('p'), name: String(data.name || '').trim(),
        description: String(data.description || '').trim(),
        managerId: data.managerId, memberIds: (data.memberIds || []).slice(),
        startDate: data.startDate || U.toISO(new Date()),
        endDate: data.endDate || '',
        status: data.status || 'planning',
        allowMemberTasks: !!data.allowMemberTasks,
        createdAt: now, updatedAt: now
      };
      if (p.memberIds.indexOf(p.managerId) === -1) p.memberIds.push(p.managerId);
      this.state.projects.push(p);
      p.memberIds.forEach(function (uid) {
        if (uid !== actor.id) {
          this.notify(uid, 'project', 'Новый проект: ' + p.name,
            U.fullName(actor) + ' добавил вас в участники проекта',
            { projectId: p.id });
        }
      }.bind(this));
      this.save();
      return p;
    },

    updateProject: function (id, patch, actor) {
      const p = this.project(id);
      if (!p) return null;
      Object.keys(patch).forEach(function (k) {
        if (k === 'memberIds' || k === 'allowMemberTasks' || k in p) p[k] = patch[k];
      });
      if (p.memberIds.indexOf(p.managerId) === -1) p.memberIds.push(p.managerId);
      p.updatedAt = new Date().toISOString();
      const added = (patch.memberIds || []).filter(function (uid) {
        return uid !== actor.id && this.state.notifications.every(function (n) { return !(n.projectId === id && n.type === 'project' && n.text.indexOf('добавил вас') !== -1); });
      }.bind(this));
      added.forEach(function (uid) {
        this.notify(uid, 'project', 'Вас добавили в проект', p.name, { projectId: p.id });
      }.bind(this));
      this.save();
      return p;
    },

    // --- Пользователи ---
    createUser: function (data) {
      const u = {
        id: U.uid('u'), firstName: String(data.firstName || '').trim(),
        lastName: String(data.lastName || '').trim(), position: String(data.position || '').trim(),
        email: String(data.email || '').trim().toLowerCase(),
        password: String(data.password || 'nordflow'),
        role: data.role || 'employee', avatar: null, createdAt: new Date().toISOString()
      };
      this.state.users.push(u);
      this.save();
      return u;
    },

    updateUser: function (id, patch) {
      const u = this.user(id);
      if (!u) return null;
      ['firstName', 'lastName', 'position', 'email', 'password', 'role', 'avatar'].forEach(function (k) {
        if (k in patch) u[k] = patch[k];
      });
      if (u.email) u.email = u.email.trim().toLowerCase();
      this.save();
      return u;
    },

    deleteUser: function (id) {
      if (id === this.state.session) return false;
      this.state.users = this.state.users.filter(function (u) { return u.id !== id; });
      this.state.projects.forEach(function (p) {
        p.memberIds = p.memberIds.filter(function (x) { return x !== id; });
        if (p.managerId === id) p.managerId = null;
      });
      this.state.tasks.forEach(function (t) {
        if (t.executorId === id) t.executorId = '';
        if (t.assignerId === id) t.assignerId = '';
      });
      this.save();
      return true;
    },

    // --- Сводки ---
    projectStats: function (p) {
      const tasks = this.tasksForProject(p.id);
      const open = tasks.filter(function (t) { return t.status !== 'done'; });
      const overdue = open.filter(function (t) { return U.isOverdue(t); });
      const done = tasks.filter(function (t) { return t.status === 'done'; });
      return { total: tasks.length, open: open.length, overdue: overdue.length, done: done.length };
    },

    userStats: function (u) {
      const active = this.state.tasks.filter(function (t) { return t.executorId === u.id && t.status !== 'done'; });
      const overdue = active.filter(function (t) { return U.isOverdue(t); });
      const capacity = 6;
      return { active: active.length, overdue: overdue.length, load: Math.min(100, Math.round(active.length / capacity * 100)) };
    },

    recentUpdates: function (u, limit) {
      const projects = this.visibleProjects(u).map(function (p) { return p.id; });
      const items = [];
      this.state.tasks.forEach(function (t) {
        if (projects.indexOf(t.projectId) === -1) return;
        items.push({ createdAt: t.updatedAt, taskId: t.id, projectId: t.projectId, type: 'task',
          text: 'Обновлена задача «' + t.title + '»', actorId: t.assignerId });
      });
      this.state.comments.forEach(function (c) {
        const t = store.task(c.taskId);
        if (!t || projects.indexOf(t.projectId) === -1) return;
        items.push({ createdAt: c.createdAt, taskId: c.taskId, projectId: t.projectId, type: 'comment',
          text: 'Комментарий в «' + t.title + '»: ' + (c.text.length > 70 ? c.text.slice(0, 70) + '…' : c.text), actorId: c.authorId });
      });
      this.state.histories.forEach(function (h) {
        const t = store.task(h.taskId);
        if (!t || projects.indexOf(t.projectId) === -1 || h.field === 'created') return;
        items.push({ createdAt: h.createdAt, taskId: h.taskId, projectId: t.projectId, type: 'history',
          text: h.taskId + ': ' + store.historyLabel(h), actorId: h.actorId });
      });
      return items.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); })
        .filter(function (item, i, arr) {
          return arr.findIndex(function (x) { return x.taskId === item.taskId && x.type === item.type && x.createdAt === item.createdAt; }) === i;
        })
        .slice(0, limit || 6);
    }
  };

  NF.store = store;
})(window);
