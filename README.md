# Fastest Nested JSON Flattener to Dotted CSV

make.fun 免费悬赏试做（2026-12-16）。`main.ts` 读取 `/input/<id>.in`（JSON 数组），
把每行对象递归展开为点分列名，数组整体以 JSON 文本作为单元格，
按 JavaScript 默认字符串排序输出 CSV 到 `/output/<id>.out`。
无 `/input` 时回退到 stdin/stdout，方便本地自测。

本地验证：`node test.mjs`（12 个用例，含官方示例、空数组、无字段行、
点号键冲突、引号转义、排序、数字格式、__proto__ 键等）。
性能参考：本地 16,000 行、约 900 列、1.8 MB 输入约 0.38 秒（含 Node 启动）。
