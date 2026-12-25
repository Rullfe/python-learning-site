const code = String.raw;
export default [
  {
    id: 'hello',
    part: '入门基础',
    tag: '起步',
    title: '认识 Python 与第一个程序',
    minutes: 12,
    goal: '装好环境并跑通 Hello World',
    summary: 'Python 是什么、怎么安装、怎么运行代码，以及缩进为什么这么重要。',
    blocks: [
      { type: 'p', text: 'Python 是一门**解释型、动态类型**的通用编程语言。它的设计哲学写在 `import this` 里：可读性优先、一件事只有一种显然的做法。这也是它成为数据分析、人工智能、自动化脚本首选语言的重要原因。' },
      { type: 'h2', text: 'Python 适合做什么' },
      { type: 'list', items: [
        '**自动化脚本**：批量改文件名、整理表格、定时抓数据。',
        '**数据分析**：pandas、numpy 处理百万行数据，比 Excel 稳。',
        '**Web 后端**：Django、FastAPI 写接口和后台。',
        '**AI / 机器学习**：PyTorch、scikit-learn 的主语言。',
        '**教学与原型**：语法干净，能在几分钟内验证一个想法。'
      ] },
      { type: 'note', kind: 'warn', title: '关于版本', text: '所有现代项目都用 Python 3。如果你在命令行敲 `python` 出现 2.7，说明系统自带的是旧版本，请改用 `python3`，或安装 3.10 以上版本。' },

      { type: 'h2', text: '安装与验证' },
      { type: 'p', text: '到 python.org 下载安装包，Windows 安装时**务必勾选 Add Python to PATH**。装完后打开终端验证：' },
      { type: 'code', lang: 'bash', name: 'terminal', code: code`
$ python3 --version
Python 3.12.4

$ which python3          # Windows 用 where python
/usr/local/bin/python3
` },
      { type: 'p', text: '装好之后有两个入口：**交互式解释器**（敲一行执行一行，适合试语法）和**脚本文件**（`.py`，适合写程序）。' },
      { type: 'code', lang: 'bash', name: '交互式 REPL', code: code`
$ python3
>>> 1 + 2
3
>>> "py" * 3
'pypypy'
>>> exit()          # 或者按 Ctrl+D / Ctrl+Z 回车
` },

      { type: 'h2', text: '第一个程序：hello.py' },
      { type: 'code', lang: 'python', name: 'hello.py', code: code`
# 第一个 Python 程序
# 井号开头是注释，解释器会忽略这一行

name = input("你叫什么名字？")          # 读取用户输入（返回字符串）
print(f"你好，{name}！欢迎学习 Python。")   # f-string 把变量塞进字符串
print("程序运行结束。")
` },
      { type: 'p', text: '保存后在该目录执行 `python3 hello.py`。`print` 默认在末尾加换行，可以用 `end` 参数改掉：' },
      { type: 'code', lang: 'python', name: 'print 参数', code: code`
print("A", end="")
print("B")                  # 输出 AB 在同一行
print("x", "y", sep="-")    # 输出 x-y
print()                     # 只输出一个空行
` },

      { type: 'h2', text: '注释与缩进' },
      { type: 'p', text: 'Python 用**缩进**表示代码块，不用大括号。同一层级的代码必须缩进一致，官方约定是 **4 个空格**（不要混用 Tab，否则报 `TabError`）。' },
      { type: 'code', lang: 'python', name: '缩进决定层级', code: code`
score = 82

if score >= 60:
    print("及格")        # 缩进 4 空格：属于 if 内部
    print("继续加油")
print("无论是否及格都会执行")   # 顶格：不属于 if

# 这一行缩进错了，会直接报错
# IndentationError: unexpected indent
` },
      { type: 'note', kind: 'tip', title: '编辑器建议', text: 'VS Code 装 Python 扩展，开启 `Format On Save`；PEP 8 规定一行不超过 79 字符，视觉上不至于要横向滚动。' },

      { type: 'h2', text: '三种常见的运行方式' },
      { type: 'table', head: ['方式', '命令', '适合场景'], rows: [
        ['交互式', '`python3`', '验证一行表达式、查类型'],
        ['直接运行脚本', '`python3 hello.py`', '学习期最常用'],
        ['模块方式', '`python3 -m http.server 8000`', '运行标准库或包里的模块']
      ] },

      { type: 'h2', text: '第一天最容易踩的 3 个坑' },
      { type: 'list', ordered: true, items: [
        '**中文标点**：`print（"hi"）` 里的全角括号会报 `SyntaxError`，写代码时切回英文输入法。',
        '**找不到文件**：`No such file or directory` 通常是终端的工作目录不在文件所在位置，先 `cd` 过去。',
        '**python 命令不存在**：Windows 上重装时勾选 PATH，或改用 `py hello.py`。'
      ] },

      { type: 'quiz', questions: [
        { q: '下面哪一行会导致语法错误？', options: ['print("hi")', 'if True:\n    print(1)', 'print（"hi"）', 'x = 1  # ok'], answer: 2, explain: '第三个用了中文全角括号`（）`，Python 只认英文半角括号。' },
        { q: 'Python 靠什么划分代码块？', options: ['大括号 {}', '缩进', 'begin/end 关键字', '分号'], answer: 1, explain: '缩进就是语法的一部分，同一块代码缩进必须一致（约定 4 空格）。' },
        { q: '`input()` 返回的数据类型是？', options: ['int', 'str', 'float', '取决于输入内容'], answer: 1, explain: '永远返回字符串，需要数字要自己 `int()` 转换。' }
      ] }
    ]
  },
  {
    id: 'variables',
    part: '入门基础',
    tag: '基础',
    title: '变量、数据类型与输入输出',
    minutes: 14,
    goal: '理解动态类型与类型转换',
    summary: '变量不用声明类型，但类型依然决定行为；掌握 int/float/str/bool/None 与 f-string。',
    blocks: [
      { type: 'p', text: 'Python 的变量更像**贴在对象上的名字**：赋值时创建对象，变量指向它。所以变量本身没有类型，对象才有类型。' },
      { type: 'code', lang: 'python', name: 'types.py', code: code`
age = 18                  # int
price = 19.9              # float
city = "新乡"             # str
is_ok = True              # bool（注意大写 T）
nothing = None            # 空值，表示"没有"

print(type(age), type(price), type(city))   # <class 'int'> ...

# 动态类型：同一个名字可以指向不同类型的对象
x = 1
x = "现在是字符串了"      # 合法，但会让代码难读，尽量避免
` },
      { type: 'h2', text: '命名规范' },
      { type: 'table', head: ['写法', '示例', '说明'], rows: [
        ['变量/函数', '`user_name`', '全小写下划线分隔（snake_case）'],
        ['常量', '`MAX_RETRY = 3`', '全大写，只是约定，Python 不强制'],
        ['类名', '`OrderItem`', '大驼峰（PascalCase）'],
        ['私有属性', '`_cache`', '单下划线开头，表示内部使用']
      ] },
      { type: 'note', kind: 'warn', title: '不要覆盖内置名', text: '写 `list = [1, 2]` 之后，`list()` 就用不了了。`id`、`str`、`sum`、`input` 都属于要绕开的词。' },

      { type: 'h2', text: '数值运算' },
      { type: 'code', lang: 'python', name: 'math.py', code: code`
print(7 / 2)      # 3.5   真除法，永远返回 float
print(7 // 2)     # 3     向下取整
print(7 % 2)      # 1     取余
print(2 ** 10)    # 1024  幂运算
print(-7 // 2)    # -4    注意：向下取整，不是向零取整

# 浮点数比较不要用 ==
print(0.1 + 0.2)              # 0.30000000000000004
print(abs(0.1 + 0.2 - 0.3) < 1e-9)   # True，用误差范围判断
` },
      { type: 'note', kind: 'danger', title: '精度陷阱', text: '涉及金额时用 `decimal.Decimal` 或整数分，别用 float 累加。`round(0.1+0.2, 2)` 能盖住一部分问题，但它是治标。' },

      { type: 'h2', text: '类型转换' },
      { type: 'code', lang: 'python', name: 'cast.py', code: code`
print(int("42"))       # 42
print(int("42.9"))     # 报错！int() 不能直接转带小数点的字符串
print(int(float("42.9")))   # 42，先转 float 再转 int
print(float("3.14"))   # 3.14
print(str(100) + "1")  # "1001"（字符串拼接，不是加法）
print(bool(""))        # False   空字符串是假
print(bool("0"))       # True    非空字符串都是真！
print(bool(0), bool(0.0), bool([]), bool(None))   # 全是 False
` },
      { type: 'p', text: '**真值规则**：`0`、`0.0`、`""`、`[]`、`{}`、`set()`、`None`、`False` 为假，其它为真。这条规则让 `if items:` 成为判断"非空"的惯用法。' },

      { type: 'h2', text: 'input 与输出' },
      { type: 'code', lang: 'python', name: 'io.py', code: code`
# 一次输入多个值
a, b = input("输入两个整数，空格分隔：").split()
print(int(a) + int(b))

# f-string：最推荐的格式化方式
price = 19.9
qty = 3
print(f"单价 {price:.2f} 元，共 {qty} 件，合计 {price * qty:.2f} 元")
print(f"{'名称':<8}{'价格':>8}")        # 左对齐/右对齐
print(f"{0.256:.1%}")                   # 25.6%
print(f"{1234567:,}")                   # 1,234,567
` },
      { type: 'table', head: ['格式化', '结果', '含义'], rows: [
        ['`f"{x:.2f}"`', '3.14', '保留 2 位小数'],
        ['`f"{x:>6}"`', '   3.1', '右对齐宽度 6'],
        ['`f"{x:06.1f}"`', '0003.1', '补零'],
        ['`f"{x:+.1f}"`', '+3.1', '强制显示符号']
      ] },

      { type: 'quiz', questions: [
        { q: '`print(7 // 2, 7 % 2, 7 / 2)` 的结果是？', options: ['3 1 3.5', '3.5 1 3', '3 1 3', '4 1 3.5'], answer: 0, explain: '`//` 地板除得 3，`%` 得余数 1，`/` 永远返回 float 3.5。' },
        { q: '`bool("False")` 的值是？', options: ['True', 'False', '报错', 'None'], answer: 0, explain: '非空字符串都是真。要判断字符串内容得写 `s == "False"`。' },
        { q: '想保留两位小数输出价格，正确的是？', options: ['print(f"{p:.2f}")', 'print(f"{p:2f}")', 'print(round(p))', 'print(p%2)'], answer: 0, explain: '`.2f` 才是保留两位小数的格式说明符。' }
      ] }
    ]
  },
  {
    id: 'strings',
    part: '入门基础',
    tag: '基础',
    title: '字符串：切片与常用方法',
    minutes: 16,
    goal: '熟练处理文本，不再手写循环拼接',
    summary: '索引切片、strip/split/join/replace、多行字符串与转义，覆盖 90% 的文本处理场景。',
    blocks: [
      { type: 'p', text: '字符串是**不可变序列**：所有"修改"方法都会返回新字符串，原字符串不变。这一点决定了你必须用返回值接住结果。' },
      { type: 'code', lang: 'python', name: 'immutable.py', code: code`
s = "hello"
s.upper()
print(s)            # hello —— 没接住返回值，等于没改
s = s.upper()
print(s)            # HELLO

# 引号三种写法
a = '单引号'
b = "双引号"
c = """三引号可以
跨多行，
也能当长注释用。"""
` },
      { type: 'h2', text: '索引与切片' },
      { type: 'code', lang: 'python', name: 'slice.py', code: code`
s = "Python学习"
print(s[0], s[-1])      # P 习    负号从末尾数
print(s[0:6])           # Python  [start:stop) 左闭右开
print(s[:6], s[6:])     # Python 学习
print(s[::2])           # Pto学    步长 2
print(s[::-1])          # 习学nohtyP  反转字符串

print(len(s))           # 8
print("Py" in s)        # True
` },
      { type: 'note', kind: 'warn', title: '切片不会越界', text: '`s[0:100]` 只会返回到末尾，不报错；但 `s[100]` 单点索引会抛 `IndexError`。' },

      { type: 'h2', text: '最常用的 8 个方法' },
      { type: 'code', lang: 'python', name: 'methods.py', code: code`
raw = "  Alice,Bob,  Carol  "

print(raw.strip())                 # 去掉首尾空白（用户输入必用）
print(raw.strip().split(","))      # ['Alice', 'Bob', '  Carol  ']
print([x.strip() for x in raw.split(",")])   # 逐个清理

print("a-b-c".replace("-", "_"))   # a_b_c
print("hello".startswith("he"))    # True
print("hello".find("l"))           # 2，找不到返回 -1
print("hello".count("l"))          # 2
print("abc".upper(), "ABC".lower())

# join 是拼接的高效写法
words = ["2026", "12", "25"]
print("-".join(words))             # 2026-12-25
print("  ".join("abc"))            # a  b  c
` },
      { type: 'table', head: ['方法', '作用', '备注'], rows: [
        ['`strip()`', '去首尾空白', '常用 `lstrip` / `rstrip`'],
        ['`split(sep)`', '按分隔符切分', '不传参按任意空白切'],
        ['`join(iter)`', '用当前串连接', '比循环 `+=` 快得多'],
        ['`replace(a, b)`', '替换全部', '支持第三个参数限制次数'],
        ['`zfill(n)`', '左侧补 0', '`"7".zfill(3)` → `007`'],
        ['`isinstance`', '判断类型', '`isinstance(x, str)`']
      ] },
      { type: 'note', kind: 'tip', title: '性能提示', text: '循环里 `s += line` 会不断创建新字符串，长度到几万行时明显变慢。改成先 `append` 到列表，最后 `"".join(parts)`。' },

      { type: 'h2', text: '转义与原始字符串' },
      { type: 'code', lang: 'python', name: 'escape.py', code: code`
print("第一行\n第二行")      # \n 换行
print("制表\t分隔")          # \t 制表符
print("引号\"在里面")        # \" 转义引号
print("反斜杠\\")            # \\ 一个字面反斜杠

# Windows 路径用原始字符串，避免 \n \t 被当成转义
path = r"C:\new\test\data.csv"
print(path)

# 多行文本 + 去缩进
text = """
    第一行
    第二行
""".strip()
print(text)
` },

      { type: 'h2', text: '字符串与列表互转' },
      { type: 'code', lang: 'python', name: 'convert.py', code: code`
s = "apple,banana,cherry"
items = s.split(",")          # 字符串 → 列表
print(items[1])               # banana
print("|".join(items))        # 列表 → 字符串

# 逐字符处理
print("".join(ch.upper() for ch in "abc"))   # ABC
print(list("abc"))                            # ['a', 'b', 'c']
` },

      { type: 'quiz', questions: [
        { q: '`"Python"[1:4]` 的结果是？', options: ['Pyt', 'yth', 'ytho', 'tho'], answer: 1, explain: '左闭右开：索引 1、2、3 → yth。' },
        { q: '想让用户输入首尾空格不影响判断，应该？', options: ['用 replace(" ", "")', '用 strip()', '用 lower()', '用 len()'], answer: 1, explain: '`strip()` 去掉首尾空白，中间的空格保留。' },
        { q: '拼接 1 万个字符串最快的做法？', options: ['循环里 s += x', '用 "+".join(list)', '用 str(x) 相加', '用 print 重定向'], answer: 1, explain: 'join 一次分配好内存，避免反复创建中间字符串。' }
      ] }
    ]
  },
  {
    id: 'list-tuple',
    part: '入门基础',
    tag: '数据结构',
    title: '列表与元组',
    minutes: 15,
    goal: '掌握最常用的有序容器',
    summary: '增删改查、排序、切片、引用陷阱与解包，列表是你写得最多的结构。',
    blocks: [
      { type: 'p', text: '列表（list）是**可变、有序**的容器，可以混合放不同类型；元组（tuple）**不可变**，适合表示"一条固定记录"。' },
      { type: 'code', lang: 'python', name: 'list_basic.py', code: code`
nums = [3, 1, 4, 1, 5]
mixed = [1, "two", 3.0, True, None]   # 合法但少用
empty = []
nested = [[1, 2], [3, 4]]             # 二维列表

print(nums[0], nums[-1])   # 3 5
print(nums[1:3])           # [1, 4]
print(len(nums), 4 in nums)   # 5 True
` },
      { type: 'h2', text: '增删改查' },
      { type: 'code', lang: 'python', name: 'list_ops.py', code: code`
fruits = ["apple", "banana"]

fruits.append("cherry")        # 末尾加一个
fruits.insert(0, "avocado")    # 指定位置插入
fruits.extend(["date", "fig"]) # 批量追加（注意：不是 append 列表）

fruits.remove("banana")        # 按值删除，不存在会报 ValueError
last = fruits.pop()            # 弹出末尾
first = fruits.pop(0)          # 弹出指定位置

fruits[0] = "APRICOT"          # 原地修改
print(fruits.index("cherry"))  # 查位置
print(fruits.count("fig"))     # 计数
` },
      { type: 'table', head: ['操作', '方法', '注意'], rows: [
        ['追加', '`append(x)`', '整体作为一个元素'],
        ['批量追加', '`extend(iter)`', '逐个加入'],
        ['删除值', '`remove(x)`', '值不存在抛异常'],
        ['按索引删', '`del lst[i]` / `pop(i)`', '`pop` 会返回值'],
        ['清空', '`lst.clear()`', '原地清空']
      ] },

      { type: 'h2', text: '排序' },
      { type: 'code', lang: 'python', name: 'sort.py', code: code`
nums = [3, 1, 4, 1, 5]
print(sorted(nums))            # 返回新列表 [1, 1, 3, 4, 5]
print(nums)                    # 原列表没变
nums.sort(reverse=True)        # 原地排序，返回 None
print(nums)                    # [5, 4, 3, 1, 1]

# 按自定义规则排序
people = [("Alice", 30), ("Bob", 25), ("Carol", 35)]
people.sort(key=lambda p: p[1])          # 按年龄
print(people)

words = ["banana", "kiwi", "apple"]
words.sort(key=len)                      # 按长度
print(words)
` },
      { type: 'note', kind: 'danger', title: 'sort() 返回 None', text: '`nums = nums.sort()` 会把 nums 变成 None。`sort()` 是原地操作，`sorted()` 才返回新列表。' },

      { type: 'h2', text: '复制陷阱：引用 vs 副本' },
      { type: 'code', lang: 'python', name: 'copy.py', code: code`
a = [1, 2, 3]
b = a          # 同一个列表，两个名字
b.append(4)
print(a)       # [1, 2, 3, 4]  a 也变了！

c = a.copy()   # 浅拷贝，或 a[:] / list(a)
c.append(5)
print(a)       # 还是 [1, 2, 3, 4]

# 嵌套列表要深拷贝
import copy
d = copy.deepcopy(a)
` },
      { type: 'p', text: '理解这一点就理解了 Python 的赋值：**`=` 只是给对象再起一个名字**，不复制数据。' },

      { type: 'h2', text: '元组与解包' },
      { type: 'code', lang: 'python', name: 'tuple.py', code: code`
point = (3, 5)
x, y = point                     # 解包
print(x, y)
print(point[0])                  # 只能读，不能改

# 交换变量
a, b = 1, 2
a, b = b, a
print(a, b)                      # 2 1

# 函数返回多个值，本质是返回元组
def min_max(nums):
    return min(nums), max(nums)

lo, hi = min_max([4, 2, 9])
print(lo, hi)

# 星号收集剩余
first, *rest = [1, 2, 3, 4]
print(first, rest)               # 1 [2, 3, 4]
` },
      { type: 'note', kind: 'tip', title: '什么时候用元组', text: '数据固定不变（坐标、RGB、函数返回多值）、想作为字典的键、想向读代码的人强调"这是只读记录"。' },

      { type: 'quiz', questions: [
        { q: '`lst = [1,2,3]; lst2 = lst; lst2.append(4)` 后 `len(lst)` 是？', options: ['3', '4', '报错', 'None'], answer: 1, explain: '两个名字指向同一个列表，长度都变成 4。' },
        { q: '`sorted([3,1,2])` 的返回值是？', options: ['None', '原列表被改', '[1,2,3] 新列表', 'True'], answer: 2, explain: 'sorted 返回新列表，原列表不变。' },
        { q: '下面哪个是不可变的？', options: ['list', 'dict', 'tuple', 'set'], answer: 2, explain: 'tuple 创建后元素不能增删改。' }
      ] }
    ]
  }
];
