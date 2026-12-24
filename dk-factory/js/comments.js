/* ==========================================================================
   DK Factory · 작은 밤 공방 — 비로그인 좋아요 · 댓글 · 대댓글
   --------------------------------------------------------------------------
   사용법:  DKFComments.mount(컨테이너요소, 'post_id');
   - js/config.js 에 SUPABASE_URL · SUPABASE_ANON_KEY 가 채워져 있으면
     Supabase REST(RPC)로 실제 DB에 저장한다.
   - 비어 있으면 같은 UI가 localStorage 체험 모드로 동작한다.
   - 모든 사용자 입력은 textContent 로만 렌더링한다. (innerHTML에 넣지 않음)
   ========================================================================== */
(function () {
  'use strict';

  var LS_COMMENTS = 'dkf_demo_comments_v1';
  var LS_LIKES = 'dkf_demo_likes_v1';
  var LS_LIKED = 'dkf_liked_v1'; // 내가 좋아요 누른 post_id 목록 (브라우저별)

  var NOTE_DEMO = '현재 체험 모드 · Supabase 연결 시 모든 방문자와 실시간 공유';
  var NOTE_LIVE = 'Supabase에 연결됨 · 모든 방문자와 실시간으로 공유됩니다';

  // ---------------------------------------------------------------- 유틸
  function cfg() { return window.DKF_CONFIG || {}; }

  function isRemote() {
    var c = cfg();
    return typeof c.SUPABASE_URL === 'string' && /^https?:\/\//.test(c.SUPABASE_URL.trim()) &&
      typeof c.SUPABASE_ANON_KEY === 'string' && c.SUPABASE_ANON_KEY.trim().length > 20;
  }

  function lsGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function lsSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  }

  function uid() {
    return 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.indexOf('on') === 0 && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (v === true) el.setAttribute(k, '');
        else el.setAttribute(k, v);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid == null || kid === false) continue;
      el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
    }
    return el;
  }

  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    function p(n) { return String(n).padStart(2, '0'); }
    return d.getFullYear() + '.' + p(d.getMonth() + 1) + '.' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  // 체험 모드용 비밀번호 해시 (서버로 나가지 않음, 원문은 저장하지 않음)
  function hashPw(pw) {
    var text = 'dkf-demo-v1:' + pw;
    try {
      var data = new TextEncoder().encode(text);
      if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
        return window.crypto.subtle.digest('SHA-256', data).then(function (buf) {
          return Array.prototype.map.call(new Uint8Array(buf), function (b) {
            return b.toString(16).padStart(2, '0');
          }).join('');
        }).catch(function () { return fallbackHash(text); });
      }
    } catch (e) { /* 아래 fallback */ }
    return Promise.resolve(fallbackHash(text));
  }

  function fallbackHash(text) {
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
      h2 = (Math.imul(h2 + c, 2246822519) ^ h1) >>> 0;
    }
    return 'fb' + ('00000000' + h1.toString(16)).slice(-8) + ('00000000' + h2.toString(16)).slice(-8);
  }

  function validate(nickname, password, content) {
    var n = (nickname || '').trim();
    var p = password || '';
    var c = (content || '').trim();
    if (n.length < 1) throw new Error('닉네임을 입력해 주세요.');
    if (n.length > 20) throw new Error('닉네임은 20자 이내로 입력해 주세요.');
    if (p.length < 4) throw new Error('비밀번호는 4자 이상 입력해 주세요.');
    if (p.length > 72) throw new Error('비밀번호는 72자 이내로 입력해 주세요.');
    if (!c) throw new Error('댓글 내용을 입력해 주세요.');
    if (c.length > 1000) throw new Error('댓글은 1000자 이내로 입력해 주세요.');
  }

  // ---------------------------------------------------------------- Supabase REST
  function sbHeaders() {
    var c = cfg();
    return {
      apikey: c.SUPABASE_ANON_KEY.trim(),
      Authorization: 'Bearer ' + c.SUPABASE_ANON_KEY.trim(),
      'Content-Type': 'application/json',
      Accept: 'application/json'
    };
  }

  function sb(path, opts) {
    var c = cfg();
    var url = c.SUPABASE_URL.trim().replace(/\/+$/, '') + '/rest/v1/' + path;
    var options = Object.assign({ headers: sbHeaders() }, opts || {});
    return fetch(url, options).then(function (res) {
      if (res.ok) {
        return res.text().then(function (t) {
          if (!t) return null;
          try { return JSON.parse(t); } catch (e) { return t; }
        });
      }
      return res.text().then(function (t) {
        var msg = '';
        try {
          var j = JSON.parse(t);
          msg = j.message || j.error_description || j.hint || j.error || '';
        } catch (e) { msg = ''; }
        throw new Error(friendlyError(res.status, msg));
      });
    }, function () {
      throw new Error('서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.');
    });
  }

  function friendlyError(status, msg) {
    if (/Failed to fetch|NetworkError|Load failed/i.test(msg)) return '서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.';
    if (status === 401 || status === 403) return 'Supabase 설정(URL 또는 anon key)을 확인해 주세요.';
    if (/does not exist|Could not find the function|schema cache|relation .* does not exist/i.test(msg)) {
      return 'Supabase에 SQL 스키마가 아직 적용되지 않았어요. supabase/schema.sql을 실행해 주세요.';
    }
    if (/Invalid API key|No API key/i.test(msg)) return 'Supabase anon key가 올바르지 않습니다.';
    if (/row-level security|permission denied/i.test(msg)) return 'Supabase 권한 설정이 필요합니다. supabase/schema.sql을 다시 실행해 주세요.';
    return msg || ('요청을 처리하지 못했습니다. (' + status + ')');
  }

  function rpc(name, body) {
    return sb('rpc/' + name, { method: 'POST', body: JSON.stringify(body) });
  }

  // ---------------------------------------------------------------- 백엔드 (원격/체험 공통 API)
  var backend = {
    listComments: function (postId) {
      if (!isRemote()) {
        return Promise.resolve(
          lsGet(LS_COMMENTS, [])
            .filter(function (c) { return c && c.post_id === postId; })
            .sort(function (a, b) { return a.created_at < b.created_at ? -1 : (a.created_at > b.created_at ? 1 : 0); })
            .map(function (c) {
              return { id: c.id, post_id: c.post_id, parent_id: c.parent_id, nickname: c.nickname, content: c.content, created_at: c.created_at };
            })
        );
      }
      return sb('comments_public?select=id,post_id,parent_id,nickname,content,created_at&post_id=eq.' +
        encodeURIComponent(postId) + '&order=created_at.asc');
    },

    getLikes: function (postId) {
      if (!isRemote()) {
        var m = lsGet(LS_LIKES, {});
        return Promise.resolve(Number(m[postId]) || 0);
      }
      return sb('likes_public?select=like_count&post_id=eq.' + encodeURIComponent(postId)).then(function (rows) {
        return (rows && rows.length) ? (Number(rows[0].like_count) || 0) : 0;
      });
    },

    toggleLike: function (postId, delta) {
      if (!isRemote()) {
        var m = lsGet(LS_LIKES, {});
        var n = Math.max(0, (Number(m[postId]) || 0) + delta);
        m[postId] = n;
        lsSet(LS_LIKES, m);
        return Promise.resolve(n);
      }
      return rpc('toggle_like', { p_post_id: postId, p_delta: delta }).then(function (n) { return Number(n) || 0; });
    },

    addComment: function (postId, parentId, nickname, password, content) {
      try { validate(nickname, password, content); } catch (e) { return Promise.reject(e); }
      if (!isRemote()) {
        var all = lsGet(LS_COMMENTS, []);
        if (parentId) {
          var p = all.find(function (c) { return c.id === parentId && c.post_id === postId; });
          if (!p) return Promise.reject(new Error('답글을 달 댓글을 찾을 수 없습니다.'));
          if (p.parent_id) return Promise.reject(new Error('대댓글에는 답글을 더 달 수 없습니다.'));
        }
        return hashPw(password).then(function (hash) {
          var row = {
            id: uid(), post_id: postId, parent_id: parentId || null,
            nickname: nickname.trim(), content: content.trim(),
            created_at: new Date().toISOString(), pw_hash: hash
          };
          all.push(row);
          lsSet(LS_COMMENTS, all);
          return { id: row.id, post_id: row.post_id, parent_id: row.parent_id, nickname: row.nickname, content: row.content, created_at: row.created_at };
        });
      }
      return rpc('add_comment', {
        p_post_id: postId, p_parent_id: parentId || null,
        p_nickname: nickname.trim(), p_password: password, p_content: content.trim()
      });
    },

    deleteComment: function (commentId, password) {
      if (!isRemote()) {
        var all = lsGet(LS_COMMENTS, []);
        var target = all.find(function (c) { return c.id === commentId; });
        if (!target) return Promise.reject(new Error('이미 삭제된 댓글입니다.'));
        return hashPw(password).then(function (hash) {
          if (hash !== target.pw_hash) return false;
          var remove = {};
          remove[commentId] = true;
          var changed = true;
          while (changed) {
            changed = false;
            all.forEach(function (c) {
              if (c.parent_id && remove[c.parent_id] && !remove[c.id]) { remove[c.id] = true; changed = true; }
            });
          }
          lsSet(LS_COMMENTS, all.filter(function (c) { return !remove[c.id]; }));
          return true;
        });
      }
      return rpc('delete_comment_with_password', { p_comment_id: commentId, p_password: password }).then(function (ok) { return !!ok; });
    }
  };

  // 내가 누른 좋아요 상태 (브라우저별)
  function getLiked(postId) {
    var arr = lsGet(LS_LIKED, []);
    return Array.isArray(arr) && arr.indexOf(postId) !== -1;
  }
  function setLiked(postId, on) {
    var arr = lsGet(LS_LIKED, []);
    if (!Array.isArray(arr)) arr = [];
    arr = arr.filter(function (x) { return x !== postId; });
    if (on) arr.push(postId);
    lsSet(LS_LIKED, arr);
  }

  // ---------------------------------------------------------------- 마운트
  function mount(container, postId) {
    if (!container) return;
    container.textContent = '';

    var remote = isRemote();
    var liked = getLiked(postId);
    var likeCount = 0;
    var comments = [];
    var likeBusy = false;

    var likeBtn = h('button', { class: 'like-btn', type: 'button', 'aria-pressed': 'false', 'aria-label': '좋아요' },
      h('span', { class: 'like-icon', 'aria-hidden': 'true', text: '♥' }),
      h('span', { text: '좋아요' }),
      h('span', { class: 'like-count', text: '' })
    );
    var likeErr = h('p', { class: 'cm-err', role: 'alert' });
    var modeChip = h('span', { class: 'chip ' + (remote ? 'chip-ok' : 'chip-wait') + ' cm-mode', text: remote ? 'Supabase 연결됨' : '체험 모드' });
    var note = h('p', { class: remote ? 'cm-live-note' : 'cm-demo-note', text: remote ? NOTE_LIVE : NOTE_DEMO });

    // ---- 좋아요
    function paintLike() {
      likeBtn.classList.toggle('is-liked', liked);
      likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      likeBtn.querySelector('.like-count').textContent = String(likeCount);
    }
    likeBtn.addEventListener('click', function () {
      if (likeBusy) return;
      likeBusy = true;
      likeBtn.disabled = true;
      likeErr.textContent = '';
      var delta = liked ? -1 : 1;
      backend.toggleLike(postId, delta).then(function (n) {
        likeCount = Math.max(0, Number(n) || 0);
        liked = !liked;
        setLiked(postId, liked);
        paintLike();
      }).catch(function (e) {
        likeErr.textContent = e.message || '좋아요를 처리하지 못했습니다.';
      }).then(function () {
        likeBusy = false;
        likeBtn.disabled = false;
      });
    });

    // ---- 댓글 작성 폼
    var nickIn = h('input', { type: 'text', name: 'nickname', maxlength: '20', placeholder: '닉네임 (1~20자)', 'aria-label': '닉네임', autocomplete: 'nickname' });
    var pwIn = h('input', { type: 'password', name: 'password', maxlength: '72', placeholder: '비밀번호 (4자 이상, 삭제할 때 사용)', 'aria-label': '비밀번호', autocomplete: 'new-password' });
    var contentIn = h('textarea', { name: 'content', maxlength: '1000', rows: '3', placeholder: '댓글을 남겨 주세요. (최대 1000자)', 'aria-label': '댓글 내용' });
    var formErr = h('p', { class: 'cm-err', role: 'alert' });
    var submitBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'submit', text: '댓글 등록' });
    var form = h('form', { class: 'cm-form', novalidate: true },
      h('div', { class: 'cm-row' }, nickIn, pwIn),
      contentIn,
      formErr,
      h('div', { class: 'cm-form-foot' },
        h('span', { class: 'cm-hint', text: '닉네임과 비밀번호는 댓글을 지울 때 다시 필요해요.' }),
        submitBtn
      )
    );

    var listEl = h('ul', { class: 'cm-list', 'aria-live': 'polite' });
    var listState = h('div', { class: 'cm-state' });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      formErr.textContent = '';
      try { validate(nickIn.value, pwIn.value, contentIn.value); }
      catch (e) { formErr.textContent = e.message; return; }
      submitBtn.disabled = true;
      submitBtn.textContent = '등록 중…';
      backend.addComment(postId, null, nickIn.value, pwIn.value, contentIn.value).then(function (row) {
        comments.push(normalizeRow(row));
        contentIn.value = '';
        pwIn.value = '';
        contentIn.focus();
        renderList();
      }).catch(function (e) {
        formErr.textContent = e.message || '댓글을 등록하지 못했습니다.';
      }).then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = '댓글 등록';
      });
    });

    function normalizeRow(r) {
      return {
        id: r.id, post_id: r.post_id || postId, parent_id: r.parent_id || null,
        nickname: r.nickname || '', content: r.content || '', created_at: r.created_at || new Date().toISOString()
      };
    }

    // ---- 목록 렌더링
    function sortByTime(a, b) {
      return a.created_at < b.created_at ? -1 : (a.created_at > b.created_at ? 1 : 0);
    }

    function renderList() {
      listEl.textContent = '';
      listState.textContent = '';
      listState.className = 'cm-state';

      var tops = comments.filter(function (c) { return !c.parent_id; }).sort(sortByTime);
      var byParent = {};
      var idSet = {};
      comments.forEach(function (c) {
        idSet[c.id] = true;
        if (c.parent_id) (byParent[c.parent_id] = byParent[c.parent_id] || []).push(c);
      });
      // 부모가 없는 고아 답글은 맨 위 목록으로 보여 준다 (안전 처리)
      comments.forEach(function (c) {
        if (c.parent_id && !idSet[c.parent_id]) tops.push(c);
      });
      tops.sort(sortByTime);

      if (!tops.length) {
        listState.className = 'cm-empty';
        listState.textContent = '아직 댓글이 없어요. 첫 댓글을 남겨 보세요!';
        return;
      }

      tops.forEach(function (c) {
        var kids = (byParent[c.id] || []).slice().sort(sortByTime);
        listEl.appendChild(renderComment(c, false, kids));
      });
    }

    function renderComment(c, isReply, kids) {
      var slot = h('div', { class: 'cm-slot' });
      var actions = h('div', { class: 'cm-actions' });

      if (!isReply) {
        actions.appendChild(h('button', {
          class: 'cm-link-btn', type: 'button', text: '답글',
          onclick: function () { toggleReply(c, slot); }
        }));
      }
      actions.appendChild(h('button', {
        class: 'cm-link-btn danger', type: 'button', text: '삭제',
        onclick: function () { toggleDelete(c, slot); }
      }));

      var li = h('li', { class: 'cm-item' + (isReply ? ' is-reply' : '') },
        h('div', { class: 'cm-meta' },
          h('strong', { class: 'cm-nick', text: c.nickname }),
          h('time', { class: 'cm-time', datetime: c.created_at, text: fmtTime(c.created_at) })
        ),
        h('p', { class: 'cm-text', text: c.content }),
        actions,
        slot
      );

      if (kids && kids.length) {
        var ul = h('ul', { class: 'cm-replies' });
        kids.forEach(function (k) { ul.appendChild(renderComment(k, true, [])); });
        li.appendChild(ul);
      }
      return li;
    }

    // ---- 답글 폼
    function closeSlot(slot) { slot.textContent = ''; }

    function toggleReply(parent, slot) {
      if (slot.dataset.mode === 'reply') { closeSlot(slot); delete slot.dataset.mode; return; }
      slot.textContent = '';
      slot.dataset.mode = 'reply';
      var rNick = h('input', { type: 'text', maxlength: '20', placeholder: '닉네임', 'aria-label': '닉네임' });
      var rPw = h('input', { type: 'password', maxlength: '72', placeholder: '비밀번호 (4자 이상)', 'aria-label': '비밀번호' });
      var rText = h('textarea', { rows: '2', maxlength: '1000', placeholder: c_nickLabel(parent) + '님에게 답글 남기기', 'aria-label': '답글 내용' });
      var rErr = h('p', { class: 'cm-inline-err', role: 'alert' });
      var rBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'submit', text: '답글 등록' });
      var rForm = h('form', { class: 'cm-inline-form', novalidate: true },
        h('div', { class: 'cm-row' }, rNick, rPw),
        rText,
        rErr,
        h('div', { class: 'cm-inline-foot' },
          h('p', { text: '1단계 답글로 달려요.' }),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: '취소', onclick: function () { closeSlot(slot); delete slot.dataset.mode; } }),
          rBtn
        )
      );
      rForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        rErr.textContent = '';
        try { validate(rNick.value, rPw.value, rText.value); }
        catch (e) { rErr.textContent = e.message; return; }
        rBtn.disabled = true; rBtn.textContent = '등록 중…';
        backend.addComment(postId, parent.id, rNick.value, rPw.value, rText.value).then(function (row) {
          comments.push(normalizeRow(row));
          closeSlot(slot); delete slot.dataset.mode;
          renderList();
        }).catch(function (e) {
          rErr.textContent = e.message || '답글을 등록하지 못했습니다.';
          rBtn.disabled = false; rBtn.textContent = '답글 등록';
        });
      });
      slot.appendChild(rForm);
      rNick.focus();
    }

    function c_nickLabel(c) { return c.nickname; }

    // ---- 삭제 폼
    function toggleDelete(c, slot) {
      if (slot.dataset.mode === 'delete') { closeSlot(slot); delete slot.dataset.mode; return; }
      slot.textContent = '';
      slot.dataset.mode = 'delete';
      var dPw = h('input', { type: 'password', maxlength: '72', placeholder: '작성할 때 쓴 비밀번호', 'aria-label': '삭제 비밀번호' });
      var dErr = h('p', { class: 'cm-inline-err', role: 'alert' });
      var dBtn = h('button', { class: 'btn btn-primary btn-sm', type: 'submit', text: '삭제' });
      var dForm = h('form', { class: 'cm-inline-form', novalidate: true },
        dPw,
        dErr,
        h('div', { class: 'cm-inline-foot' },
          h('p', { text: c.parent_id ? '비밀번호가 맞으면 이 답글이 삭제돼요.' : '댓글을 지우면 달린 답글도 함께 삭제돼요.' }),
          h('button', { class: 'btn btn-ghost btn-sm', type: 'button', text: '취소', onclick: function () { closeSlot(slot); delete slot.dataset.mode; } }),
          dBtn
        )
      );
      dForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        dErr.textContent = '';
        if (!dPw.value) { dErr.textContent = '비밀번호를 입력해 주세요.'; return; }
        dBtn.disabled = true; dBtn.textContent = '확인 중…';
        backend.deleteComment(c.id, dPw.value).then(function (ok) {
          if (!ok) {
            dErr.textContent = '비밀번호가 일치하지 않습니다.';
            dBtn.disabled = false; dBtn.textContent = '삭제';
            return;
          }
          var remove = {};
          remove[c.id] = true;
          var changed = true;
          while (changed) {
            changed = false;
            comments.forEach(function (x) {
              if (x.parent_id && remove[x.parent_id] && !remove[x.id]) { remove[x.id] = true; changed = true; }
            });
          }
          comments = comments.filter(function (x) { return !remove[x.id]; });
          renderList();
        }).catch(function (e) {
          dErr.textContent = e.message || '삭제하지 못했습니다.';
          dBtn.disabled = false; dBtn.textContent = '삭제';
        });
      });
      slot.appendChild(dForm);
      dPw.focus();
    }

    // ---- 초기 로드
    function loadAll() {
      listState.className = 'cm-loading';
      listState.textContent = '댓글을 불러오는 중…';
      backend.listComments(postId).then(function (rows) {
        comments = (rows || []).map(normalizeRow);
        renderList();
      }).catch(function (e) {
        listState.className = 'cm-empty';
        listState.textContent = '';
        listState.appendChild(h('div', { text: e.message || '댓글을 불러오지 못했습니다.' }));
        listState.appendChild(h('div', { class: 'cm-retry' },
          h('button', { class: 'btn btn-outline btn-sm', type: 'button', text: '다시 시도', onclick: loadAll })
        ));
      });
      backend.getLikes(postId).then(function (n) {
        likeCount = Math.max(0, Number(n) || 0);
        paintLike();
      }).catch(function (e) {
        likeErr.textContent = e.message || '좋아요 수를 불러오지 못했습니다.';
      });
    }

    container.appendChild(h('section', { class: 'cm', 'aria-label': '좋아요와 댓글' },
      h('div', { class: 'cm-top' }, likeBtn, modeChip),
      note,
      likeErr,
      form,
      listState,
      listEl
    ));

    paintLike();
    loadAll();
  }

  window.DKFComments = { mount: mount, isRemote: isRemote };
})();
