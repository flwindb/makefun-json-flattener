![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)
![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/flwindb/makefun-json-flattener/rank.svg)
![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/flwindb/makefun-json-flattener/reward.svg)

[Bounty on make.fun](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

# Fastest Nested JSON Flattener to Dotted CSV

make.fun 免费悬赏作品。`main.ts`（Node.js 22，仅标准库）读取
`/input/<id>.in` 中的 JSON 数组，把每行对象递归展开为点分列名
（如 `user.name`），数组整体以紧凑 JSON 文本作为一个单元格，
列名按 JavaScript 默认字符串排序，输出 CSV 到 `/output/<id>.out`。
无 `/input` 时回退到 stdin/stdout，方便本地自测。

实现要点：

- 嵌套普通对象递归展开；`null` 为空单元格但产生列；空对象不产生列；
  空数组写 `[]`；数字与布尔按 `JSON.stringify` 形式输出。
- 引号仅在字段含逗号、双引号、LF 或 CR 时添加，内部双引号双写；
  每行以单个 LF 结尾，表头总是写出。
- 稀疏行不逐格填充：只物化有值的单元格，空缺用逗号串拼接，
  宽稀疏表更快。

本地验证：`node test.mjs`（14 个用例，含官方示例、空数组、无字段行、
点号键冲突、null/空数组、引号转义、列排序、数字格式、嵌套数组、
`__proto__` 键、深嵌套、Unicode），并与官方 5 个公开示例逐字节一致。
性能参考：本地 16,000 行、约 900 列、1.8 MB 输入约 0.40 秒（含 Node 启动）。
