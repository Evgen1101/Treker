/* NordFlow Tasks — общие UI-компоненты */
(function (global) {
  'use strict';
  const NF = (global.NF = global.NF || {});
  const U = NF.utils;
  const S = NF.store;
  const esc = U.escapeHtml;

  function statusBadge(status) {
    const st = U.STATUS[status] || { label: status, color: '#7c8ba1' };
    return '<span class="badge badge-status" style="--badge-color:' + st.color + '">' + esc(st.label) + '</span>';
  }

  function priorityBadge(priority) {
    const p = U.PRIORITY[priority] || U.PRIORITY.medium;
    return '<span class="badge badge-priority" style="--badge-color:' + p.color + ';--badge-bg:' + p.bg + '">' +
      '<span class="priority-dot"></span>' + esc(p.label) + '</span>';
  }

  function projectStatusBadge(status) {
    const st = U.PROJECT_STATUS[status] || { label: status, color: '#7c8ba1' };
    return '<span class="badge badge-status" style="--badge-color:' + st.color + '">' + esc(st.label) + '</span>';
  }

  function dueBadge(task) {
    const overdue = U.isOverdue(task);
    const soon = U.isDueSoon(task, 1);
    let cls = 'due-chip';
    if (overdue) cls += ' is-overdue';
    else if (soon) cls += ' is-soon';
    else if (task.status === 'done') cls += ' is-done';
    return '<span class="' + cls + '">' + U.icon('calendar', 13) + '<span>' + esc(U.dueBadgeText(task)) + '</span></span>';
  }

  function commentCount(taskId) {
    return S.state.comments.filter(function (c) { return c.taskId === taskId; }).length;
  }

  function attachmentCount(task) {
    return (task.attachments || []).length;
  }

  function userChip(userId, size) {
    const u = S.user(userId);
    if (!u) return '<span class="user-chip muted">' + U.avatar(null, size || 24) + '<span>Не назначен</span></span>';
    return '<span class="user-chip" title="' + esc(U.fullName(u)) + '">' + U.avatar(u, size || 24) + '<span>' + esc(U.fullName(u)) + '</span></span>';
  }

  function statusSelect(task, context) {
    const me = S.currentUser();
    if (!S.canEditTaskStatus(me, task)) return statusBadge(task.status);
    return '<select class="inline-status" data-action="quick-status" data-task-id="' + esc(task.id) + '" data-context="' + esc(context || '') + '" aria-label="Изменить статус">' +
      U.STATUS_ORDER.map(function (st) {
        return '<option value="' + st + '"' + (st === task.status ? ' selected' : '') + '>' + esc(U.STATUS[st].label) + '</option>';
      }).join('') + '</select>';
  }

  function taskCard(task, opts) {
    const o = opts || {};
    const p = S.project(task.projectId);
    const overdue = U.isOverdue(task);
    const cc = commentCount(task.id);
    const ac = attachmentCount(task);
    const cls = 'task-card' + (overdue ? ' is-overdue' : '') + (o.draggable ? ' is-draggable' : '');
    return '<article class="' + cls + '" draggable="' + (o.draggable ? 'true' : 'false') + '" data-task-id="' + esc(task.id) + '" data-action="open-task">' +
      '<div class="task-card-top">' +
        '<span class="task-id">' + esc(task.id) + '</span>' +
        priorityBadge(task.priority) +
      '</div>' +
      '<h4 class="task-card-title">' + esc(task.title) + '</h4>' +
      (o.showProject && p ? '<div class="task-card-project">' + esc(p.name) + '</div>' : '') +
      (o.showStatus ? '<div class="task-card-row" data-stop>' + statusSelect(task, o.context) + '</div>' : '') +
      '<div class="task-card-meta">' +
        '<div class="task-card-assignee">' + U.avatar(S.user(task.executorId), 26) + '<span>' + esc(U.fullName(S.user(task.executorId))) + '</span></div>' +
        dueBadge(task) +
      '</div>' +
      '<div class="task-card-footer">' +
        '<div class="task-card-badges">' +
          (o.showStatus ? statusBadge(task.status) : '<span class="status-text" style="color:' + U.STATUS[task.status].color + '">' + esc(U.STATUS[task.status].label) + '</span>') +
          (o.showAssigner ? '<span class="muted-xs">Постановщик: ' + esc(U.fullName(S.user(task.assignerId))) + '</span>' : '') +
        '</div>' +
        '<div class="task-card-counters">' +
          (cc ? '<span title="Комментарии">' + U.icon('comment', 14) + cc + '</span>' : '') +
          (ac ? '<span title="Вложения">' + U.icon('paperclip', 14) + ac + '</span>' : '') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function projectCard(project, opts) {
    const o = opts || {};
    const st = S.projectStats(project);
    const mgr = S.user(project.managerId);
    const me = S.currentUser();
    const canEdit = S.canEditProject(me);
    return '<article class="project-card" data-action="open-project" data-project-id="' + esc(project.id) + '">' +
      '<div class="project-card-head">' +
        '<span class="project-initials" style="background:' + U.avatarColor({ id: project.id }) + '">' + esc(project.name.slice(0, 2).toUpperCase()) + '</span>' +
        '<div class="project-card-actions">' +
          projectStatusBadge(project.status) +
          (canEdit ? '<button type="button" class="icon-btn" data-action="edit-project" data-project-id="' + esc(project.id) + '" title="Редактировать проект">' + U.icon('edit', 16) + '</button>' : '') +
        '</div>' +
      '</div>' +
      '<h3 class="project-card-title">' + esc(project.name) + '</h3>' +
      '<p class="project-card-desc">' + esc(project.description || 'Без описания') + '</p>' +
      '<div class="project-card-manager">' + U.avatar(mgr, 24) + '<span>Руководитель: <strong>' + esc(U.fullName(mgr)) + '</strong></span></div>' +
      '<div class="project-card-stats">' +
        '<div><strong>' + st.open + '</strong><span>открытых задач</span></div>' +
        '<div><strong>' + (project.memberIds || []).length + '</strong><span>участников</span></div>' +
        '<div><strong>' + U.formatDate(project.endDate) + '</strong><span>до завершения</span></div>' +
      '</div>' +
      (st.overdue ? '<div class="project-overdue-note">' + U.icon('alert', 14) + st.overdue + ' ' + U.plural(st.overdue, 'просроченная задача', 'просроченные задачи', 'просроченных задач') + '</div>' : '') +
    '</article>';
  }

  function modal(html, opts) {
    const o = opts || {};
    const host = document.getElementById('modal-root');
    if (!host) return;
    host.innerHTML = '<div class="modal-backdrop" data-action="close-modal">' +
      '<div class="modal-dialog ' + (o.size || '') + '" role="dialog" aria-modal="true" data-modal-dialog>' +
        '<div class="modal-head">' +
          '<h3>' + esc(o.title || '') + '</h3>' +
          '<button type="button" class="icon-btn" data-action="close-modal" aria-label="Закрыть">' + U.icon('close', 20) + '</button>' +
        '</div>' +
        '<div class="modal-body">' + html + '</div>' +
      '</div>' +
    '</div>';
    document.body.classList.add('modal-open');
    if (o.onMount) o.onMount(host);
  }

  function closeModal() {
    const host = document.getElementById('modal-root');
    if (host) host.innerHTML = '';
    document.body.classList.remove('modal-open');
  }

  let toastTimer = null;
  function toast(message, type) {
    let host = document.getElementById('toast-root');
    if (!host) {
      host = document.createElement('div');
      host.id = 'toast-root';
      document.body.appendChild(host);
    }
    host.innerHTML = '<div class="toast toast-' + (type || 'success') + '">' +
      U.icon(type === 'error' ? 'alert' : 'check', 17) + '<span>' + esc(message) + '</span></div>';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { host.innerHTML = ''; }, 3400);
  }

  function confirmDialog(title, text, onConfirm) {
    modal('<p class="confirm-text">' + esc(text) + '</p>' +
      '<div class="form-actions">' +
        '<button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>' +
        '<button type="button" class="btn btn-danger" id="confirm-ok">Удалить</button>' +
      '</div>', {
      title: title,
      size: 'modal-sm',
      onMount: function (host) {
        host.querySelector('#confirm-ok').addEventListener('click', function () {
          closeModal();
          onConfirm();
        });
      }
    });
  }

  NF.ui = {
    statusBadge: statusBadge, priorityBadge: priorityBadge, projectStatusBadge: projectStatusBadge,
    dueBadge: dueBadge, commentCount: commentCount, attachmentCount: attachmentCount,
    userChip: userChip, statusSelect: statusSelect, taskCard: taskCard, projectCard: projectCard,
    modal: modal, closeModal: closeModal, toast: toast, confirmDialog: confirmDialog
  };
  NF.toast = toast;
})(window);
