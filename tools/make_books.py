"""把书架清单整理成 data/books.js。只在书单大改时才需要重新运行。
用法: python3 tools/make_books.py <书架清单.md>
重新运行会保留 books.js 里已经填好的 state 和 video。"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'data/books.js'
READY = '非暴力沟通 自我关怀的力量 认知觉醒 福格行为模型 深度工作 麦肯锡思考工具 纳瓦尔宝典 掌控习惯 卡片笔记写作法 被讨厌的勇气 沉思录 生命之书 人类简史 历史的教训 悉达多'.split()

# 不在书架上、但对话里提到过的书： 书名, 作者, 分类, 是否已备好
EXTRA = [
 ('斯坦福大学人生设计课','比尔·博内特 戴夫·伊万斯','人生态度',1),
 ('优秀到不能被忽视','卡尔·纽波特','职场和管理',1),
 ('穷查理宝典','彼得·考夫曼编','思维和学习',1),
 ('非对称风险','纳西姆·塔勒布','财富和商业',1),
 ('黑天鹅','纳西姆·塔勒布','财富和商业',1),
 ('反脆弱','纳西姆·塔勒布','财富和商业',1),
 ('随机漫步的傻瓜','纳西姆·塔勒布','财富和商业',1),
 ('无穷的开始','戴维·多伊奇','历史、社会和科学',1),
 ('费曼讲物理：入门','理查德·费曼','历史、社会和科学',1),
 ('七堂极简物理课','卡洛·罗韦利','历史、社会和科学',1),
 ('基因组','马特·里德利','历史、社会和科学',1),
 ('红皇后','马特·里德利','历史、社会和科学',1),
 ('理性乐观派','马特·里德利','历史、社会和科学',1),
 ('主权个人','詹姆斯·戴维森 威廉·里斯-莫格','历史、社会和科学',1),
 ('先知','纪伯伦','哲学和国学',1),
 ('禅之道','艾伦·瓦茨','哲学和国学',1),
 ('清醒地活','迈克尔·辛格','哲学和国学',1),
 ('六祖坛经','慧能','哲学和国学',0),
 ('你一生的故事','特德·姜','小说',1),
 ('呼吸','特德·姜','小说',1),
 ('虚构集','博尔赫斯','小说',1),
 ('雪崩','尼尔·斯蒂芬森','小说',1),
 ('麦肯锡笔记思考法','','职场和管理',0),
]
CAT = {'习惯、时间和精力管理':'习惯和时间','思维和学习方法':'思维和学习','写作和做研究':'写作和研究','沟通、演讲和人际':'沟通和表达',
 '财富、投资和商业':'财富和商业','心理学和认识自己':'心理学','情绪、减压和冥想':'情绪和冥想','爱和亲密关系':'亲密关系','人生态度和励志':'人生态度',
 '历史、社会和科普':'历史、社会和科学','治愈和故事漫画':'治愈漫画','英语学习和英文原版':'英语','健康、运动和居家':'健康和居家','AI 和电脑技能':'AI 和电脑','没弄清内容的':'其他'}
ORDER = ['习惯和时间','思维和学习','写作和研究','沟通和表达','职场和管理','财富和商业','人物传记','心理学','情绪和冥想','亲密关系','人生态度','哲学和国学','历史、社会和科学','小说','散文和纪实','知识漫画','治愈漫画','英语','健康和居家','AI 和电脑','其他']

FIX = {'五色时间管理 微习惯自律时间管理书籍': ('五色时间管理', '微习惯自律时间管理书籍'),
 '中里巴人：求医不如求己': ('求医不如求己', ''), '顾中一：我们就该这样吃': ('我们就该这样吃', ''),
 '吴中朝 100个对症穴位方': ('100个对症穴位方', ''), '首先， 销售你自己': ('首先，销售你自己', ''),
 '越整理，越轻松 只需4步，面对混乱不再无能为力': ('越整理，越轻松', '只需4步，面对混乱不再无能为力'),
 '独穴按摩 一步见效': ('独穴按摩', '一步见效')}

def clean(raw):
    """去掉括号里的版本和宣传语，把副标题分开。"""
    t = re.sub(r'（《原子习惯》中文版）', '', raw)
    while True:
        n = re.sub(r'\s*[（(][^（()）]*[)）]\s*$', '', t)
        if n == t: break
        t = n
    t = t.strip()
    if t in FIX: return FIX[t]
    if t.startswith('巴菲特给儿女的一生忠告'): return '给儿女的一生忠告大全集', '巴菲特、洛克菲勒、摩根、查斯特菲尔德'
    m = re.match(r'(.+?)\s*(?:：|:|——)\s*(.+)$', t)
    return (m[1].strip(), m[2].strip()) if m else (t, '')

def main(src):
    s = pathlib.Path(src).read_text()
    s = s[s.index('## 习惯、时间'):s.index('## 看起来重复的')]
    cat, books, n = None, [], 0
    for l in s.split('\n'):
        if l.startswith('## '): cat = re.sub(r'（\d+）$', '', l[3:]); cat = CAT.get(cat, cat); continue
        m = re.match(r'\d+\. (.*)', l)
        if not m: continue
        n += 1; x = m[1]
        k = re.match(r'《(.*)》\s*(.*)$', x)
        if k: raw, a = k[1], k[2]
        else: raw, a = re.sub(r'_\d+（自己导入的文件）$', '', x), ''
        a = a.replace('*', '').replace('没查到', '').strip()
        raw = re.sub(r'(系列|大全集|套装)?（[^（）]*[共全]\d+册[^（）]*）', lambda m: m[1] or '', raw)
        t, sub = clean(raw)
        books.append(dict(t=t, sub=sub, a=a, c=cat))
    for t, a, c, r in EXTRA: books.append(dict(t=t, sub='', a=a, c=c, state='ready' if r else ''))
    # 同名同作者的只留一本（留副标题较全的那本）
    seen, out, drop = {}, [], []
    for b in books:
        key = (re.sub(r'\W', '', b['t']), b['a'].split(' ')[0].split('·')[-1])
        if '半小时漫画' in b['t']: key += (b['sub'],)   # 这个系列的副标题是不同的书
        same = seen.get(key)
        if same and not ('青少年' in b['sub'] + same['sub']):
            drop.append(b['t'])
            if len(b['sub']) > len(same['sub']): same['sub'] = b['sub']
            continue
        seen[key] = b; out.append(b)
    old = {}
    if OUT.exists():
        for l in OUT.read_text().split('\n'):
            if l.startswith('{'):
                o = json.loads(l.rstrip(',')); old[(o['t'], o['a'])] = o
    for b in out:
        if b['t'] in READY and '青少年' not in b['sub']: b['state'] = 'ready'
        o = old.get((b['t'], b['a']))
        if o:
            for f in ('state', 'video'):
                if o.get(f): b[f] = o[f]
    out.sort(key=lambda b: (ORDER.index(b['c']), not b.get('state')))   # 备好的排在每类前面
    rows = [json.dumps({k: v for k, v in b.items() if v or k in 'ta'}, ensure_ascii=False) for b in out]
    OUT.write_text('// 一行一本书。讲完一本：把 "state" 改成 "done"，有视频链接就加上 "video": "网址"。说明见 README。\nwindow.BOOKS = [\n' + ',\n'.join(rows) + '\n];\n')
    print('书架', n, '补充', len(EXTRA), '去掉重复', len(drop), '最后', len(out), '已备好', sum(b.get('state') == 'ready' for b in out))
    print('重复：', '、'.join(drop))
    return out
if __name__ == '__main__': main(sys.argv[1])
