// Match the standard HTTPS project editor, not dashboards, sharing pages or other origins.
function paperProject(url) {
  try {
    const u = new URL(url);
    if (!['https://www.overleaf.com','https://overleaf.com'].includes(u.origin) ||
        u.username || u.password || !/^\/project\/[a-f0-9]{24}\/?$/i.test(u.pathname)) return '';
    return u.origin+u.pathname.replace(/\/$/,'');
  } catch { return '' }
}
