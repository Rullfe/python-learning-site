const code = String.raw;
export default [
  {
    id: 'dict-set',
    part: '入门基础',
    tag: '数据结构',
    title: '字典与集合',
    minutes: 15,
    goal: '用键值对组织数据，用集合去重',
    summary: 'dict 的查改增删、安全取值、遍历与嵌套；set 的交并差与去重场景。',
    blocks: [
      { type: 'p', text: '字典（dict）是**键值映射**，查找是 O(1)；集合（set）是**不重复的无序集合**，专门干去重和集合运算。两者底层都基于哈希表。' },
      { type: 'code', lang: 'python', name: 'dict_basic.py', code: code`
user = {
    "name": "小明",
    "age": 20,
    "tags": ["python", "sql"],
}

print(user["name"])          # 小明
print(user.get("email"))     # None，键不存在不报错
print(user.get("email", "未填写"))   # 未填写

user["city"] = "新乡"        # 新增
user["age"] = 21             # 修改
del user["tags"]             # 删除
print("name" in user)        # True

print(user.keys())           # dict_keys(['name', 'age', 'city'])
print(user.values())
print(user.items())          # 键值对
` },
      { type: 'note', kind: 'danger', title: '`d["key"]` vs `d.get("key")`', text: '直接索引取不到的键会抛 `KeyError`。**不确定有没有这个键，就一律用 `get`**，或者用 `"key" in d` 先判断。' },

      { type: 'h2', text: '遍历的三种写法' },
      { type: 'code', lang: 'python', name: 'dict_loop.py', code: code`
scores = {"语文": 92, "数学": 88, "英语": 76}

for subject in scores:                 # 默认遍历键
    print(subject)

for subject, score in scores.items():  # 同时拿键和值（最常用）
    print(f"{subject}: {score}")

for score in scores.values():
    print(score)

# 按值排序后输出
for subject, score in sorted(scores.items(), key=lambda kv: -kv[1]):
    print(subject, score)
` },
      { type: 'h2', text: '计数与分组' },
      { type: 'code', lang: 'python', name: 'count.py', code: code`
words = ["cat", "dog", "cat", "bird", "cat"]

counter = {}
for w in words:
    counter[w] = counter.get(w, 0) + 1     # 惯用计数写法
print(counter)                             # {'cat': 3, 'dog': 1, 'bird': 1}

# 或者用标准库
from collections import Counter
print(Counter(words).most_common(2))       # [('cat', 3), ('dog', 1)]

# 分组
records = [("A", 1), ("B", 2), ("A", 3)]
groups = {}
for key, val in records:
    groups.setdefault(key, []).append(val)
print(groups)                              # {'A': [1, 3], 'B': [2]}
` },
      { type: 'note', kind: 'tip', title: 'defaultdict', text: '分组场景用 `from collections import defaultdict`，`dd = defaultdict(list)`，之后 `dd[k].append(v)` 不需要先判断键是否存在。' },

      { type: 'h2', text: '嵌套字典' },
      { type: 'code', lang: 'python', name: 'nested.py', code: code`
users = {
    "u1": {"name": "小明", "roles": ["admin"]},
    "u2": {"name": "小红", "roles": ["user"]},
}

print(users["u2"]["name"])                 # 小红
for uid, info in users.items():
    print(uid, info["name"], ",".join(info["roles"]))

# 深层取值要逐层判断，否则容易 KeyError
name = users.get("u3", {}).get("name", "未知")
print(name)
` },
      { type: 'h2', text: '集合：去重与运算' },
      { type: 'code', lang: 'python', name: 'set.py', code: code`
nums = [1, 2, 2, 3, 3, 3]
unique = set(nums)
print(unique)                  # {1, 2, 3}
print(list(unique))            # 转回列表（顺序不保证）

a = {1, 2, 3, 4}
b = {3, 4, 5}
print(a & b)     # {3, 4}      交集
print(a | b)     # {1,2,3,4,5} 并集
print(a - b)     # {1, 2}      差集
print(a ^ b)     # {1,2,5}     对称差

s = set()
s.add(1)
s.discard(9)     # 不存在也不报错（remove 会报 KeyError）
print(1 in s)    # True
` },
      { type: 'table', head: ['结构', '是否有序', '可否重复', '查找复杂度', '典型用途'], rows: [
        ['list', '有序', '可重复', 'O(n)', '按顺序保存一批数据'],
        ['tuple', '有序', '可重复', 'O(n)', '固定记录、字典键'],
        ['dict', '保留插入顺序', '键唯一', 'O(1)', '键值映射、计数分组'],
        ['set', '无序', '唯一', 'O(1)', '去重、成员判断、集合运算']
      ] },

      { type: 'quiz', questions: [
        { q: '取一个可能不存在的键，最安全的写法是？', options: ['d["k"]', 'd.get("k", 默认值)', 'd.pop("k")', 'd.k'], answer: 1, explain: 'get 在键缺失时返回默认值，不会抛 KeyError。' },
        { q: '统计词频最省事的思路是？', options: ['对每个词遍历列表计数', '`counter[w] = counter.get(w, 0) + 1`', '用 set 统计', '用 sorted'], answer: 1, explain: '这是字典计数的标准写法，也可以直接用 Counter。' },
        { q: '`{1,2,3} - {2}` 的结果？', options: ['{1,3}', '{2}', '{1,2,3}', '报错'], answer: 0, explain: '差集：在左边但不在右边。' }
      ] }
    ]
  },
  {
    id: 'control-flow',
    part: '语法进阶',
    tag: '语法',
    title: '条件、循环与推导式',
    minutes: 18,
    goal: '写出 Python 风格的流程控制',
    summary: 'if/elif、for/while、range/enumerate/zip、循环 else，以及让代码短一半的推导式。',
    blocks: [
      { type: 'p', text: '流程控制决定代码"走哪条路"。Python 没有 `switch`（3.10 起有 `match`），条件判断非常直观，重点在于**真值规则**和**循环惯用法**。' },
      { type: 'code', lang: 'python', name: 'if.py', code: code`
score = 82

if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 60:
    grade = "C"
else:
    grade = "D"
print(grade)      # B

# 链式比较，不用写 score >= 60 and score < 80
if 60 <= score < 80:
    print("区间内")

# 三元表达式
status = "及格" if score >= 60 else "不及格"
print(status)

# 判断空值
items = []
if not items:
    print("列表为空")
` },
      { type: 'note', kind: 'warn', title: '`==` 与 `is` 别混用', text: '`==` 比较值，`is` 比较是不是同一个对象。判断 `None` 用 `x is None`，判断字符串内容用 `==`。' },

      { type: 'h2', text: 'for 循环与 range' },
      { type: 'code', lang: 'python', name: 'for.py', code: code`
for i in range(3):          # 0 1 2
    print(i)
for i in range(1, 5):       # 1 2 3 4
    print(i)
for i in range(10, 0, -3):  # 10 7 4 1
    print(i)

# enumerate：同时拿索引和值（不要写 for i in range(len(x))）
names = ["小明", "小红"]
for idx, name in enumerate(names, start=1):
    print(idx, name)

# zip：并行遍历，长度取最短
for a, b in zip([1, 2, 3], ["x", "y"]):
    print(a, b)
` },
      { type: 'h2', text: 'while 与循环控制' },
      { type: 'code', lang: 'python', name: 'while.py', code: code`
# 猜数字：while 适合"不知道要转几次"的场景
target = 7
guess = 0
while guess != target:
    guess = int(input("猜一个 1-10 的数字："))
    if guess < target:
        print("小了")
    elif guess > target:
        print("大了")
print("猜对了")

# break / continue / else
for n in range(2, 10):
    for d in range(2, n):
        if n % d == 0:
            break
    else:
        print(n, "是质数")     # 只有没被 break 才执行
` },
      { type: 'note', kind: 'tip', title: '循环的 else', text: '很多人不知道 `for...else`：循环正常结束（没被 break）时执行 else。非常适合"找没找到"的判断。' },

      { type: 'h2', text: '推导式：一行生成新序列' },
      { type: 'code', lang: 'python', name: 'comprehension.py', code: code`
nums = [1, 2, 3, 4, 5, 6]

squares = [n * n for n in nums]                     # 列表推导
evens = [n for n in nums if n % 2 == 0]             # 带条件
labels = ["偶" if n % 2 == 0 else "奇" for n in nums]  # 带三元

pairs = [(x, y) for x in range(2) for y in "ab"]    # 两层循环
print(pairs)     # [(0, 'a'), (0, 'b'), (1, 'a'), (1, 'b')]

# 字典 / 集合推导
word = "hello"
print({ch: word.count(ch) for ch in set(word)})
print({ch for ch in word})          # {'h', 'e', 'l', 'o'}

# 生成器表达式：省内存，只遍历一次
total = sum(n * n for n in range(1_000_000))
print(total)
` },
      { type: 'table', head: ['写法', '结果类型', '特点'], rows: [
        ['`[x for x in it]`', 'list', '全部生成在内存里'],
        ['`{k: v for ...}`', 'dict', '构建映射'],
        ['`{x for x in it}`', 'set', '自动去重'],
        ['`(x for x in it)`', 'generator', '惰性求值，省内存']
      ] },
      { type: 'note', kind: 'warn', title: '别把推导式写复杂', text: '超过一层循环加一个条件就该换回普通 for 循环。可读性优先，别人（和三个月后的你）要能一眼看懂。' },

      { type: 'h2', text: 'match 语句（Python 3.10+）' },
      { type: 'code', lang: 'python', name: 'match.py', code: code`
command = "start"

match command:
    case "start":
        print("启动")
    case "stop":
        print("停止")
    case _:
        print("未知命令")

# 结构化匹配
point = (0, 5)
match point:
    case (0, y):
        print(f"在 y 轴上，y={y}")
    case (x, 0):
        print(f"在 x 轴上，x={x}")
    case _:
        print("其它位置")
` },

      { type: 'quiz', questions: [
        { q: '`range(5)` 会产出哪些数？', options: ['1..5', '0..4', '0..5', '1..4'], answer: 1, explain: 'range(n) 从 0 开始，到 n-1 结束。' },
        { q: '要同时拿到列表的索引和值，推荐？', options: ['for i in range(len(x))', 'for i, v in enumerate(x)', 'for v in x', '用 while'], answer: 1, explain: 'enumerate 更 Pythonic，也不用担心索引越界。' },
        { q: '`[n*2 for n in [1,2,3] if n > 1]` 的结果？', options: ['[2,4,6]', '[4,6]', '[2,4]', '[1,2,3]'], answer: 1, explain: '先过滤出 2、3，再乘 2 得到 [4, 6]。' }
      ] }
    ]
  },
  {
    id: 'functions',
    part: '语法进阶',
    tag: '函数',
    title: '函数与作用域',
    minutes: 17,
    goal: '写出可复用、可测试的函数',
    summary: '参数的各种玩法、返回值、LEGB 作用域、lambda 与类型注解。',
    blocks: [
      { type: 'p', text: '函数是把"一段有名字的逻辑"打包起来。判断是否该抽函数的标准很简单：**同一段代码出现第二次**，或者**一段代码需要单独测试**。' },
      { type: 'code', lang: 'python', name: 'def.py', code: code`
def greet(name, greeting="你好"):
    """返回一句问候。

    name: 对方名字
    greeting: 问候语，默认"你好"
    """
    return f"{greeting}，{name}！"

print(greet("小明"))
print(greet("小红", greeting="早上好"))
print(greet(name="小明", greeting="晚上好"))   # 关键字传参，顺序无关
` },
      { type: 'h2', text: '参数的五种形态' },
      { type: 'code', lang: 'python', name: 'args.py', code: code`
def show(a, b=2, *args, **kwargs):
    print("a =", a)
    print("b =", b)
    print("args =", args)       # 多余位置参数，元组
    print("kwargs =", kwargs)   # 多余关键字参数，字典

show(1, 3, 5, 7, color="red", size=2)
# args = (5, 7)   kwargs = {'color': 'red', 'size': 2}

def add_all(*nums):
    return sum(nums)

print(add_all(1, 2, 3, 4))      # 10

# 解包传参
nums = [1, 2, 3]
print(add_all(*nums))
` },
      { type: 'note', kind: 'danger', title: '默认参数不要用可变对象', text: '`def f(items=[])` 里的列表只在定义时创建一次，多次调用会共享同一个列表，结果越积越多。正确写法：`def f(items=None): items = items or []`。' },
      { type: 'code', lang: 'python', name: 'mutable_default.py', code: code`
def bad(items=[]):
    items.append(1)
    return items

print(bad())    # [1]
print(bad())    # [1, 1]  ← 坑

def good(items=None):
    if items is None:
        items = []
    items.append(1)
    return items

print(good())   # [1]
print(good())   # [1]
` },

      { type: 'h2', text: '返回值' },
      { type: 'code', lang: 'python', name: 'return.py', code: code`
def stats(nums):
    """一次返回多个值（本质是元组）。"""
    return min(nums), max(nums), sum(nums) / len(nums)

lo, hi, avg = stats([3, 7, 10])
print(lo, hi, avg)

def find_user(users, uid):
    for u in users:
        if u["id"] == uid:
            return u
    return None          # 找不到返回 None，不要 print 后返回

# 没有 return 的函数返回 None
def log(msg):
    print("[LOG]", msg)

print(log("hi"))         # 打印后输出 None
` },

      { type: 'h2', text: '作用域 LEGB' },
      { type: 'p', text: 'Python 查名字的顺序是 **L**ocal → **E**nclosing → **G**lobal → **B**uiltin。函数内部给变量赋值，默认创建局部变量，不会改到外面的同名变量。' },
      { type: 'code', lang: 'python', name: 'scope.py', code: code`
count = 0

def increase():
    global count        # 明确声明：要改的是全局变量
    count += 1

increase()
print(count)            # 1

def outer():
    n = 1
    def inner():
        nonlocal n      # 修改外层函数的变量
        n += 1
        return n
    return inner()

print(outer())          # 2
` },

      { type: 'h2', text: 'lambda 与类型注解' },
      { type: 'code', lang: 'python', name: 'lambda_type.py', code: code`
# lambda 只适合一句表达式，通常当排序键或回调用
pairs = [("b", 2), ("a", 3)]
pairs.sort(key=lambda p: p[1])
print(pairs)

# 类型注解：给读代码的人和编辑器看，运行时不强制
def average(nums: list[float]) -> float:
    return sum(nums) / len(nums)

def find(users: list[dict], uid: int) -> dict | None:
    return next((u for u in users if u["id"] == uid), None)

print(average([1.0, 2.0, 3.0]))
` },
      { type: 'note', kind: 'tip', title: '函数设计三原则', text: '① 一个函数只做一件事；② 参数不超过 4 个，多了就传对象；③ 副作用（打印、写文件）尽量和计算分开，这样才好测试。' },

      { type: 'quiz', questions: [
        { q: '`def f(x, y=[])` 的主要问题是？', options: ['语法错误', '默认列表在多次调用间共享', 'y 不能是列表', '性能差'], answer: 1, explain: '默认值只在函数定义时求值一次，可变对象会被复用。' },
        { q: '函数内想修改全局变量 count，需要？', options: ['直接赋值即可', '用 global count', '用 nonlocal count', '传参'], answer: 1, explain: '不声明 global 的话，赋值会创建同名局部变量。' },
        { q: '`*args` 收集到的是什么类型？', options: ['list', 'tuple', 'dict', 'set'], answer: 1, explain: '多余的位置参数被打包成元组；`**kwargs` 才是字典。' }
      ] }
    ]
  },
  {
    id: 'modules',
    part: '语法进阶',
    tag: '工程',
    title: '模块、包与虚拟环境',
    minutes: 14,
    goal: '把代码拆成文件并管理依赖',
    summary: 'import 的几种写法、`__name__` 的作用、包结构、pip 与 venv。',
    blocks: [
      { type: 'p', text: '一个 `.py` 文件就是一个**模块**；一个带 `__init__.py` 的目录是一个**包**。当你开始写第二个文件时，就需要理解导入机制。' },
      { type: 'code', lang: 'python', name: 'imports.py', code: code`
import math                      # 导入整个模块，用 math.sqrt 访问
from math import sqrt, pi        # 导入指定成员，可直接用
import numpy as np               # 起别名（第三方库常见约定）
from pathlib import Path

print(math.sqrt(16))   # 4.0
print(sqrt(25))        # 5.0
print(pi)              # 3.141592653589793

# 不推荐 from math import *：污染命名空间，看不出名字从哪来
` },
      { type: 'h2', text: '模块与脚本的双重身份' },
      { type: 'code', lang: 'python', name: 'utils.py', code: code`
def clean(text: str) -> str:
    return text.strip().lower()

def _internal():        # 下划线开头表示内部函数
    return 42

if __name__ == "__main__":
    # 只有直接运行 python utils.py 时才执行
    # 被别的文件 import 时不会执行
    print(clean("  Hello World  "))
` },
      { type: 'p', text: '`__name__` 在直接运行时等于 `"__main__"`，被导入时等于模块名。这个惯用法让同一个文件既能当库用，也能当脚本跑。' },

      { type: 'h2', text: '包的结构' },
      { type: 'code', lang: 'bash', name: '项目结构', code: code`
myapp/
├── main.py
├── requirements.txt
└── myapp/
    ├── __init__.py        # 标记这是一个包，可留空
    ├── utils.py
    └── models/
        ├── __init__.py
        └── user.py
` },
      { type: 'code', lang: 'python', name: 'main.py', code: code`
# 绝对导入，最清晰
from myapp.utils import clean
from myapp.models.user import User

# 相对导入只能在包内部用
# from .utils import clean
# from ..models.user import User

if __name__ == "__main__":
    print(clean("  ABC "))
` },

      { type: 'h2', text: '虚拟环境与依赖管理' },
      { type: 'code', lang: 'bash', name: 'terminal', code: code`
# 1. 建一个隔离环境（每个项目一个）
python3 -m venv .venv

# 2. 激活
source .venv/bin/activate        # macOS / Linux
.venv\Scripts\activate           # Windows PowerShell

# 3. 装依赖并记录
pip install requests
pip freeze > requirements.txt

# 4. 别人拿到项目后一键还原
pip install -r requirements.txt

# 5. 退出
deactivate
` },
      { type: 'note', kind: 'warn', title: '为什么必须用虚拟环境', text: '不同项目依赖的库版本经常冲突。全局装会把系统 Python 搞乱，甚至影响系统工具。养成"每个项目一个 .venv"的习惯。' },
      { type: 'table', head: ['命令', '用途'], rows: [
        ['`pip list`', '看已装了什么'],
        ['`pip install -U 包名`', '升级到最新'],
        ['`pip uninstall 包名`', '卸载'],
        ['`pip show 包名`', '看版本与安装位置'],
        ['`pip download`', '只下载不安装，便于离线部署']
      ] },

      { type: 'quiz', questions: [
        { q: '`if __name__ == "__main__":` 的作用是？', options: ['定义主函数', '仅文件被直接运行时执行该块', '导入时必须执行', '声明入口类'], answer: 1, explain: '被 import 时 __name__ 是模块名，条件不成立，块内代码不执行。' },
        { q: '虚拟环境的主要目的是？', options: ['加速运行', '隔离项目依赖版本', '让代码变短', '替代 pip'], answer: 1, explain: '每个项目独立一套依赖，互不污染。' },
        { q: '下列哪种导入方式最不推荐？', options: ['import math', 'from math import sqrt', 'from math import *', 'import numpy as np'], answer: 2, explain: '星号导入会污染命名空间，读代码时无法追溯名字来源。' }
      ] }
    ]
  }
];
