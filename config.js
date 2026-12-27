// 网站设置。改完保存、更新网站就生效。
window.SITE = {
  // 收点书单的邮箱，通过 FormSubmit 寄信。空着 '' 时，表单会告诉读者“还没接通”。
  // 分开写，少让自动抓邮箱的程序认出来。以后拿到 FormSubmit 的代号，把整个地址换成 'https://formsubmit.co/ajax/代号'。
  endpoint: 'https://formsubmit.co/ajax/' + ['mzha508', 'gmail.com'].join('@'),
  // 视频号的名字。空着时只写“视频号”。
  channel: '',
  // 统计每本书有多少人点。改成空的 ''，就停止统计；页面上也不再显示人数。
  count: 'https://abacus.jasoncameron.dev/hit/foxnz-dianshu/',
  // 打赏用的赞赏码图片，例如 'tip.jpg'（图片放在这个文件夹里）。空着时，网站上不显示打赏。
  tip: 'tip.jpg'
};
