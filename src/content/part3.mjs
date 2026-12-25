const code = String.raw;
export default [
  {
    id: 'classes',
    part: '工程实践',
    tag: '面向对象',
    title: '类与对象',
    minutes: 20,
    goal: '用类封装数据和行为',
    summary: 'class、__init__、self、继承与多态、魔术方法、@property 与 dataclass。',
    blocks: [
      { type: 'p', text: '类把**数据**和**操作数据的函数**绑在一起。当一组字典反复带着同样的字段、同样的处理逻辑时，就是该写类的时候了。' },
      { type: 'code', lang: 'python', name: 'class.py', code: code`
class Account:
    """一个银行账户。"""

    bank = "示例银行"          # 类属性：所有实例共享

    def __init__(self, owner: str, balance: float = 0.0):
        self.owner = owner      # 实例属性
        self.balance = balance

    def deposit(self, amount: float) -> None:
        if amount <= 0:
            raise ValueError("存款金额必须为正")
        self.balance += amount

    def withdraw(self, amount: float) -> None:
        if amount > self.balance:
            raise ValueError(f"余额不足，当前 {self.balance}")
        self.balance -= amount

    def __str__(self) -> str:
        return f"<Account {self.owner}: {self.balance:.2f}>"

a = Account("小明", 100)
a.deposit(50)
a.withdraw(30)
print(a)                     # <Account 小明: 120.00>
print(a.bank, Account.bank)  # 示例银行 示例银行
` },
      { type: 'note', kind: 'tip', title: 'self 是什么', text: '`self` 就是"当前这个实例"的引用。`a.deposit(10)` 实际调用的是 `Account.deposit(a, 10)`。方法第一个参数必须显式写 `self`，Python 不会自动注入。' },

      { type: 'h2', text: '类属性 vs 实例属性' },
      { type: 'code', lang: 'python', name: 'attrs.py', code: code`
class Counter:
    total = 0                 # 类属性，被所有实例共享

    def __init__(self):
        self.count = 0        # 每个实例各有一份

    def hit(self):
        self.count += 1
        Counter.total += 1    # 改类属性要通过类名

c1, c2 = Counter(), Counter()
c1.hit(); c1.hit(); c2.hit()
print(c1.count, c2.count, Counter.total)   # 2 1 3

# 坑：可变类属性会被所有实例共享
class Bad:
    items = []                # 千万别这么写
b1, b2 = Bad(), Bad()
b1.items.append(1)
print(b2.items)               # [1]  b2 也"中招"了
` },

      { type: 'h2', text: '继承与多态' },
      { type: 'code', lang: 'python', name: 'inherit.py', code: code`
class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self) -> str:
        raise NotImplementedError   # 子类必须实现

    def __str__(self):
        return f"{self.__class__.__name__}({self.name})"


class Dog(Animal):
    def speak(self) -> str:
        return "汪汪"

    def fetch(self):
        return f"{self.name} 去捡球了"


class Cat(Animal):
    def speak(self) -> str:
        return "喵"

    def __str__(self):              # 覆写父类方法
        return super().__str__() + " 🐱"


for pet in (Dog("旺财"), Cat("咪咪")):
    print(pet, pet.speak())         # 同一行代码，不同行为 = 多态
` },
      { type: 'note', kind: 'warn', title: '组合优先于继承', text: '能用"有一个（has-a）"描述的关系就用组合（成员变量），只有真正"是一种（is-a）"才用继承。继承层级超过两层通常说明设计该调整了。' },

      { type: 'h2', text: '常用魔术方法' },
      { type: 'table', head: ['方法', '触发时机', '常见用途'], rows: [
        ['`__init__`', '创建实例', '初始化属性'],
        ['`__str__`', '`print(obj)`、`str(obj)`', '给人看的描述'],
        ['`__repr__`', '交互式回显、调试', '准确重建对象的表示'],
        ['`__len__`', '`len(obj)`', '返回长度'],
        ['`__eq__`', '`obj1 == obj2`', '自定义相等规则'],
        ['`__iter__`', '`for x in obj`', '让对象可迭代']
      ] },
      { type: 'code', lang: 'python', name: 'magic.py', code: code`
class Playlist:
    def __init__(self, songs):
        self.songs = list(songs)

    def __len__(self):
        return len(self.songs)

    def __iter__(self):
        return iter(self.songs)

    def __getitem__(self, i):
        return self.songs[i]

    def __eq__(self, other):
        return isinstance(other, Playlist) and self.songs == other.songs

    def __repr__(self):
        return f"Playlist({self.songs!r})"

p = Playlist(["A", "B"])
print(len(p))          # 2
print(p[1])            # B
print(list(p))         # ['A', 'B']
print(p == Playlist(["A", "B"]))   # True
` },

      { type: 'h2', text: '@property 与 @dataclass' },
      { type: 'code', lang: 'python', name: 'property_dc.py', code: code`
class Temperature:
    def __init__(self, celsius: float):
        self._c = celsius

    @property
    def celsius(self) -> float:       # 像读属性一样调用方法
        return self._c

    @celsius.setter
    def celsius(self, v: float):
        if v < -273.15:
            raise ValueError("低于绝对零度")
        self._c = v

    @property
    def fahrenheit(self) -> float:
        return self._c * 9 / 5 + 32

t = Temperature(25)
print(t.fahrenheit)      # 77.0
t.celsius = 30           # 走 setter 校验
print(t.fahrenheit)      # 86.0

# dataclass：自动生成 __init__ / __repr__ / __eq__
from dataclasses import dataclass, field

@dataclass
class Point:
    x: float
    y: float
    tags: list[str] = field(default_factory=list)   # 可变默认值要这么写

print(Point(1, 2))       # Point(x=1, y=2, tags=[])
` },

      { type: 'quiz', questions: [
        { q: '`self` 的作用是？', options: ['指向类本身', '指向当前实例', '相当于 Java 的 this 关键字，可省略', '必须声明为全局'], answer: 1, explain: 'self 是实例引用，且必须显式写在方法参数第一位。' },
        { q: '`__str__` 什么时候被调用？', options: ['print(obj) 时', 'obj == other 时', 'len(obj) 时', '创建实例时'], answer: 0, explain: '__str__ 决定 print 的可读输出，__repr__ 用于调试。' },
        { q: '想让对象支持 `for x in obj`，应实现？', options: ['__len__', '__iter__', '__getitem__ 即可', '__call__'], answer: 1, explain: '__iter__ 返回迭代器；实现 __getitem__ 也能被 for 兜底使用，但规范做法是 __iter__。' }
      ] }
    ]
  },
  {
    id: 'files-json',
    part: '工程实践',
    tag: '实战',
    title: '文件读写与 JSON',
    minutes: 16,
    goal: '把数据存下来、读回来',
    summary: 'with open、文本与编码、pathlib、csv、json 序列化与反序列化。',
    blocks: [
      { type: 'p', text: '程序一退出，内存里的变量就没了。要把结果留住，就得写文件。Python 的 `open` 配合 `with` 是最基本也最安全的写法。' },
      { type: 'code', lang: 'python', name: 'read_write.py', code: code`
# 写：'w' 覆盖，'a' 追加
with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n")
    f.write("第二行\n")

# 读：整读
with open("notes.txt", "r", encoding="utf-8") as f:
    text = f.read()
print(text)

# 读：按行（大文件必须这样）
with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())      # 每行自带 \n，strip 掉
` },
      { type: 'note', kind: 'warn', title: '永远写 encoding="utf-8"', text: 'Windows 默认编码是 GBK，不指定编码读中文文件会 `UnicodeDecodeError`。这是跨平台最常见的一类 bug。' },
      { type: 'table', head: ['模式', '含义', '文件不存在', '是否清空'], rows: [
        ['`r`', '只读', '报错', '—'],
        ['`w`', '只写', '创建', '**清空**'],
        ['`a`', '追加', '创建', '保留'],
        ['`r+`', '读写', '报错', '保留'],
        ['`rb` / `wb`', '二进制', '视模式', '—']
      ] },

      { type: 'h2', text: 'pathlib：更现代的路径操作' },
      { type: 'code', lang: 'python', name: 'paths.py', code: code`
from pathlib import Path

base = Path("data")
base.mkdir(exist_ok=True)           # 已存在不报错
p = base / "log.txt"                # 用 / 拼路径，跨平台安全

p.write_text("hello", encoding="utf-8")
print(p.read_text(encoding="utf-8"))
print(p.exists(), p.suffix, p.stem, p.parent)

# 遍历目录下的所有 csv
for f in base.glob("*.csv"):
    print(f.name, f.stat().st_size, "字节")
` },

      { type: 'h2', text: 'JSON：与其它系统交换数据' },
      { type: 'code', lang: 'python', name: 'json_demo.py', code: code`
import json

data = {
    "name": "小明",
    "age": 20,
    "tags": ["python", "sql"],
    "active": True,
    "score": None,
}

# 对象 → 字符串
s = json.dumps(data, ensure_ascii=False, indent=2)
print(s)

# 字符串 → 对象
obj = json.loads(s)
print(obj["tags"][0])

# 直接读写文件
with open("user.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

with open("user.json", "r", encoding="utf-8") as f:
    loaded = json.load(f)
print(loaded == data)     # True
` },
      { type: 'note', kind: 'danger', title: 'JSON 不支持的类型', text: '`set`、`datetime`、自定义类实例都不能直接序列化。日期用 `.isoformat()` 转字符串，对象写 `default=str` 或自定义 `default=` 函数。' },
      { type: 'code', lang: 'python', name: 'json_custom.py', code: code`
import json
from datetime import datetime, date

def to_json(obj):
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    if isinstance(obj, set):
        return sorted(obj)
    raise TypeError(f"无法序列化 {type(obj)}")

payload = {"when": datetime(2026, 12, 25, 9, 30), "tags": {"b", "a"}}
print(json.dumps(payload, default=to_json, ensure_ascii=False))
` },

      { type: 'h2', text: 'CSV 与表格数据' },
      { type: 'code', lang: 'python', name: 'csv_demo.py', code: code`
import csv

rows = [["姓名", "分数"], ["小明", 92], ["小红", 88]]

with open("scores.csv", "w", newline="", encoding="utf-8") as f:
    csv.writer(f).writerows(rows)

with open("scores.csv", newline="", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        print(row["姓名"], row["分数"])

# 真正大量数据处理请用 pandas
# import pandas as pd
# df = pd.read_csv("scores.csv")
# print(df["分数"].mean())
` },
      { type: 'note', kind: 'tip', title: 'newline="" 的意义', text: 'Windows 上不加 `newline=""`，csv 写出会出现空行。这是 csv 模块的固定要求，记住即可。' },

      { type: 'quiz', questions: [
        { q: '用 `open(..., "w")` 打开一个已有文件会怎样？', options: ['追加内容', '清空原内容', '报错', '自动备份'], answer: 1, explain: '"w" 会截断文件，要保留原内容用 "a"。' },
        { q: '读中文文件出现 `UnicodeDecodeError`，最可能的原因是？', options: ['文件损坏', '没指定 encoding="utf-8"', '文件太大', '权限不足'], answer: 1, explain: '默认编码随系统变化，显式指定 utf-8 可解决绝大多数乱码问题。' },
        { q: '`json.dumps(obj, ensure_ascii=False)` 的作用？', options: ['压缩体积', '中文原样输出而非 \\uXXXX', '排序键', '忽略错误'], answer: 1, explain: '默认会把非 ASCII 转义成 unicode 码点，关掉更易读。' }
      ] }
    ]
  },
  {
    id: 'errors',
    part: '工程实践',
    tag: '健壮性',
    title: '异常处理与调试',
    minutes: 15,
    goal: '让程序出错时不崩、好排查',
    summary: 'try/except/else/finally、raise 与自定义异常、logging 与断点调试。',
    blocks: [
      { type: 'p', text: '异常不是"错误代码"，而是**正常控制流的一部分**。读文件可能失败、网络可能超时，这些都必须被处理，而不是让程序直接崩掉。' },
      { type: 'code', lang: 'python', name: 'try.py', code: code`
try:
    n = int(input("输入一个整数："))
    print(100 / n)
except ValueError:
    print("这不是一个合法整数")
except ZeroDivisionError:
    print("不能除以 0")
except Exception as e:                 # 兜底，通常要记日志
    print("未知错误：", e)
else:
    print("没有异常时执行")
finally:
    print("无论如何都会执行（清理资源）")
` },
      { type: 'note', kind: 'danger', title: '不要写裸 except', text: '`except:` 会连 `KeyboardInterrupt`、`SystemExit` 一起吃下去，Ctrl+C 都停不下来。至少写 `except Exception as e`，并记录具体异常类型。' },

      { type: 'h2', text: '主动抛异常与自定义异常' },
      { type: 'code', lang: 'python', name: 'raise.py', code: code`
class InsufficientBalance(Exception):
    """余额不足。"""
    def __init__(self, balance, amount):
        self.balance = balance
        self.amount = amount
        super().__init__(f"余额 {balance} 不足以支付 {amount}")


def pay(balance, amount):
    if amount <= 0:
        raise ValueError("金额必须为正")
    if amount > balance:
        raise InsufficientBalance(balance, amount)
    return balance - amount


try:
    pay(100, 300)
except InsufficientBalance as e:
    print("支付失败：", e)
    print("差额：", e.amount - e.balance)
` },
      { type: 'p', text: '自定义异常的好处：调用方可以**精确捕获**这一类问题，而不是靠字符串匹配错误信息。' },

      { type: 'h2', text: '常见异常速查' },
      { type: 'table', head: ['异常', '典型原因', '排查方向'], rows: [
        ['`SyntaxError`', '语法写错', '看报错行号的上一行'],
        ['`NameError`', '变量没定义/拼错', '检查拼写与作用域'],
        ['`TypeError`', '类型不匹配', '确认参数类型'],
        ['`IndexError`', '列表越界', '检查长度与索引'],
        ['`KeyError`', '字典键不存在', '改用 `get`'],
        ['`AttributeError`', '对象没有该属性', '`None` 调方法最常见'],
        ['`FileNotFoundError`', '路径不对', '打印 `Path.cwd()`']
      ] },

      { type: 'h2', text: '日志比 print 更好用' },
      { type: 'code', lang: 'python', name: 'logging_demo.py', code: code`
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
log = logging.getLogger("app")

log.debug("调试细节，生产环境默认不输出")
log.info("服务启动，端口 %s", 8000)
log.warning("配置缺失，使用默认值")
try:
    1 / 0
except ZeroDivisionError:
    log.exception("计算出错")     # 自动带上完整 traceback
` },
      { type: 'note', kind: 'tip', title: '调试三板斧', text: '① `print(repr(x))` 看真实类型和内容；② `breakpoint()` 进入 pdb，用 `n` 单步、`p 变量` 查看；③ 看 traceback **最后一行**是异常类型，**往上找自己写的代码**。' },

      { type: 'h2', text: 'assert 与测试' },
      { type: 'code', lang: 'python', name: 'assert_demo.py', code: code`
def average(nums):
    assert len(nums) > 0, "列表不能为空"
    return sum(nums) / len(nums)

print(average([1, 2, 3]))

# 正式测试用 unittest / pytest
def test_average():
    assert average([2, 4]) == 3
    assert average([1]) == 1

test_average()
print("测试通过")
` },
      { type: 'note', kind: 'warn', title: 'assert 会被 -O 优化掉', text: '`python -O` 运行时 assert 全部失效，所以不要用 assert 做用户输入校验或权限检查，它只适合"内部不变量"。' },

      { type: 'quiz', questions: [
        { q: '`finally` 块什么时候执行？', options: ['只有出错时', '只有成功时', '无论如何都执行', '从不执行'], answer: 2, explain: 'finally 用于释放资源，无论是否发生异常都会执行。' },
        { q: '为什么避免写 `except:`？', options: ['性能差', '会吞掉键盘中断等系统异常', '语法不合法', '不能带变量'], answer: 1, explain: '裸 except 捕获 BaseException，会导致 Ctrl+C 失效、错误被掩盖。' },
        { q: '看 traceback 时最该先看哪里？', options: ['第一行', '最后一行异常类型和消息', '中间任意行', '文件大小'], answer: 1, explain: '最后一行是异常类型与信息，再往上找自己代码的调用位置。' }
      ] }
    ]
  },
  {
    id: 'project',
    part: '工程实践',
    tag: '项目',
    title: '实战：命令行记账本',
    minutes: 25,
    goal: '把学过的知识拼成一个能用的工具',
    summary: '用 dataclass + json + argparse 做一个可增删查统计的记账 CLI，完整可运行。',
    blocks: [
      { type: 'p', text: '这一章把前面所有知识串起来：数据模型用 `dataclass`，持久化用 `json`，命令行参数用 `argparse`，异常处理保证输入错误不崩。' },
      { type: 'h2', text: '第一步：数据模型' },
      { type: 'code', lang: 'python', name: 'ledger/models.py', code: code`
from dataclasses import dataclass, asdict, field
from datetime import date


@dataclass
class Record:
    amount: float
    category: str
    note: str = ""
    day: str = field(default_factory=lambda: date.today().isoformat())
    kind: str = "expense"          # expense 支出 / income 收入

    def to_dict(self) -> dict:
        return asdict(self)

    @classmethod
    def from_dict(cls, d: dict) -> "Record":
        return cls(**d)
` },
      { type: 'h2', text: '第二步：存储层' },
      { type: 'code', lang: 'python', name: 'ledger/store.py', code: code`
import json
from pathlib import Path
from .models import Record

DB = Path.home() / ".ledger.json"


class Store:
    def __init__(self, path: Path = DB):
        self.path = Path(path)
        self.records: list[Record] = self._load()

    def _load(self) -> list[Record]:
        if not self.path.exists():
            return []
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
            return [Record.from_dict(x) for x in raw]
        except (json.JSONDecodeError, TypeError, KeyError):
            print("数据文件损坏，已备份为 .bak")
            self.path.rename(self.path.with_suffix(".bak"))
            return []

    def save(self) -> None:
        data = [r.to_dict() for r in self.records]
        self.path.write_text(
            json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    def add(self, rec: Record) -> None:
        if rec.amount <= 0:
            raise ValueError("金额必须大于 0")
        if rec.kind not in ("expense", "income"):
            raise ValueError("kind 只能是 expense 或 income")
        self.records.append(rec)
        self.save()

    def remove(self, index: int) -> Record:
        if not 0 <= index < len(self.records):
            raise IndexError(f"序号超出范围 1..{len(self.records)}")
        rec = self.records.pop(index)
        self.save()
        return rec
` },
      { type: 'h2', text: '第三步：统计与展示' },
      { type: 'code', lang: 'python', name: 'ledger/report.py', code: code`
from collections import defaultdict


def summary(records) -> dict:
    income = sum(r.amount for r in records if r.kind == "income")
    expense = sum(r.amount for r in records if r.kind == "expense")
    by_cat = defaultdict(float)
    for r in records:
        if r.kind == "expense":
            by_cat[r.category] += r.amount
    return {
        "income": round(income, 2),
        "expense": round(expense, 2),
        "balance": round(income - expense, 2),
        "by_category": dict(sorted(by_cat.items(), key=lambda kv: -kv[1])),
    }


def render(records) -> str:
    if not records:
        return "还没有任何记录。"
    lines = [f"{'#':>3}  {'日期':<10} {'类型':<4} {'分类':<8} {'金额':>10}  备注"]
    lines.append("-" * 56)
    for i, r in enumerate(records, 1):
        kind = "收入" if r.kind == "income" else "支出"
        lines.append(
            f"{i:>3}  {r.day:<10} {kind:<4} {r.category:<8} {r.amount:>10.2f}  {r.note}"
        )
    s = summary(records)
    lines += [
        "-" * 56,
        f"收入 {s['income']:.2f}  支出 {s['expense']:.2f}  结余 {s['balance']:.2f}",
    ]
    for cat, amt in s["by_category"].items():
        lines.append(f"  {cat}: {amt:.2f}")
    return "\n".join(lines)
` },
      { type: 'h2', text: '第四步：命令行入口' },
      { type: 'code', lang: 'python', name: 'ledger/main.py', code: code`
import argparse
import sys
from .models import Record
from .store import Store
from .report import render


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="ledger", description="命令行记账本")
    sub = p.add_subparsers(dest="cmd", required=True)

    a = sub.add_parser("add", help="记一笔")
    a.add_argument("amount", type=float)
    a.add_argument("category")
    a.add_argument("-n", "--note", default="")
    a.add_argument("--income", action="store_true", help="标记为收入")

    sub.add_parser("list", help="查看全部记录")

    d = sub.add_parser("del", help="按序号删除")
    d.add_argument("index", type=int)

    sub.add_parser("stat", help="只看统计")
    return p


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    store = Store()
    try:
        if args.cmd == "add":
            store.add(Record(
                amount=args.amount,
                category=args.category,
                note=args.note,
                kind="income" if args.income else "expense",
            ))
            print(f"已记录：{args.category} {args.amount:.2f}")
        elif args.cmd == "list":
            print(render(store.records))
        elif args.cmd == "del":
            rec = store.remove(args.index - 1)
            print(f"已删除：{rec.category} {rec.amount:.2f}")
        elif args.cmd == "stat":
            from .report import summary
            print(summary(store.records))
    except (ValueError, IndexError) as e:
        print(f"操作失败：{e}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
` },
      { type: 'h2', text: '运行与打包' },
      { type: 'code', lang: 'bash', name: 'terminal', code: code`
# 目录结构
# ledger/
# ├── __init__.py
# ├── models.py
# ├── store.py
# ├── report.py
# └── main.py

python -m ledger.main add 25.5 餐饮 -n "午饭"
python -m ledger.main add 8000 工资 --income
python -m ledger.main list
python -m ledger.main stat
python -m ledger.main del 1

# 装成全局命令（在项目根目录）
# pyproject.toml 里加：
# [project.scripts]
# ledger = "ledger.main:main"
# pip install -e .
# 之后直接 ledger list
` },
      { type: 'note', kind: 'tip', title: '继续扩展的方向', text: '加日期筛选 `--since`；按月分文件；用 `rich` 美化表格；用 `FastAPI` 包一层 HTTP 接口；写 `pytest` 覆盖 store 的增删逻辑。每加一个功能，都先想清楚"失败时会不会破坏已有数据"。' },

      { type: 'quiz', questions: [
        { q: '这个项目为什么把存储逻辑单独放 store.py？', options: ['为了代码好看', '分离关注点，方便换存储后端或写测试', 'Python 语法要求', '减少文件数'], answer: 1, explain: '业务逻辑与存储解耦后，可以换成 SQLite 或云存储而不动上层。' },
        { q: '读取损坏的 JSON 时程序应该？', options: ['直接崩溃', '静默忽略', '备份原文件并继续以空数据启动', '自动联网修复'], answer: 2, explain: '备份坏数据、给出提示、保证可用，是 CLI 工具的常见稳妥做法。' },
        { q: '记账金额用 float 存储的最大隐患是？', options: ['占内存', '累加出现精度误差', '不能排序', 'JSON 不支持'], answer: 1, explain: '0.1+0.2 问题会累积。金额建议用 Decimal 或整数分。' }
      ] }
    ]
  }
];
