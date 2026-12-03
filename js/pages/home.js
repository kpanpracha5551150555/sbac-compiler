/* SBAC Compiler — home / dashboard */
(function (S) {
  'use strict';
  const U = S.util;
  const { h, icon } = U;
  let root, token = 0;

  function tile(href, ico, tone, num, total, label, next) {
    return h('a', { class: 'tile', href },
      h('div', { class: 'tile-top' },
        h('div', null, h('div', { class: 'num' }, num, total != null ? h('small', null, ' / ' + total) : null), h('div', { class: 'lbl' }, label)),
        h('div', { class: 'tile-ico ' + (tone || '') }, icon(ico))),
      total != null ? h('div', { class: 'progress' }, h('div', { style: { width: Math.round((Number(num) / total) * 100) + '%' } })) : null,
      h('div', { class: 'next' }, next));
  }

  function mock() {
    const line = (n, ...parts) => h('div', null, h('span', { class: 'ln' }, String(n)), ...parts);
    const k = (t) => h('span', { class: 'k' }, t), s = (t) => h('span', { class: 's' }, t), n = (t) => h('span', { class: 'n' }, t), c = (t) => h('span', { class: 'c' }, t);
    return h('div', { class: 'mock', 'aria-hidden': 'true' },
      h('div', { class: 'mock-bar' }, h('i'), h('i'), h('i'), h('span', { class: 'mock-tab' }, 'queries.sql'), h('span', { class: 'mock-run' }, '▶ Run')),
      h('div', { class: 'mock-code' },
        line(1, c('-- ยอดซื้อรวมของแต่ละประเทศ')),
        line(2, k('SELECT'), ' c.country, ', k('SUM'), '(o.amount) ', k('AS'), ' total'),
        line(3, k('FROM'), ' Customers c'),
        line(4, k('JOIN'), ' Orders o ', k('ON'), ' o.customer_id = c.customer_id'),
        line(5, k('GROUP BY'), ' c.country'),
        line(6, k('ORDER BY'), ' total ', k('DESC'), ';')),
      h('div', { class: 'mock-out' },
        h('div', { class: 'lbl' }, h('b', null, '✓ ถูกต้อง'), 'ผลลัพธ์ · 2 แถว · 3 ms'),
        h('table', null,
          h('thead', null, h('tr', null, h('th', null, 'country'), h('th', null, 'total'))),
          h('tbody', null,
            h('tr', null, h('td', null, 'UK'), h('td', { class: 'num' }, '12700')),
            h('tr', null, h('td', null, 'USA'), h('td', { class: 'num' }, '650'))))));
  }

  function render() {
    const my = ++token;
    root.innerHTML = '';
    const prog = S.store.progress();
    const lessonsDone = S.lessons.filter((l) => prog.lessons[l.id]).length;
    const nextLesson = S.lessons.find((l) => !prog.lessons[l.id]);
    const exDone = S.exercises.filter((e) => prog.exercises[e.id] && prog.exercises[e.id].solved).length;
    const nextEx = S.exercises.find((e) => !(prog.exercises[e.id] && prog.exercises[e.id].solved));
    const ws = S.ws.data;
    const dialect = S.dialects.get(ws.dialect);
    const cloud = S.cloud;

    const classTile = tile('#/classroom', 'users', 'y', cloud.loggedIn ? '…' : '–', null, 'ห้องเรียน',
      cloud.loggedIn ? 'กำลังโหลด…' : cloud.enabled ? 'เข้าสู่ระบบเพื่อเข้าห้องเรียน' : 'ต้องตั้งค่าระบบบัญชี');

    const home = h('div', { class: 'home' },
      h('section', { class: 'hero' },
        h('div', null,
          h('span', { class: 'hero-kicker' }, icon('zap'), 'ห้องปฏิบัติการ SQL สำหรับวิชาฐานข้อมูล'),
          h('h1', null, 'เขียน SQL ', h('span', { class: 'grad' }, 'รันทันที'), h('br'), 'ตรวจคำตอบอัตโนมัติ'),
          h('p', { class: 'lead' }, 'ฐานข้อมูลจริง (SQLite / SQL Server) ในเบราว์เซอร์ บทเรียนภาษาไทย แบบฝึกหัดที่ตรวจด้วยการเทียบผลลัพธ์ และห้องเรียนให้ครูดูคะแนนทั้งห้อง'),
          h('div', { class: 'hero-actions' },
            h('a', { class: 'btn btn-run btn-lg', href: '#/editor' }, icon('play'), 'เปิดคอมไพเลอร์', h('span', { class: 'kbd' }, 'Ctrl+Enter')),
            h('a', { class: 'btn btn-lg', href: nextLesson ? '#/tutorial/' + nextLesson.id : '#/tutorial' }, icon('book'), lessonsDone ? 'เรียนต่อ' : 'เริ่มบทเรียน'),
            h('a', { class: 'btn btn-lg btn-ghost', href: '#/exercises' }, icon('target'), 'แบบฝึกหัด'))),
        mock()),

      h('div', { class: 'home-grid' },
        tile('#/editor', 'code', '', String(ws.files.length), null, 'ไฟล์ในงานที่เปิดอยู่',
          h('span', null, h('b', null, ws.name || 'งานไม่มีชื่อ'), ' · ' + (dialect.short || dialect.label))),
        tile(nextLesson ? '#/tutorial/' + nextLesson.id : '#/tutorial', 'book', 'g', String(lessonsDone), S.lessons.length, 'บทเรียนที่จบแล้ว',
          nextLesson ? h('span', null, 'ถัดไป: ', h('b', null, nextLesson.title)) : 'จบครบทุกบทแล้ว 🎉'),
        tile(nextEx ? '#/exercises/' + nextEx.id : '#/exercises', 'target', 'r', String(exDone), S.exercises.length, 'แบบฝึกหัดที่ผ่าน',
          nextEx ? h('span', null, 'ข้อถัดไป: ', h('b', null, nextEx.title)) : 'ผ่านครบทุกข้อแล้ว 🎉'),
        classTile),

      h('div', { class: 'home-cols' },
        h('div', { class: 'panel-box' },
          h('h3', null, 'ทำอะไรได้บ้าง'),
          h('div', { class: 'feat-list' },
            feat('#/editor', 'code', '', 'คอมไพเลอร์หลายแท็บ', 'Run รันแท็บที่เปิดอยู่ ฐานข้อมูลอยู่ต่อระหว่างการรัน'),
            feat('#/templates', 'template', 'g', 'แม่แบบ 7 แบบ', 'ร้านค้า โรงเรียน บริษัท ห้องสมุด พร้อมข้อมูล'),
            feat('#/tutorial', 'book', 'g', 'บทเรียน 16 บท', 'SELECT ถึง Window function ลองรันในหน้าได้'),
            feat('#/tables', 'table', '', 'ดูตาราง', 'ข้อมูล โครงสร้าง Foreign key นำเข้า CSV'),
            feat('#/exercises', 'target', 'r', 'แบบฝึกหัด 25 ข้อ', 'ตรวจอัตโนมัติ บอกว่าผิดตรงไหน'),
            feat('#/classroom', 'users', 'y', 'ห้องเรียน', 'ครูมอบหมายงาน ดูคะแนนทั้งห้อง ส่งออก CSV'))),
        h('div', { class: 'panel-box' },
          h('h3', null, 'ระบบตรวจคำตอบยังไง', h('a', { href: '#/exercises' }, 'ลองทำ →')),
          h('div', { class: 'steps' },
            step(1, 'สร้างฐานข้อมูลใหม่จากข้อมูลตั้งต้น', 'ทุกครั้งเริ่มจากสภาพเดียวกัน เช่น ตาราง Customers 5 แถว'),
            step(2, 'รันโค้ดนักเรียน และรันเฉลย', h('span', null, 'ตัวฐานข้อมูล (SQLite) ตรวจไวยากรณ์เองผ่าน ', h('code', null, 'db.prepare()'))),
            step(3, 'เทียบผลลัพธ์ ไม่ใช่ตัวอักษร', 'จำนวนคอลัมน์ → จำนวนแถว → ค่าทุกช่อง เขียนต่างแบบแต่ผลเหมือนกันก็ผ่าน'),
            step(4, 'บอกเหตุผลและผลที่ควรได้', 'ห้องเรียน: ครูรันโค้ดนักเรียนซ้ำในเครื่องครู ปลอมคะแนนไม่ได้')))),

      h('div', { class: 'stack' },
        ['SQLite 3.45 · WebAssembly', 'SQL Server 2019', 'PostgreSQL · Supabase', 'Row Level Security', 'CodeMirror', 'GitHub Pages'].map((t) => h('span', null, t))));
    root.append(home);

    if (cloud.loggedIn && S.classroom) {
      S.classroom.myClasses().then((list) => {
        if (my !== token) return;
        const teach = list.filter((c) => c.role === 'teacher').length, study = list.length - teach;
        classTile.querySelector('.num').firstChild.textContent = String(list.length);
        classTile.querySelector('.next').textContent = list.length ? `สอน ${teach} · เรียน ${study} ห้อง` : 'ยังไม่มีห้อง — สร้างหรือเข้าด้วยรหัส';
      }).catch(() => { if (my === token) classTile.querySelector('.next').textContent = 'เปิดหน้าห้องเรียน'; });
    }
  }
  function feat(href, ico, tone, title, desc) {
    return h('a', { class: 'feat', href }, h('div', { class: 'tile-ico ' + tone }, icon(ico)), h('div', null, h('b', null, title), h('span', null, desc)));
  }
  function step(n, title, desc) {
    return h('div', { class: 'step' }, h('div', { class: 'n' }, String(n)), h('div', null, h('b', null, title), h('span', null, desc)));
  }

  S.pages = S.pages || {};
  S.pages.home = {
    init(el) {
      root = el;
      S.cloud.on((type) => { if (type === 'auth' && !root.hidden) render(); });
    },
    show() { render(); },
  };
})(window.SBAC);
