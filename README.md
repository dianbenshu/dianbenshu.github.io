# 点书

一个中文的点播听书网站。读者从书单里选想听的书，或者写下书单外的书；提交后寄一封邮件给我。讲好的发在视频号。

## 在自己电脑上看
```
python3 tools/dev.py
```
打开 http://localhost:8765 。这样看的时候提交不会真的寄邮件。

## 平时怎么改
- **讲完一本：** 在 `data/books.js` 里搜书名，把 `"state": "ready"` 改成 `"state": "done"`（没有就加上），有视频链接就再加 `"video": "网址"`。首页会自动多出“已经讲过的”一排。
- **加一本书：** 在 `data/books.js` 里照着加一行。`t` 书名，`sub` 副标题，`a` 作者，`c` 分类，`state` 可以不写。
- **去掉一本书：** 删掉那一行。
- **视频号名字：** 写在 `config.js` 的 `channel`。

- **换封面：** 图片放进 `covers/`，把那本书的 `cover` 改成图片名。没有 `cover` 的书会显示素色封面。新加了很多书时，可以运行 `python3 tools/get_covers.py find`，再运行 `python3 tools/get_covers.py save`，从微信读书的公开搜索里找封面。
- **打赏：** 把收款码图片放进这个文件夹，再把图片名写在 `config.js` 的 `tip`。空着就不显示。

## 寄邮件
用 FormSubmit（formsubmit.co），不用注册。第一次提交后，收信的邮箱会收到一封确认信，点了确认才开始收信；信里还会给一串字母数字。把那串字写进 `config.js` 的 `endpoint`，网页上就看不到邮箱地址。FormSubmit 说提交的内容会保存 30 天。

## 文件
`index.html` 页面，`style.css` 样式，`app.js` 选书、搜索、提交、素色封面，`tools/make_books.py` 从书架清单生成书单（大改时才用）。
