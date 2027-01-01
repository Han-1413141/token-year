// Edit only this hostname before rebuilding the site and regenerating reports.
const reportHost = 'year.modelcost-ai.com';
if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(reportHost) || reportHost.length > 253) {
  throw new Error('请填写年度报告的完整主机名，不含协议、路径和参数。');
}
export const boardOrigin = 'https://' + reportHost;
