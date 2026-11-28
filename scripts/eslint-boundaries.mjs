import { dirname, resolve, sep } from 'node:path';

// Resolve both aliases and relative imports so ../../ cannot bypass the README rules.
export const boundaries = {
  meta: { type: 'problem', schema: [], messages: { boundary: '{{reason}}' } },
  create(context) {
    const normalize = (path) => path.split(sep).join('/');
    const filename = normalize(context.filename);
    const root = filename.match(/^(.*\/apps\/(web|api)\/src)\//);
    if (!root) return {};
    const [, sourceRoot, app] = root;
    const source = filename.slice(sourceRoot.length + 1);
    function check(node) {
      const value = node.source?.value;
      if (typeof value !== 'string' || (!value.startsWith('.') && !value.startsWith('@/'))) return;
      const target = normalize(
        value.startsWith('@/')
          ? resolve(sourceRoot, value.slice(2))
          : resolve(dirname(filename), value),
      );
      const dest = target.startsWith(sourceRoot + '/') ? target.slice(sourceRoot.length + 1) : '';
      let reason;
      if (target.includes('/apps/') && !dest) reason = 'Không import mã nguồn giữa các app.';
      if (app === 'web') {
        if (source.startsWith('shared/') && /^(features|app)\//.test(dest))
          reason = 'shared không phụ thuộc features/app.';
        const feature = source.match(/^features\/([^/]+)\//)?.[1];
        const other = dest.match(/^features\/([^/]+)/)?.[1];
        if (feature && (dest.startsWith('app/') || (other && feature !== other)))
          reason = 'Feature chỉ dùng nội bộ và shared; phối hợp ở app.';
        if (
          source.startsWith('app/') &&
          /^features\/[^/]+\//.test(dest) &&
          !/^features\/[^/]+\/index(?:\.tsx?)?$/.test(dest)
        )
          reason = 'app chỉ import public index của feature.';
      } else {
        if (/^(common|config|database)\//.test(source) && dest.startsWith('modules/'))
          reason = 'Lớp dùng chung không phụ thuộc module nghiệp vụ.';
        const owner = source.match(/^modules\/([^/]+)/)?.[1];
        const other = dest.match(/^modules\/([^/]+)/)?.[1];
        if (owner && other && owner !== other && dest.includes('.repository'))
          reason = 'Gọi service được export, không dùng repository của module khác.';
      }
      if (reason) context.report({ node, messageId: 'boundary', data: { reason } });
    }
    return {
      ImportDeclaration: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
      ImportExpression: check,
    };
  },
};
