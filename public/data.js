window.SITE_DATA = (function () {
  const L = { 入门: '入门', 进阶: '进阶', 实战: '实战' };
  return {
    key: 'python',
    codeLang: 'Python 3.10+',
    commentPrefix: '#',
    levels: ['入门', '进阶', '实战'],
    keywords: ['and','as','assert','async','await','break','class','continue','def','del','elif','else','except','False','finally','for','from','global','if','import','in','is','lambda','None','nonlocal','not','or','pass','raise','return','True','try','while','with','yield','self'],
    builtins: ['print','len','range','int','str','float','list','dict','set','tuple','type','enumerate','zip','map','filter','sum','sorted','open','isinstance','super','object','Exception','staticmethod','classmethod','property'],
    stats: [
      { n: '12', label: '系统章节' },
      { n: '60+', label: '核心知识点' },
      { n: '12', label: '示例代码' },
      { n: '12', label: '随堂测验' }
    ],
    courses: [
      {
        id: 'start', level: L['入门'], time: '约 20 分钟',
        title: '起步：环境、解释器与第一行代码',
        summary: '搞清楚 Python 到底是什么、怎么运行代码，以及项目该用什么工具管理依赖。',
        points: [
          'Python 是解释型、动态类型语言，源码由解释器逐行执行，REPL 里输入即见效。',
          '用 <code>python --version</code> 与 <code>python -m pip --version</code> 检查环境；推荐 3.10 及以上版本。',
          '项目级隔离用 <code>python -m venv .venv</code>，激活后再 <code>pip install</code>，避免污染全局环境。',
          '依赖写进 <code>requirements.txt</code> 或 <code>pyproject.toml</code>，团队协作才可复现。',
          '缩进是语法的一部分（通常 4 个空格），不要用 Tab 与空格混排。'
        ],
        code: `# hello.py
def greet(name: str) -> str:
    return f"Hello, {name}!"

if __name__ == "__main__":
    print(greet("Python"))
    print("3 ** 4 =", 3 ** 4)`,
        quiz: { q: '关于 Python 环境，下列哪种做法最推荐？', options: ['把所有包装到系统 Python 里', '每个项目建独立虚拟环境', '直接改系统自带 Python 版本', '不用管依赖版本'], answer: 1, explain: '虚拟环境让每个项目的依赖彼此隔离，配合 requirements.txt / pyproject.toml 可复现环境。' }
      },
      {
        id: 'types', level: L['入门'], time: '约 25 分钟',
        title: '变量、类型与运算符',
        summary: '理解动态类型、可变与不可变，避开「== 与 is」「整数除法」这类高频坑。',
        points: [
          '变量是名字到对象的绑定，没有类型声明；用类型注解 <code>x: int = 1</code> 提升可读性但不强制检查。',
          '不可变：int、float、str、tuple、bool；可变：list、dict、set。函数传参是「对象引用传递」。',
          '<code>==</code> 比较值，<code>is</code> 比较身份（同一对象）；小整数与短字符串有缓存，别用 is 比数值。',
          '<code>/</code> 得 float，<code>//</code> 向下取整，<code>%</code> 取模，<code>**</code> 幂运算。',
          '真值判断：空容器、0、None、空字符串为 False，其余通常为 True。'
        ],
        code: `a, b = 7, 2
print(a / b, a // b, a % b, a ** b)   # 3.5 3 1 49

x = [1, 2]
y = x
y.append(3)
print(x, x is y)        # [1, 2, 3] True

print(0 == False, 0 is False)  # True False
print(bool([]), bool([0]))     # False True`,
        quiz: { q: '<code>x = [1,2]; y = x; y.append(3)</code> 之后 x 是？', options: ['[1, 2]', '[1, 2, 3]', '报错', '[1, 2, 3, 3]'], answer: 1, explain: 'list 可变，y 与 x 绑定同一个对象；append 原地修改，所以两个名字都能看到变化。需要副本用 x.copy() 或 list(x)。' }
      },
      {
        id: 'string', level: L['入门'], time: '约 25 分钟',
        title: '字符串与格式化',
        summary: '掌握切片、常用方法与 f-string，写出清晰又高效的文本处理代码。',
        points: [
          '字符串不可变，任何「修改」都会生成新对象；拼接大量片段用 <code>"".join(parts)</code>。',
          '切片 <code>s[start:stop:step]</code> 左闭右开，<code>s[::-1]</code> 可反转。',
          '常用方法：strip / split / join / replace / startswith / find / lower / upper。',
          'f-string 支持表达式与格式规格：<code>f"{pi:.2f}"</code>、<code>f"{n:>8}"</code>。',
          '处理多语言文本时明确编码：<code>open(path, encoding="utf-8")</code>。'
        ],
        code: `s = "  Python 3.12  "
print(s.strip().lower().replace(" ", "-"))
print("a,b,c".split(","))
print("-".join(["2026", "12", "25"]))

name, score = "Ada", 97.5
print(f"{name:>6} 得分 {score:.1f}%")
print("abcdef"[1:5:2], "abc"[::-1])`,
        quiz: { q: '<code>"Python"[1:4]</code> 的结果是？', options: ['Pyt', 'yth', 'ytho', 'Pyth'], answer: 1, explain: '切片左闭右开，索引 1、2、3 对应 y、t、h，即 "yth"。' }
      },
      {
        id: 'containers', level: L['入门'], time: '约 30 分钟',
        title: '列表、元组、字典与集合',
        summary: '四种核心容器的适用场景、推导式与常见性能特征。',
        points: [
          'list 有序可变、按索引访问；tuple 有序不可变，可作字典键；dict 按键映射（3.7+ 保序）；set 无序去重。',
          '推导式：<code>[x*x for x in range(10) if x % 2 == 0]</code>，字典与集合同样支持。',
          'dict 用 <code>get(k, default)</code> 或 <code>setdefault</code> 避免 KeyError；遍历用 <code>.items()</code>。',
          'set 支持 & | - ^ 集合运算，成员判断平均 O(1)；list 的 in 是 O(n)。',
          '别用可变对象作默认参数：<code>def f(items=None): items = items or []</code>。'
        ],
        code: `nums = [x * x for x in range(8) if x % 2 == 0]
print(nums)                       # [0, 4, 16, 36]

user = {"name": "Ada", "lang": "Python"}
print(user.get("age", 18), list(user.items()))

a, b = {1, 2, 3}, {3, 4}
print(a & b, a | b, a - b)

squares = {n: n * n for n in range(4)}
print(squares)`,
        quiz: { q: '需要「按键快速查找 + 保持插入顺序」，选哪个？', options: ['list', 'dict', 'set', 'tuple'], answer: 1, explain: 'dict 是键值映射，平均 O(1) 查找，且 3.7+ 保证插入顺序；set 无值，list 查找是 O(n)。' }
      },
      {
        id: 'flow', level: L['入门'], time: '约 25 分钟',
        title: '条件、循环与推导式',
        summary: '写清控制流，善用 for-else、enumerate、zip 让循环更 Pythonic。',
        points: [
          '<code>if / elif / else</code> 后接冒号与缩进块；条件表达式 <code>a if cond else b</code>。',
          'for 遍历任何可迭代对象；<code>range(start, stop, step)</code> 常用于计数循环。',
          '<code>enumerate</code> 拿索引与值，<code>zip</code> 并行遍历多个序列。',
          'break 跳出、continue 跳过本轮；<code>for...else</code> 的 else 只在未被 break 时执行。',
          '海象运算符 <code>:=</code> 可在条件中赋值，但别滥用以免降低可读性。'
        ],
        code: `words = ["python", "cpp", "rust"]
for i, w in enumerate(words, 1):
    if len(w) < 4:
        continue
    print(i, w.upper())

for n in range(2, 10):
    if n % 7 == 0:
        print("找到", n)
        break
else:
    print("未找到")   # 被 break 时不执行

print([a + b for a, b in zip([1, 2], [10, 20])])`,
        quiz: { q: 'for 循环的 else 子句何时执行？', options: ['每次循环后', '循环正常结束且未被 break', '循环报错时', '永不执行'], answer: 1, explain: 'for/while 的 else 只在循环完整走完、没有被 break 中断时执行，常用于「搜索失败」分支。' }
      },
      {
        id: 'function', level: L['入门'], time: '约 30 分钟',
        title: '函数、参数与作用域',
        summary: '从位置参数到 *args/**kwargs，理解闭包与 LEGB 查找规则。',
        points: [
          '<code>def</code> 定义函数，<code>return</code> 返回值；无 return 时返回 None。',
          '参数顺序：位置参数 → 默认值 → *args → 关键字专用（* 之后）→ **kwargs。',
          '默认值只求值一次，切勿使用可变对象；用 <code>None</code> 作哨兵。',
          '作用域按 LEGB（Local → Enclosing → Global → Built-in）查找；修改外层用 nonlocal / global。',
          '用文档字符串与类型注解说明契约：<code>def area(r: float) -> float:</code>。'
        ],
        code: `def total(base, *items, tax=0.0, **opts):
    """求和并按税率计算总价。"""
    s = base + sum(items)
    return round(s * (1 + tax), opts.get("digits", 2))

print(total(10, 1, 2, 3, tax=0.06))
print(total.__name__, total.__doc__.splitlines()[0])

def make_adder(n):
    def add(x):
        return x + n      # 闭包捕获 n
    return add

print(make_adder(5)(3))`,
        quiz: { q: '为什么不能写 <code>def f(x, acc=[]):</code>？', options: ['语法不允许', '默认值在函数定义时只创建一次，会被多次调用共享', '列表不能作参数', '会拖慢运行速度'], answer: 1, explain: '默认参数在 def 执行时求值一次，后续调用共用同一个 list，导致状态意外累积。改成 acc=None 再在函数内创建。' }
      },
      {
        id: 'module', level: L['进阶'], time: '约 25 分钟',
        title: '模块、包与标准库',
        summary: '搞懂 import 机制，并认识几个「开箱即用」的高价值标准库。',
        points: [
          '<code>import module</code> / <code>from pkg import name</code>；模块只在首次导入时执行。',
          '<code>if __name__ == "__main__"</code> 区分「被导入」与「直接运行」。',
          '包是含 <code>__init__.py</code> 的目录；相对导入用 <code>from . import x</code>。',
          '常用库：pathlib（路径）、datetime、json、collections、itertools、functools、re、logging。',
          '第三方包用 pip 安装；用 <code>python -m pip</code> 确保装到当前解释器。'
        ],
        code: `from pathlib import Path
from collections import Counter
import json
from datetime import date

p = Path("data") / "report.json"
print(p.suffix, p.parent)

cnt = Counter("mississippi")
print(cnt.most_common(2))

payload = json.dumps({"date": str(date.today()), "top": cnt.most_common(1)}, ensure_ascii=False)
print(payload)

print(list(__import__("itertools").islice(range(100), 3)))`,
        quiz: { q: '<code>if __name__ == "__main__":</code> 的作用是？', options: ['声明包名', '让代码仅在文件被直接运行时执行，被导入时不执行', '提高运行速度', '定义主函数类型'], answer: 1, explain: '直接运行时 __name__ 为 "__main__"；被 import 时等于模块名，因此可以作为脚本入口守卫。' }
      },
      {
        id: 'oop', level: L['进阶'], time: '约 35 分钟',
        title: '面向对象与数据类',
        summary: '类、继承、魔术方法、属性装饰器与 dataclass 的实用写法。',
        points: [
          '<code>__init__</code> 初始化实例，实例属性通过 self 绑定；类属性由所有实例共享。',
          '<code>@property</code> 把方法变成属性访问；<code>@staticmethod</code> / <code>@classmethod</code> 区分用途。',
          '魔术方法：<code>__repr__</code>、<code>__len__</code>、<code>__eq__</code>、<code>__add__</code> 等可定制行为。',
          '继承用 <code>super()</code> 调用父类实现；组合通常比深层继承更易维护。',
          '<code>@dataclass</code> 自动生成 __init__/__repr__/__eq__，适合纯数据对象。'
        ],
        code: `from dataclasses import dataclass

@dataclass
class Point:
    x: float
    y: float

    def __add__(self, other):
        return Point(self.x + other.x, self.y + other.y)

    @property
    def length(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5

p = Point(3, 4) + Point(0, 0)
print(p, round(p.length, 1))

class Stack:
    def __init__(self): self._data = []
    def push(self, v): self._data.append(v)
    def pop(self): return self._data.pop()
    def __len__(self): return len(self._data)

s = Stack(); s.push("a")
print(len(s), s.pop())`,
        quiz: { q: '@dataclass 主要帮你省掉什么？', options: ['网络请求', '手写 __init__/__repr__/__eq__ 等样板代码', '类型检查错误', '垃圾回收'], answer: 1, explain: 'dataclass 依据类型注解自动生成初始化、 repr、相等比较等方法，让数据类更简洁，仍可自定义方法。' }
      },
      {
        id: 'exception', level: L['进阶'], time: '约 25 分钟',
        title: '异常、上下文管理与日志',
        summary: '用精确的异常处理和 with 语句写出资源安全、可诊断的代码。',
        points: [
          'try / except / else / finally：else 在无异常时执行，finally 总执行（常用于清理）。',
          '捕获具体异常（如 FileNotFoundError），避免裸 <code>except:</code> 吞掉 KeyboardInterrupt。',
          '<code>raise ... from e</code> 保留异常链；自定义异常继承 Exception。',
          'with 依赖上下文管理协议 <code>__enter__/__exit__</code>，自动关闭文件、锁、连接。',
          '用 <code>contextlib.contextmanager</code> 把生成器函数快速变成上下文管理器。'
        ],
        code: `from contextlib import contextmanager
import logging
logging.basicConfig(level=logging.INFO)

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield
    finally:
        print(f"</{name}>")

with tag("block"):
    try:
        result = 10 / int("2")
    except (ValueError, ZeroDivisionError) as e:
        logging.warning("输入无效: %s", e)
    else:
        logging.info("结果 = %s", result)

class MyError(Exception): pass`,
        quiz: { q: 'with 语句最核心的价值是？', options: ['让代码跑更快', '保证离开代码块时执行清理逻辑，即使发生异常', '自动捕获所有异常', '开启多线程'], answer: 1, explain: '上下文管理器的 __exit__ / finally 一定会在退出时执行，适合文件、锁、数据库连接等资源的确定性释放。' }
      },
      {
        id: 'iterator', level: L['进阶'], time: '约 35 分钟',
        title: '迭代器、生成器与装饰器',
        summary: '理解惰性求值与函数包装，写出内存友好且可复用的抽象。',
        points: [
          '可迭代对象实现 <code>__iter__</code>，迭代器再实现 <code>__next__</code>；for 循环自动调用它们。',
          '生成器函数含 <code>yield</code>，按需产出、只遍历一次；生成器表达式用圆括号。',
          '<code>itertools</code> 提供 chain / islice / groupby / product 等组合工具。',
          '装饰器是接收函数返回函数的可调用对象；用 <code>functools.wraps</code> 保留元信息。',
          '常见用途：计时、缓存（lru_cache）、鉴权、重试、注册。'
        ],
        code: `import functools, time

def timer(fn):
    @functools.wraps(fn)
    def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        try:
            return fn(*args, **kwargs)
        finally:
            print(f"{fn.__name__} 耗时 {time.perf_counter()-t0:.4f}s")
    return wrapper

def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

@timer
@functools.lru_cache(maxsize=None)
def fact(n):
    return 1 if n < 2 else n * fact(n - 1)

import itertools
print(list(itertools.islice(fib(), 8)))
print(fact(10))`,
        quiz: { q: '生成器相比「先构造完整列表」最大的优势是？', options: ['元素可随机访问', '惰性产出，内存占用与数据规模无关', '运行速度一定更快', '可以重复遍历多次'], answer: 1, explain: '生成器一次只产出一个值，适合大数据流；代价是只能顺序消费一次，不能索引或 len()。' }
      },
      {
        id: 'async', level: L['进阶'], time: '约 35 分钟',
        title: '并发：线程、进程与 asyncio',
        summary: '按任务类型（I/O 密集 vs CPU 密集）选对并发模型。',
        points: [
          'GIL 让同一时刻只有一个线程执行字节码，CPU 密集任务用 <code>multiprocessing</code> 或多进程池。',
          'I/O 密集任务可用 <code>asyncio</code> + <code>await</code>，或 <code>ThreadPoolExecutor</code>。',
          '<code>async def</code> 定义协程，调用返回协程对象，必须由事件循环驱动（如 asyncio.run）。',
          '<code>asyncio.gather</code> 并发等待多个协程；<code>async with</code> 管理异步资源。',
          '共享状态要加锁（threading.Lock）或用队列传递，避免竞态条件。'
        ],
        code: `import asyncio
from concurrent.futures import ThreadPoolExecutor

async def fetch(n, delay):
    await asyncio.sleep(delay)
    return f"task-{n} done"

async def main():
    results = await asyncio.gather(*(fetch(i, 0.1) for i in range(3)))
    print(results)

asyncio.run(main())

with ThreadPoolExecutor(max_workers=4) as pool:
    print(list(pool.map(lambda x: x * x, range(5))))`,
        quiz: { q: 'CPU 密集的图像处理任务，最合适的是？', options: ['单纯加更多线程', 'asyncio 协程', '多进程 / 进程池', '只用生成器'], answer: 2, explain: 'GIL 会限制多线程并行执行 CPU 密集的字节码，多进程能利用多核；asyncio 主要解决 I/O 等待。' }
      },
      {
        id: 'project', level: L['实战'], time: '约 40 分钟',
        title: '工程实战：项目结构、测试与质量',
        summary: '把脚本变成可维护的项目：分层、测试、类型检查、格式化与发布。',
        points: [
          '推荐结构：<code>src/包名/</code>、<code>tests/</code>、<code>pyproject.toml</code>、<code>README.md</code>。',
          '用 pytest 写单元测试；<code>fixture</code> 复用准备逻辑，参数化覆盖多组输入。',
          '用 ruff / black 统一格式与静态检查，mypy / pyright 做类型检查。',
          '配置日志而非到处 print；敏感信息放环境变量，不写进仓库。',
          '命令行入口用 argparse 或 click；打包发布用 <code>python -m build</code>。'
        ],
        code: `# 项目骨架
# mypkg/
#   pyproject.toml
#   src/mypkg/__init__.py  core.py  cli.py
#   tests/test_core.py

def parse_tag(raw: str) -> list[str]:
    """把逗号分隔的标签规范化。"""
    return sorted({t.strip().lower() for t in raw.split(",") if t.strip()})

# tests/test_core.py
# def test_parse_tag():
#     assert parse_tag(" Py, py , C++ ") == ["c++", "py"]

if __name__ == "__main__":
    print(parse_tag("Python, PY, cpp, "))`,
        quiz: { q: '把敏感配置（密钥、令牌）放在哪里最合适？', options: ['硬编码在源码里', '提交到仓库的 config.py', '环境变量 / 密钥管理服务，并加入 .gitignore', '打印到日志方便排查'], answer: 2, explain: '密钥不应进入版本库或日志；用环境变量或专门的密钥管理服务注入，配合 .gitignore 与权限控制。' }
      }
    ],
    roadmap: [
      { title: '打基础', desc: '第 1–6 章：环境、类型、容器、流程与函数。目标是能独立写 100 行内的小脚本。' },
      { title: '会组织', desc: '第 7–9 章：模块与包、面向对象、异常与日志，开始拆分文件、写可复用组件。' },
      { title: '懂进阶', desc: '第 10–11 章：生成器、装饰器、并发模型，理解 Python 的运行方式与性能边界。' },
      { title: '做项目', desc: '第 12 章 + 实战：pytest、ruff、类型检查与打包，完成一个能给别人用的小工具。' }
    ]
  };
})();
