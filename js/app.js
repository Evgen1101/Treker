/* NordFlow Tasks — маршрутизация и обработка событий */
(function (global) {
  'use strict';
  const NF = (global.NF = global.NF || {});
  const U = NF.utils;
  const S = NF.store;
  const UI = NF.ui;
  const V = NF.views;
  const F = NF.forms;
  const esc = U.escapeHtml;

  const app = {
    route: { name: 'dashboard', params: {} },
    filters: {
      myView: 'list',
      my: { q: '', status: '', projectId: '', priority: '', due: '', overdue: false },
      projects: { q: '', status: '', showArchived: false },
      projectTasks: { q: '', status: '', priority: '', executorId: '', overdue: false },
      team: { q: '' },
      users: { q: '', role: '' },
      notifUnread: false
    },

    init: function () {
      S.init();
      S.applyTheme();
      window.addEventListener('hashchange', function () { app.render(); });
      document.addEventListener('click', app.onClick);
      document.addEventListener('submit', app.onSubmit);
      document.addEventListener('change', app.onChange);
      document.addEventListener('input', app.onInput);
      document.addEventListener('keydown', app.onKeydown);
      document.addEventListener('dragstart', app.onDragStart);
      document.addEventListener('dragover', app.onDragOver);
      document.addEventListener('dragleave', app.onDragLeave);
      document.addEventListener('drop', app.onDrop);
      document.addEventListener('dragend', app.onDragEnd);
      if (!location.hash) location.replace('#/dashboard');
      app.parseHash();
      app.render();
    },

    parseHash: function () {
      const raw = (location.hash || '#/dashboard').replace(/^#\/?/, '');
      const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
      const name = parts[0] || 'dashboard';
      const valid = ['dashboard', 'my-tasks', 'projects', 'project', 'task', 'team', 'notifications', 'settings', 'users'];
      if (valid.indexOf(name) === -1) return { name: 'dashboard', params: {} };
      return {
        name: name,
        params: { id: parts[1] || '', tab: parts[2] || 'board' }
      };
    },

    navigate: function (name, params) {
      let hash = '#/' + name;
      if (params && params.id) hash += '/' + encodeURIComponent(params.id);
      if (params && params.tab) hash += '/' + encodeURIComponent(params.tab);
      if (location.hash === hash) app.render();
      else location.hash = hash;
    },

    refresh: function () {
      app.route = app.parseHash();
      app.render();
    },

    contentHTML: function (route, me) {
      switch (route.name) {
        case 'dashboard': return V.dashboard(me);
        case 'my-tasks': return V.myTasks(me);
        case 'projects': return V.projects(me);
        case 'project': return V.projectPage(route, me);
        case 'task': return V.taskPage(route, me);
        case 'team': return V.team(route, me);
        case 'notifications': return V.notifications(me);
        case 'settings': return V.settings(me);
        case 'users': return S.canManageUsers(me) ? V.users(me) : V.dashboard(me);
        default: return V.dashboard(me);
      }
    },

    render: function () {
      const root = document.getElementById('app');
      if (!root) return;
      app.route = app.parseHash();
      const me = S.currentUser();
      document.title = V.pageTitle(app.route);
      S.checkDeadlineNotifications();

      if (!me) {
        root.innerHTML = V.login();
        return;
      }
      if (app.route.name === 'users' && !S.canManageUsers(me)) {
        app.route = { name: 'dashboard', params: {} };
        location.replace('#/dashboard');
      }
      root.innerHTML = '<div class="app-shell">' +
        V.sidebar(app.route, me) +
        '<div class="app-body">' +
          V.topbar(app.route, me) +
          '<main class="content" id="content">' + app.contentHTML(app.route, me) + '</main>' +
        '</div>' +
      '</div>' +
      '<div class="sidebar-backdrop" data-action="close-sidebar"></div>' +
      '<div id="modal-root"></div>';
    },

    renderContent: function (preserveSelector) {
      const host = document.getElementById('content');
      const me = S.currentUser();
      if (!host || !me) return app.render();
      let caret = null;
      let active = null;
      if (preserveSelector) {
        active = document.querySelector(preserveSelector);
        if (active) caret = active.selectionStart;
      }
      host.innerHTML = app.contentHTML(app.route, me);
      if (active && preserveSelector) {
        const next = document.querySelector(preserveSelector);
        if (next) {
          next.focus();
          if (caret != null && next.setSelectionRange) {
            try { next.setSelectionRange(caret, caret); } catch (e) {}
          }
        }
      }
      // обновляем счётчик непрочитанных в сайдбаре
      const badge = document.querySelector('.sidebar [data-nav="notifications"] .nav-badge');
      const unread = S.unreadCount(me);
      const navItem = document.querySelector('.sidebar [data-nav="notifications"]');
      if (navItem) {
        let b = navItem.querySelector('.nav-badge');
        if (unread && !b) {
          b = document.createElement('span');
          b.className = 'nav-badge';
          navItem.appendChild(b);
        }
        if (b) {
          b.textContent = unread;
          if (!unread) b.remove();
        }
      }
      void badge;
    },

    closeDropdowns: function () {
      const search = document.getElementById('search-results');
      if (search) search.hidden = true;
      const bell = document.getElementById('bell-dropdown');
      if (bell) bell.hidden = true;
    },

    filterSelector: function (el) {
      const attrs = ['data-filter', 'data-project-filter', 'data-ptask-filter', 'data-users-filter', 'data-team-filter'];
      for (let i = 0; i < attrs.length; i++) {
        if (el.hasAttribute(attrs[i])) return '[' + attrs[i] + '="' + el.getAttribute(attrs[i]) + '"]';
      }
      return null;
    },

    onClick: function (e) {
      const actionEl = e.target.closest('[data-action]');
      const me = S.currentUser();

      // Закрытие выпадающих панелей при клике вне них
      if (!e.target.closest('.topbar-search') && !e.target.closest('.bell-wrap')) app.closeDropdowns();

      if (!actionEl) {
        if (e.target.closest('.sidebar-backdrop')) document.body.classList.remove('sidebar-open');
        return;
      }
      const action = actionEl.getAttribute('data-action');
      const id = actionEl.getAttribute('data-task-id') || actionEl.getAttribute('data-project-id') || actionEl.getAttribute('data-user-id') || '';
      const sel = app.filterSelector(actionEl);

      switch (action) {
        case 'open-task':
          if (e.target.closest('[data-stop]')) return;
          app.navigate('task', { id: actionEl.getAttribute('data-task-id') });
          return;
        case 'open-project':
          if (e.target.closest('[data-stop]')) return;
          app.navigate('project', { id: actionEl.getAttribute('data-project-id'), tab: 'board' });
          return;
        case 'close-modal':
          if (e.target === actionEl || e.target.closest('[data-modal-dialog]') === null || actionEl.classList.contains('icon-btn') || actionEl.classList.contains('btn')) {
            UI.closeModal();
          }
          return;
        case 'close-sidebar':
          document.body.classList.remove('sidebar-open');
          return;
        case 'toggle-sidebar':
          document.body.classList.toggle('sidebar-open');
          return;
        case 'toggle-theme':
          S.setTheme(S.state.theme === 'dark' ? 'light' : 'dark');
          app.render();
          return;
        case 'set-theme':
          S.setTheme(actionEl.getAttribute('data-theme'));
          app.render();
          UI.toast('Тема обновлена');
          return;
        case 'toggle-bell': {
          const dd = document.getElementById('bell-dropdown');
          dd.innerHTML = V.bellDropdown(me);
          dd.hidden = !dd.hidden;
          return;
        }
        case 'toggle-password': {
          const input = actionEl.closest('.password-wrap').querySelector('input');
          const show = input.type === 'password';
          input.type = show ? 'text' : 'password';
          actionEl.innerHTML = U.icon(show ? 'eyeOff' : 'eye', 18);
          return;
        }
        case 'demo-login': {
          const form = document.getElementById('login-form');
          if (form) {
            form.elements.email.value = actionEl.getAttribute('data-email');
            form.elements.password.value = 'nordflow';
            form.elements.email.focus();
          }
          return;
        }
        case 'logout':
          S.logout();
          UI.closeModal();
          location.hash = '#/dashboard';
          app.render();
          return;
        case 'create-task':
          F.taskForm(null, actionEl.getAttribute('data-project-id'));
          return;
        case 'edit-task': {
          const t = S.task(actionEl.getAttribute('data-task-id'));
          if (t && S.canEditTaskFull(me, t)) F.taskForm(t);
          return;
        }
        case 'delete-task': {
          const t = S.task(actionEl.getAttribute('data-task-id'));
          if (!t) return;
          UI.confirmDialog('Удалить задачу ' + t.id, 'Задача «' + t.title + '» и её комментарии будут удалены без возможности восстановления.', function () {
            S.deleteTask(t.id);
            UI.toast('Задача удалена');
            app.navigate('projects', { id: t.projectId, tab: 'board' });
          });
          return;
        }
        case 'create-project':
          F.projectForm(null);
          return;
        case 'edit-project': {
          e.stopPropagation();
          const p = S.project(actionEl.getAttribute('data-project-id'));
          if (p && S.canEditProject(me)) F.projectForm(p);
          return;
        }
        case 'archive-project': {
          const p = S.project(actionEl.getAttribute('data-project-id'));
          if (!p || !S.canArchiveProject(me)) return;
          UI.confirmDialog('Архивировать проект', 'Проект «' + p.name + '» получит статус «Архивный» и скроется из основного списка.', function () {
            S.updateProject(p.id, { status: 'archived' }, me);
            UI.toast('Проект архивирован');
            app.refresh();
          });
          return;
        }
        case 'add-members': {
          const p = S.project(actionEl.getAttribute('data-project-id'));
          if (p && S.canManageProject(me, p)) F.memberPicker(p);
          return;
        }
        case 'remove-member': {
          const p = S.project(actionEl.getAttribute('data-project-id'));
          const uid = actionEl.getAttribute('data-user-id');
          if (!p || !S.canManageProject(me, p) || p.managerId === uid) return;
          S.updateProject(p.id, { memberIds: p.memberIds.filter(function (x) { return x !== uid; }) }, me);
          UI.toast('Участник удалён из проекта');
          app.refresh();
          return;
        }
        case 'create-user':
          F.userForm(null);
          return;
        case 'edit-user': {
          const u = S.user(actionEl.getAttribute('data-user-id'));
          if (u) F.userForm(u);
          return;
        }
        case 'delete-user': {
          const u = S.user(actionEl.getAttribute('data-user-id'));
          if (!u) return;
          UI.confirmDialog('Удалить пользователя', 'Удалить ' + U.fullName(u) + ' из системы? Назначенные задачи останутся без исполнителя.', function () {
            S.deleteUser(u.id);
            UI.toast('Пользователь удалён');
            app.refresh();
          });
          return;
        }
        case 'person-tasks':
          V.personTasksModal(actionEl.getAttribute('data-user-id'));
          return;
        case 'edit-comment': {
          const c = S.comment(actionEl.getAttribute('data-comment-id'));
          if (!c || !S.canEditComment(me, c)) return;
          const box = actionEl.closest('.comment');
          const textEl = box.querySelector('.comment-text');
          const editor = document.createElement('div');
          editor.className = 'comment-editor';
          editor.innerHTML = '<textarea rows="3">' + esc(c.text) + '</textarea>' +
            '<div class="comment-actions"><button type="button" class="btn btn-primary btn-sm" data-comment-save="' + esc(c.id) + '">Сохранить</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-comment-cancel="1">Отмена</button></div>';
          textEl.replaceWith(editor);
          editor.querySelector('[data-comment-save]').addEventListener('click', function () {
            const val = editor.querySelector('textarea').value.trim();
            if (!val) return UI.toast('Комментарий не может быть пустым', 'error');
            S.updateComment(c.id, val, me);
            UI.toast('Комментарий обновлён');
            app.refresh();
          });
          editor.querySelector('[data-comment-cancel]').addEventListener('click', app.refresh);
          return;
        }
        case 'delete-comment': {
          const c = S.comment(actionEl.getAttribute('data-comment-id'));
          if (!c || !S.canDeleteComment(me, c)) return;
          UI.confirmDialog('Удалить комментарий', 'Удалить комментарий ' + U.fullName(S.user(c.authorId)) + '?', function () {
            S.deleteComment(c.id, me);
            UI.toast('Комментарий удалён');
            app.refresh();
          });
          return;
        }
        case 'read-notification':
          S.markRead(actionEl.getAttribute('data-notification-id'));
          return;
        case 'read-all-notifications':
          S.markAllRead(me);
          app.closeDropdowns();
          app.refresh();
          UI.toast('Все уведомления прочитаны');
          return;
        case 'reset-my-filters':
          app.filters.my = { q: '', status: '', projectId: '', priority: '', due: '', overdue: false };
          app.renderContent();
          return;
        case 'my-view':
          app.filters.myView = actionEl.getAttribute('data-view');
          app.renderContent();
          return;
        case 'notif-view':
          app.filters.notifUnread = actionEl.getAttribute('data-unread') === '1';
          app.renderContent();
          return;
        case 'reset-demo':
          UI.confirmDialog('Сбросить демо-данные', 'Все созданные задачи, проекты, комментарии и настройки профиля будут заменены исходным набором.', function () {
            S.resetDemo();
            app.render();
            UI.toast('Демо-данные восстановлены');
          });
          return;
        default:
          void id; void sel;
      }
    },

    onSubmit: function (e) {
      const form = e.target;
      const me = S.currentUser();
      if (form.id === 'login-form') {
        e.preventDefault();
        const res = S.login(form.elements.email.value, form.elements.password.value);
        const errBox = document.getElementById('login-error');
        if (!res.ok) {
          errBox.textContent = res.error;
          errBox.hidden = false;
          return;
        }
        errBox.hidden = true;
        location.hash = '#/dashboard';
        app.render();
        return;
      }
      const action = form.getAttribute('data-action');
      if (action === 'add-comment') {
        e.preventDefault();
        const text = form.elements.text.value.trim();
        if (!text) return;
        S.addComment(form.getAttribute('data-task-id'), text, me);
        UI.toast('Комментарий добавлен');
        app.refresh();
        return;
      }
      if (action === 'quick-attach') {
        e.preventDefault();
        const t = S.task(form.getAttribute('data-task-id'));
        if (!t || !S.canAddAttachment(me, t)) return;
        let url = form.elements.url.value.trim();
        if (!url) return;
        if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
        const name = form.elements.name.value.trim() || url;
        S.updateTask(t.id, { attachments: (t.attachments || []).concat([{ id: U.uid('a'), type: 'link', name: name, url: url }]) }, me);
        UI.toast('Ссылка прикреплена');
        app.refresh();
        return;
      }
      if (action === 'save-profile') {
        e.preventDefault();
        const fd = new FormData(form);
        S.updateUser(me.id, {
          firstName: String(fd.get('firstName') || '').trim(),
          lastName: String(fd.get('lastName') || '').trim(),
          position: String(fd.get('position') || '').trim()
        });
        UI.toast('Профиль сохранён');
        app.refresh();
        return;
      }
      if (action === 'change-password') {
        e.preventDefault();
        const fd = new FormData(form);
        const cur = String(fd.get('current') || '');
        const np = String(fd.get('newPass') || '');
        const rep = String(fd.get('repeat') || '');
        const errBox = form.querySelector('#password-error');
        let msg = '';
        if (cur !== me.password) msg = 'Текущий пароль указан неверно';
        else if (np.length < 4) msg = 'Новый пароль должен быть не короче 4 символов';
        else if (np !== rep) msg = 'Новые пароли не совпадают';
        if (msg) { errBox.textContent = msg; errBox.hidden = false; return; }
        S.updateUser(me.id, { password: np });
        form.reset();
        errBox.hidden = true;
        UI.toast('Пароль обновлён');
      }
    },

    onChange: function (e) {
      const el = e.target;
      const me = S.currentUser();
      if (!me) return;

      if (el.getAttribute('data-action') === 'quick-status') {
        const t = S.task(el.getAttribute('data-task-id'));
        if (!t || !S.canEditTaskStatus(me, t)) {
          app.refresh();
          return UI.toast('Недостаточно прав для изменения статуса', 'error');
        }
        S.updateTask(t.id, { status: el.value }, me);
        UI.toast('Статус ' + t.id + ': ' + U.STATUS[el.value].label);
        app.refresh();
        return;
      }
      if (el.id === 'profile-photo') {
        const file = el.files && el.files[0];
        if (!file) return;
        if (file.size > 400 * 1024) return UI.toast('Выберите изображение до 400 КБ', 'error');
        const reader = new FileReader();
        reader.onload = function () {
          const img = new Image();
          img.onload = function () {
            const size = 200;
            const canvas = document.createElement('canvas');
            canvas.width = size; canvas.height = size;
            const ctx = canvas.getContext('2d');
            const side = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
            S.updateUser(me.id, { avatar: canvas.toDataURL('image/jpeg', 0.8) });
            UI.toast('Фотография обновлена');
            app.refresh();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
        return;
      }
      app.applyFilter(el);
    },

    onInput: function (e) {
      const el = e.target;
      if (el.id === 'global-search') {
        const box = document.getElementById('search-results');
        if (box) {
          box.innerHTML = V.globalSearch(el.value);
          box.hidden = !el.value.trim() || el.value.trim().length < 2;
        }
        return;
      }
      if (el.matches('input[type="search"][data-filter],input[type="search"][data-project-filter],input[type="search"][data-ptask-filter],input[type="search"][data-users-filter],input[type="search"][data-team-filter]')) {
        app.applyFilter(el, true);
      }
    },

    applyFilter: function (el, preserveFocus) {
      const attr = ['data-filter', 'data-project-filter', 'data-ptask-filter', 'data-users-filter', 'data-team-filter']
        .find(function (a) { return el.hasAttribute(a); });
      if (!attr) return;
      const key = el.getAttribute(attr);
      const val = el.type === 'checkbox' ? el.checked : el.value;
      let target = null, selector = null;
      if (attr === 'data-filter') { target = app.filters.my; selector = '[data-filter="' + key + '"]'; }
      else if (attr === 'data-project-filter') { target = app.filters.projects; selector = '[data-project-filter="' + key + '"]'; }
      else if (attr === 'data-ptask-filter') { target = app.filters.projectTasks; selector = '[data-ptask-filter="' + key + '"]'; }
      else if (attr === 'data-users-filter') { target = app.filters.users; selector = '[data-users-filter="' + key + '"]'; }
      else if (attr === 'data-team-filter') { target = app.filters.team; selector = '[data-team-filter="' + key + '"]'; }
      if (target) {
        target[key] = val;
        app.renderContent(preserveFocus ? selector : null);
      }
    },

    onKeydown: function (e) {
      if (e.key === 'Escape') {
        UI.closeModal();
        app.closeDropdowns();
        document.body.classList.remove('sidebar-open');
      }
    },

    onDragStart: function (e) {
      const card = e.target.closest('.task-card[draggable="true"]');
      if (!card) return;
      e.dataTransfer.setData('text/plain', card.getAttribute('data-task-id'));
      e.dataTransfer.effectAllowed = 'move';
      card.classList.add('dragging');
    },

    onDragOver: function (e) {
      const body = e.target.closest('.kanban-body[data-drop-status]');
      if (!body) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      body.classList.add('drag-over');
    },

    onDragLeave: function (e) {
      const body = e.target.closest('.kanban-body[data-drop-status]');
      if (body && !body.contains(e.relatedTarget)) body.classList.remove('drag-over');
    },

    onDrop: function (e) {
      const body = e.target.closest('.kanban-body[data-drop-status]');
      if (!body) return;
      e.preventDefault();
      body.classList.remove('drag-over');
      const taskId = e.dataTransfer.getData('text/plain');
      const status = body.getAttribute('data-drop-status');
      const me = S.currentUser();
      const t = S.task(taskId);
      if (!t || !U.STATUS[status]) return;
      if (!S.canEditTaskStatus(me, t)) return UI.toast('Недостаточно прав для перемещения этой задачи', 'error');
      if (t.status === status) return;
      S.updateTask(t.id, { status: status }, me);
      UI.toast(t.id + ' → ' + U.STATUS[status].label);
      app.refresh();
    },

    onDragEnd: function () {
      document.querySelectorAll('.task-card.dragging').forEach(function (c) { c.classList.remove('dragging'); });
      document.querySelectorAll('.kanban-body.drag-over').forEach(function (c) { c.classList.remove('drag-over'); });
    }
  };

  NF.app = app;
  document.addEventListener('DOMContentLoaded', app.init);
})(window);
