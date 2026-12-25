/* NordFlow Tasks — формы создания и редактирования */
(function (global) {
  'use strict';
  const NF = (global.NF = global.NF || {});
  const U = NF.utils;
  const S = NF.store;
  const UI = NF.ui;
  const esc = U.escapeHtml;

  function field(label, control, required, hint) {
    return '<label class="field">' +
      '<span class="field-label">' + esc(label) + (required ? ' <em>*</em>' : '') + '</span>' +
      control +
      (hint ? '<span class="field-hint">' + esc(hint) + '</span>' : '') +
    '</label>';
  }

  function selectOptions(items, value, placeholder) {
    return (placeholder ? '<option value="">' + esc(placeholder) + '</option>' : '') +
      items.map(function (it) {
        return '<option value="' + esc(it.value) + '"' + (String(it.value) === String(value) ? ' selected' : '') + '>' + esc(it.label) + '</option>';
      }).join('');
  }

  function userOptions(includeEmpty) {
    return S.state.users.map(function (u) {
      return { value: u.id, label: U.fullName(u) + ' — ' + u.position };
    });
  }

  function activeUploadsHTML(list) {
    if (!list.length) return '<div class="upload-empty">Вложений пока нет</div>';
    return '<div class="upload-list">' + list.map(function (a, i) {
      return '<span class="upload-chip">' + U.icon(a.type === 'file' ? 'paperclip' : 'link', 13) +
        '<span>' + esc(a.name) + '</span>' +
        '<button type="button" data-remove-upload="' + i + '" aria-label="Удалить вложение">' + U.icon('close', 13) + '</button></span>';
    }).join('') + '</div>';
  }

  function taskForm(task, defaultProjectId) {
    const me = S.currentUser();
    const projects = S.visibleProjects(me).filter(function (p) {
      return task || S.canCreateTask(me, p);
    });
    const isEdit = !!task;
    const t = task || {
      title: '', description: '', projectId: defaultProjectId || (projects[0] && projects[0].id) || '',
      status: 'backlog', executorId: '', assignerId: me.id, priority: 'medium',
      createdAt: U.toISO(new Date()), dueDate: U.dateOffset(7), tags: [], attachments: []
    };
    const uploads = (t.attachments || []).map(function (a) { return Object.assign({}, a); });
    const fullEdit = !isEdit || S.canEditTaskFull(me, t);
    const projectUsers = function (projectId) {
      const p = S.project(projectId);
      if (!p) return S.state.users;
      return S.state.users.filter(function (u) {
        return u.role === 'admin' || u.role === 'pm' || (p.memberIds || []).indexOf(u.id) !== -1;
      });
    };

    function renderUsers(selected, emptyLabel) {
      const list = projectUsers(t.projectId);
      return selectOptions(list.map(function (u) { return { value: u.id, label: U.fullName(u) + ' — ' + u.position }; }), selected, emptyLabel);
    }

    const html =
      '<form id="task-form" class="form" novalidate>' +
        '<div id="form-error" class="form-error" hidden></div>' +
        field('Название задачи', '<input name="title" type="text" maxlength="160" placeholder="Например: Сверстать главную страницу" value="' + esc(t.title) + '" required>', true) +
        '<div class="form-grid-2">' +
          field('Проект', '<select name="projectId" id="task-project"' + (fullEdit ? '' : ' disabled') + '>' +
            selectOptions(projects.map(function (p) { return { value: p.id, label: p.name }; }), t.projectId, 'Выберите проект') + '</select>', true) +
          field('Статус', '<select name="status"' + (fullEdit ? '' : ' disabled') + '>' +
            selectOptions(U.STATUS_ORDER.map(function (k) { return { value: k, label: U.STATUS[k].label }; }), t.status) + '</select>', true) +
        '</div>' +
        '<div class="form-grid-2">' +
          field('Исполнитель', '<select name="executorId" id="task-executor"' + (fullEdit ? '' : ' disabled') + '>' + renderUsers(t.executorId, 'Выберите исполнителя') + '</select>', true) +
          field('Постановщик', '<select name="assignerId" id="task-assigner"' + (fullEdit ? '' : ' disabled') + '>' + renderUsers(t.assignerId, 'Не указан') + '</select>') +
        '</div>' +
        '<div class="form-grid-3">' +
          field('Приоритет', '<select name="priority"' + (fullEdit ? '' : ' disabled') + '>' +
            selectOptions(U.PRIORITY_ORDER.map(function (k) { return { value: k, label: U.PRIORITY[k].label }; }), t.priority) + '</select>', true) +
          field('Дата создания', '<input name="createdAt" type="date" value="' + esc((t.createdAt || '').slice(0, 10)) + '"' + (fullEdit ? '' : ' disabled') + '>', false, 'Заполняется автоматически') +
          field('Дедлайн', '<input name="dueDate" type="date" value="' + esc((t.dueDate || '').slice(0, 10)) + '"' + (fullEdit ? '' : ' disabled') + '>') +
        '</div>' +
        field('Подробное описание', '<textarea name="description" rows="4" placeholder="Что нужно сделать, какие есть критерии готовности…">' + esc(t.description) + '</textarea>') +
        field('Теги', '<input name="tags" type="text" placeholder="frontend, дизайн, срочно" value="' + esc((t.tags || []).join(', ')) + '">', false, 'Перечислите через запятую') +
        '<div class="field">' +
          '<span class="field-label">Прикреплённые ссылки и файлы</span>' +
          '<div id="upload-list">' + activeUploadsHTML(uploads) + '</div>' +
          '<div class="upload-controls">' +
            '<input type="text" id="upload-name" placeholder="Название ссылки" maxlength="120">' +
            '<input type="url" id="upload-url" placeholder="https://…">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="add-link">Добавить ссылку</button>' +
          '</div>' +
          '<div class="upload-controls">' +
            '<input type="file" id="upload-file" class="file-input">' +
            '<button type="button" class="btn btn-secondary btn-sm" id="add-file">Прикрепить файл</button>' +
          '</div>' +
          '<span class="field-hint">Файлы до 300 КБ сохраняются локально в браузере</span>' +
        '</div>' +
        '<div class="form-actions">' +
          '<button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>' +
          '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Сохранить изменения' : 'Создать задачу') + '</button>' +
        '</div>' +
      '</form>';

    UI.modal(html, {
      title: isEdit ? 'Редактирование задачи ' + t.id : 'Новая задача',
      size: 'modal-lg',
      onMount: function (host) {
        const form = host.querySelector('#task-form');
        const errBox = host.querySelector('#form-error');

        function refreshExecutorOptions() {
          const sel = host.querySelector('#task-executor');
          const asg = host.querySelector('#task-assigner');
          const ex = sel.value, as = asg.value;
          const opts = renderUsers('', null);
          sel.innerHTML = opts;
          asg.innerHTML = renderUsers('', null);
          if ([].some.call(sel.options, function (o) { return o.value === ex; })) sel.value = ex;
          if ([].some.call(asg.options, function (o) { return o.value === as; })) asg.value = as;
        }
        host.querySelector('#task-project').addEventListener('change', refreshExecutorOptions);

        function renderUploads() {
          host.querySelector('#upload-list').innerHTML = activeUploadsHTML(uploads);
          host.querySelectorAll('[data-remove-upload]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              uploads.splice(Number(btn.getAttribute('data-remove-upload')), 1);
              renderUploads();
            });
          });
        }
        renderUploads();

        host.querySelector('#add-link').addEventListener('click', function () {
          const nameEl = host.querySelector('#upload-name');
          const urlEl = host.querySelector('#upload-url');
          let url = urlEl.value.trim();
          if (!url) return err('Укажите ссылку', errBox);
          if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
          uploads.push({ id: U.uid('a'), type: 'link', name: nameEl.value.trim() || url, url: url });
          nameEl.value = ''; urlEl.value = '';
          renderUploads();
        });

        host.querySelector('#add-file').addEventListener('click', function () {
          const input = host.querySelector('#upload-file');
          const file = input.files && input.files[0];
          if (!file) return err('Выберите файл', errBox);
          if (file.size > 300 * 1024) return err('Файл больше 300 КБ — добавьте ссылку на него', errBox);
          const reader = new FileReader();
          reader.onload = function () {
            uploads.push({ id: U.uid('a'), type: 'file', name: file.name, data: reader.result, size: file.size });
            input.value = '';
            renderUploads();
          };
          reader.readAsDataURL(file);
        });

        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(form);
          const data = {
            title: String(fd.get('title') || '').trim(),
            description: String(fd.get('description') || '').trim(),
            projectId: String(fd.get('projectId') || ''),
            status: String(fd.get('status') || ''),
            executorId: String(fd.get('executorId') || ''),
            assignerId: String(fd.get('assignerId') || ''),
            priority: String(fd.get('priority') || ''),
            createdAt: String(fd.get('createdAt') || ''),
            dueDate: String(fd.get('dueDate') || ''),
            tags: String(fd.get('tags') || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean),
            attachments: uploads
          };
          const missing = [];
          if (!data.title) missing.push('название');
          if (!data.projectId) missing.push('проект');
          if (!data.executorId) missing.push('исполнитель');
          if (!data.status) missing.push('статус');
          if (!data.priority) missing.push('приоритет');
          if (missing.length) return err('Обязательные поля: ' + missing.join(', '), errBox);
          if (isEdit) {
            S.updateTask(t.id, data, me);
            UI.closeModal();
            UI.toast('Задача ' + t.id + ' обновлена');
          } else {
            const created = S.createTask(data, me);
            UI.closeModal();
            UI.toast('Создана задача ' + created.id);
            NF.app.navigate('task', { id: created.id });
          }
          NF.app.refresh();
        });
      }
    });
  }

  function projectForm(project) {
    const isEdit = !!project;
    const p = project || {
      name: '', description: '', managerId: S.currentUser().id,
      memberIds: [S.currentUser().id], startDate: U.toISO(new Date()), endDate: U.dateOffset(30),
      status: 'planning', allowMemberTasks: false
    };
    const html = '<form id="project-form" class="form" novalidate>' +
      '<div id="form-error" class="form-error" hidden></div>' +
      field('Название проекта', '<input name="name" type="text" maxlength="140" value="' + esc(p.name) + '" placeholder="Например: Разработка сайта для клиента" required>', true) +
      field('Краткое описание', '<textarea name="description" rows="3" placeholder="Цель и результат проекта">' + esc(p.description) + '</textarea>') +
      field('Руководитель проекта', '<select name="managerId">' +
        selectOptions(S.state.users.filter(function (u) { return u.role !== 'employee'; }).map(function (u) { return { value: u.id, label: U.fullName(u) + ' — ' + u.position }; }), p.managerId, 'Выберите руководителя') + '</select>', true) +
      '<div class="field"><span class="field-label">Участники</span><div class="check-grid">' +
        S.state.users.map(function (u) {
          const checked = (p.memberIds || []).indexOf(u.id) !== -1;
          return '<label class="check-row"><input type="checkbox" name="members" value="' + esc(u.id) + '"' + (checked ? ' checked' : '') + '>' +
            U.avatar(u, 24) + '<span>' + esc(U.fullName(u)) + '</span><small>' + esc(u.position) + '</small></label>';
        }).join('') +
      '</div></div>' +
      '<div class="form-grid-3">' +
        field('Дата начала', '<input name="startDate" type="date" value="' + esc(p.startDate || '') + '">') +
        field('Плановая дата завершения', '<input name="endDate" type="date" value="' + esc(p.endDate || '') + '">') +
        field('Статус', '<select name="status">' + selectOptions(U.PROJECT_STATUS_ORDER.map(function (k) { return { value: k, label: U.PROJECT_STATUS[k].label }; }), p.status) + '</select>', true) +
      '</div>' +
      '<label class="check-row check-single"><input type="checkbox" name="allowMemberTasks"' + (p.allowMemberTasks ? ' checked' : '') + '><span>Разрешить участникам создавать задачи</span></label>' +
      '<div class="form-actions">' +
        '<button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>' +
        '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Сохранить проект' : 'Создать проект') + '</button>' +
      '</div>' +
    '</form>';

    UI.modal(html, {
      title: isEdit ? 'Редактирование проекта' : 'Новый проект',
      size: 'modal-lg',
      onMount: function (host) {
        host.querySelector('#project-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(e.target);
          const managerId = String(fd.get('managerId') || '');
          const memberIds = fd.getAll('members').map(String);
          if (memberIds.indexOf(managerId) === -1) memberIds.push(managerId);
          const data = {
            name: String(fd.get('name') || '').trim(),
            description: String(fd.get('description') || '').trim(),
            managerId: managerId,
            memberIds: memberIds,
            startDate: String(fd.get('startDate') || ''),
            endDate: String(fd.get('endDate') || ''),
            status: String(fd.get('status') || 'planning'),
            allowMemberTasks: !!fd.get('allowMemberTasks')
          };
          if (!data.name) return err('Укажите название проекта', host.querySelector('#form-error'));
          if (!data.managerId) return err('Выберите руководителя проекта', host.querySelector('#form-error'));
          if (isEdit) {
            S.updateProject(p.id, data, S.currentUser());
            UI.closeModal();
            UI.toast('Проект обновлён');
          } else {
            S.createProject(data, S.currentUser());
            UI.closeModal();
            UI.toast('Проект создан');
          }
          NF.app.refresh();
        });
      }
    });
  }

  function userForm(user) {
    const isEdit = !!user;
    const u = user || { firstName: '', lastName: '', position: '', email: '', role: 'employee', password: 'nordflow' };
    const html = '<form id="user-form" class="form" novalidate>' +
      '<div id="form-error" class="form-error" hidden></div>' +
      '<div class="form-grid-2">' +
        field('Имя', '<input name="firstName" type="text" value="' + esc(u.firstName) + '" required>', true) +
        field('Фамилия', '<input name="lastName" type="text" value="' + esc(u.lastName) + '" required>', true) +
      '</div>' +
      field('Должность', '<input name="position" type="text" value="' + esc(u.position) + '" placeholder="Например: Дизайнер">') +
      field('Электронная почта', '<input name="email" type="email" value="' + esc(u.email) + '" placeholder="name@nordflow.io" required>', true) +
      field('Роль', '<select name="role">' +
        selectOptions(Object.keys(U.ROLE).map(function (k) { return { value: k, label: U.ROLE[k] }; }), u.role) + '</select>', true) +
      field(isEdit ? 'Новый пароль (необязательно)' : 'Пароль', '<input name="password" type="text" value="' + (isEdit ? '' : esc(u.password || 'nordflow')) + '" placeholder="' + (isEdit ? 'Оставьте пустым, чтобы не менять' : 'Минимум 4 символа') + '">') +
      '<div class="form-actions">' +
        '<button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>' +
        '<button type="submit" class="btn btn-primary">' + (isEdit ? 'Сохранить' : 'Добавить сотрудника') + '</button>' +
      '</div>' +
    '</form>';

    UI.modal(html, {
      title: isEdit ? 'Редактирование пользователя' : 'Новый пользователь',
      size: 'modal-md',
      onMount: function (host) {
        host.querySelector('#user-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const fd = new FormData(e.target);
          const data = {
            firstName: String(fd.get('firstName') || '').trim(),
            lastName: String(fd.get('lastName') || '').trim(),
            position: String(fd.get('position') || '').trim(),
            email: String(fd.get('email') || '').trim().toLowerCase(),
            role: String(fd.get('role') || 'employee')
          };
          const pass = String(fd.get('password') || '').trim();
          if (!data.firstName || !data.lastName || !data.email) return err('Заполните имя, фамилию и почту', host.querySelector('#form-error'));
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return err('Некорректный адрес электронной почты', host.querySelector('#form-error'));
          const dupe = S.state.users.some(function (x) { return x.email.toLowerCase() === data.email && (!isEdit || x.id !== u.id); });
          if (dupe) return err('Пользователь с такой почтой уже существует', host.querySelector('#form-error'));
          if (pass) {
            if (pass.length < 4) return err('Пароль должен быть не короче 4 символов', host.querySelector('#form-error'));
            data.password = pass;
          }
          if (isEdit) {
            S.updateUser(u.id, data);
            UI.toast('Данные пользователя обновлены');
          } else {
            if (!data.password) data.password = 'nordflow';
            S.createUser(data);
            UI.toast('Пользователь добавлен');
          }
          UI.closeModal();
          NF.app.refresh();
        });
      }
    });
  }

  function memberPicker(project) {
    const candidates = S.state.users.filter(function (u) { return (project.memberIds || []).indexOf(u.id) === -1; });
    const html = '<form id="member-form" class="form">' +
      '<div id="form-error" class="form-error" hidden></div>' +
      (candidates.length
        ? '<div class="check-grid">' + candidates.map(function (u) {
            return '<label class="check-row"><input type="checkbox" name="members" value="' + esc(u.id) + '">' +
              U.avatar(u, 26) + '<span>' + esc(U.fullName(u)) + '</span><small>' + esc(u.position) + '</small></label>';
          }).join('') + '</div>'
        : '<p class="empty-text">Все сотрудники уже участвуют в проекте.</p>') +
      '<div class="form-actions">' +
        '<button type="button" class="btn btn-ghost" data-action="close-modal">Отмена</button>' +
        '<button type="submit" class="btn btn-primary"' + (candidates.length ? '' : ' disabled') + '>Добавить участников</button>' +
      '</div>' +
    '</form>';
    UI.modal(html, {
      title: 'Добавить участников',
      size: 'modal-md',
      onMount: function (host) {
        host.querySelector('#member-form').addEventListener('submit', function (e) {
          e.preventDefault();
          const ids = new FormData(e.target).getAll('members').map(String);
          if (!ids.length) return err('Выберите хотя бы одного сотрудника', host.querySelector('#form-error'));
          S.updateProject(project.id, { memberIds: (project.memberIds || []).concat(ids) }, S.currentUser());
          UI.closeModal();
          UI.toast('Участники добавлены');
          NF.app.refresh();
        });
      }
    });
  }

  function err(msg, box) {
    if (box) {
      box.textContent = msg;
      box.hidden = false;
    } else {
      UI.toast(msg, 'error');
    }
  }

  NF.forms = { taskForm: taskForm, projectForm: projectForm, userForm: userForm, memberPicker: memberPicker };
})(window);
