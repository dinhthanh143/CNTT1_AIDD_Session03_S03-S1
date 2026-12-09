'use strict';

const path = require('path');
const { spawnSync } = require('child_process');

const normalizeLines = text =>
  String(text).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trimEnd().split('\n');

const EXPECTED_WEEKLY = [
  'Báo cáo tuần đến 11/12/2026',
  'Tổng số việc: 7',
  'Đã xong: 1',
  'Quá hạn: 4',
  'Việc trễ theo người:',
  '- Nam: 2',
  '- An: 1',
  '- Bình: 0',
  '- Hà: 0',
  '- Chưa giao: 1',
  'Sắp đến hạn (thứ Bảy – thứ Hai):',
  '- Chuẩn bị demo · Bình · 14/12',
].join('\n');

const checks = [
  {
    name: 'npm test: 4/4 test cũ đều đạt',
    cmd: 'npm test',
    expect: (out, code = 0) =>
      code === 0 && /(?:#|ℹ)\s*tests\s+4\b/.test(out) && /(?:#|ℹ)\s*pass\s+4\b/.test(out) && /(?:#|ℹ)\s*fail\s+0\b/.test(out),
  },
  {
    name: 'Lệnh cũ: báo cáo chung ngày 2026-12-11 giữ nguyên như bản lưu',
    cmd: 'node src/app.js 2026-12-11',
    expect: (out, code = 0) =>
      code === 0 && normalizeLines(out).join('\n') === EXPECTED_WEEKLY,
  },
  {
    name: 'Lệnh cũ: báo cáo riêng của Nam vẫn có 2 việc quá hạn cũ',
    cmd: 'node src/app.js 2026-12-11 Nam',
    expect: (out, code = 0) => {
      const lines = normalizeLines(out);
      return code === 0
        && lines.includes('Quá hạn: 2')
        && lines.includes('- Gửi báo cáo tuần · Nam · 09/12')
        && lines.includes('- Sửa lỗi đăng nhập · Nam · 10/12');
    },
  },
  {
    name: 'Lệnh cũ: tên không có trong nhóm vẫn báo lỗi cũ và không có Đã xong',
    cmd: 'node src/app.js 2026-12-11 Khánh',
    expect: (out, code = 0) =>
      code === 0 && normalizeLines(out).join('\n') === 'Không có ai tên Khánh trong nhóm',
  },
  {
    name: 'Việc mới: báo cáo riêng của Hà kết thúc bằng Đã xong: 1 và việc T4',
    cmd: 'node src/app.js 2026-12-11 Hà',
    expect: (out, code = 0) => {
      const lines = normalizeLines(out);
      return code === 0
        && lines.slice(-2).join('\n') === 'Đã xong: 1\n- Duyệt giao diện · Hà · 07/12';
    },
  },
  {
    name: 'Việc mới: báo cáo riêng của Nam kết thúc bằng Đã xong: 0 và không lẫn việc của Hà',
    cmd: 'node src/app.js 2026-12-11 Nam',
    expect: (out, code = 0) => {
      const lines = normalizeLines(out);
      return code === 0
        && lines[lines.length - 1] === 'Đã xong: 0'
        && !out.includes('Duyệt giao diện');
    },
  },
  {
    name: 'Việc mới: báo cáo riêng của Bình giữ việc sắp đến hạn và kết thúc bằng Đã xong: 0',
    cmd: 'node src/app.js 2026-12-11 Bình',
    expect: (out, code = 0) => {
      const lines = normalizeLines(out);
      return code === 0
        && lines.includes('- Chuẩn bị demo · Bình · 14/12')
        && lines[lines.length - 1] === 'Đã xong: 0';
    },
  },
];

function runChecks(targetDir) {
  let passed = 0;
  for (const item of checks) {
    const res = spawnSync(item.cmd, {
      cwd: targetDir,
      shell: true,
      encoding: 'utf8',
      timeout: 30000,
      env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
    });
    const combined = (res.stdout || '') + (res.stderr || '');
    const ok = Boolean(item.expect(combined, res.status));
    if (ok) passed += 1;
    console.log(`${ok ? 'Đạt      ' : 'Chưa đạt '} | ${item.name}`);
  }
  console.log(`Kết quả: ${passed}/${checks.length} lệnh đạt`);
  return passed === checks.length;
}

if (require.main === module) {
  const dir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'todo-s1');
  const allPassed = runChecks(dir);
  process.exitCode = allPassed ? 0 : 1;
}

module.exports = { checks, runChecks };
