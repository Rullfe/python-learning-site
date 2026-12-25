import part1 from './content/part1.mjs';
import part2 from './content/part2.mjs';
import part3 from './content/part3.mjs';

export default {
  id: 'python',
  title: 'Python 学习站',
  subtitle: '从零基础到能写工具',
  badge: '12 章 · 零基础到实战',
  version: '1.0.0',
  accent: '#3776ab',
  accent2: '#ffd43b',
  headline: '用 12 章，把 <em>Python</em> 真正用起来',
  intro: '不堆概念，每章只讲最常写的那部分语法，配可直接复制的代码和自测题。学完能独立写出命令行工具、批量处理表格、读接口取数据。',
  chapters: [...part1, ...part2, ...part3],
};
